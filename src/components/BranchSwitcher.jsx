import { useState, useEffect } from 'react'
import { GitBranch, ChevronDown, Check, X, AlertCircle } from 'lucide-react'

const BranchSwitcher = ({ workingDirectory, currentBranch, onBranchChanged, theme = 'light' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [error, setError] = useState(null)

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

  // 主题样式
  const isDark = theme === 'dark'
  const buttonClass = isDark
    ? 'bg-green-900/40 hover:bg-green-900/60 text-green-300 border border-green-700/50'
    : 'bg-green-100 hover:bg-green-200 text-green-700'

  const loadBranches = async () => {
    if (!workingDirectory) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/git/branches?path=${encodeURIComponent(workingDirectory)}`
      )
      const data = await response.json()

      if (response.ok) {
        setBranches(data.branches || [])
      } else {
        setError(data.error || '获取分支列表失败')
      }
    } catch (err) {
      console.error('Load branches error:', err)
      setError('获取分支列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleBranchClick = async (branchName) => {
    if (branchName === currentBranch) {
      setIsOpen(false)
      return
    }

    setSwitching(true)
    setError(null)

    try {
      const response = await fetch(`${BACKEND_URL}/api/git/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          path: workingDirectory,
          branch: branchName
        })
      })

      const data = await response.json()

      if (response.ok) {
        // 通知父组件分支已更改
        if (onBranchChanged) {
          onBranchChanged(data.gitInfo)
        }
        setIsOpen(false)
      } else {
        if (data.hasUncommittedChanges) {
          setError('有未提交的更改，请先提交或暂存')
        } else {
          setError(data.error || '切换分支失败')
        }
      }
    } catch (err) {
      console.error('Switch branch error:', err)
      setError('切换分支失败')
    } finally {
      setSwitching(false)
    }
  }

  const handleOpen = () => {
    setIsOpen(true)
    if (branches.length === 0) {
      loadBranches()
    }
  }

  if (!currentBranch) {
    return null
  }

  return (
    <div className="relative">
      {/* 当前分支按钮 */}
      <button
        onClick={handleOpen}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm group ${buttonClass}`}
      >
        <GitBranch className="w-4 h-4" />
        <span className="font-medium">{currentBranch}</span>
        <ChevronDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
      </button>

      {/* 分支列表弹窗 */}
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* 弹窗内容 */}
          <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden flex flex-col">
            {/* 头部 */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-gray-600" />
                <span className="font-semibold text-gray-800">切换分支</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-200 rounded"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="mx-3 mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-red-700">{error}</span>
              </div>
            )}

            {/* 分支列表 */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  加载中...
                </div>
              ) : branches.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  没有找到分支
                </div>
              ) : (
                <div className="py-2">
                  {branches.map((branch) => (
                    <button
                      key={branch.name}
                      onClick={() => handleBranchClick(branch.name)}
                      disabled={switching}
                      className={`w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors text-left ${
                        branch.name === currentBranch ? 'bg-green-50' : ''
                      } ${switching ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <GitBranch className={`w-4 h-4 flex-shrink-0 ${
                          branch.name === currentBranch ? 'text-green-600' : 'text-gray-400'
                        }`} />
                        <span className={`font-mono text-sm truncate ${
                          branch.name === currentBranch
                            ? 'text-green-700 font-semibold'
                            : 'text-gray-700'
                        }`}>
                          {branch.name}
                        </span>
                        {branch.isRemote && (
                          <span className="text-xs text-gray-400 flex-shrink-0">
                            (remote)
                          </span>
                        )}
                      </div>
                      {branch.name === currentBranch && (
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 底部提示 */}
            <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-500">
                💡 切换分支前请确保已提交所有更改
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default BranchSwitcher
