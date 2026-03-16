import { useState, useEffect } from 'react'
import { Folder, ChevronRight, ChevronDown, Home, GitBranch } from 'lucide-react'

const DirectoryPicker = ({ currentPath, onSelect, onClose }) => {
  const [directories, setDirectories] = useState([])
  const [currentDir, setCurrentDir] = useState(currentPath || '/Users/panris')
  const [loading, setLoading] = useState(false)
  const [expandedDirs, setExpandedDirs] = useState(new Set())
  const [currentGitInfo, setCurrentGitInfo] = useState(null)

  useEffect(() => {
    loadDirectory(currentDir)
  }, [currentDir])

  const loadDirectory = async (path) => {
    setLoading(true)
    try {
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
      const response = await fetch(`${BACKEND_URL}/api/fs/list?path=${encodeURIComponent(path)}`)
      const data = await response.json()

      if (data.directories) {
        setDirectories(data.directories)
      }

      // 设置当前目录的 Git 信息
      if (data.gitInfo) {
        setCurrentGitInfo(data.gitInfo)
      } else {
        setCurrentGitInfo(null)
      }
    } catch (error) {
      console.error('加载目录失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectDir = (dirName) => {
    const newPath = `${currentDir}/${dirName}`.replace('//', '/')
    setCurrentDir(newPath)
  }

  const goToParent = () => {
    const parentPath = currentDir.split('/').slice(0, -1).join('/') || '/'
    setCurrentDir(parentPath)
  }

  const handleConfirm = () => {
    onSelect(currentDir)
    onClose()
  }

  const pathParts = currentDir.split('/').filter(Boolean)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[80vh] flex flex-col">
        {/* 头部 */}
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold mb-2">选择工作目录</h3>

          {/* 路径导航 */}
          <div className="flex items-center gap-1 text-sm bg-gray-50 p-2 rounded overflow-x-auto">
            <Home
              className="w-4 h-4 text-gray-500 cursor-pointer hover:text-blue-500 flex-shrink-0"
              onClick={() => setCurrentDir('/Users/panris')}
            />
            <span className="text-gray-400">/</span>
            {pathParts.map((part, index) => (
              <div key={index} className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => {
                    const newPath = '/' + pathParts.slice(0, index + 1).join('/')
                    setCurrentDir(newPath)
                  }}
                  className="text-blue-600 hover:text-blue-800 font-mono"
                >
                  {part}
                </button>
                {index < pathParts.length - 1 && <span className="text-gray-400">/</span>}
              </div>
            ))}
          </div>

          {/* 当前选择 */}
          <div className="mt-2 text-sm">
            <span className="text-gray-600">当前选择: </span>
            <span className="font-mono text-blue-600">{currentDir}</span>
          </div>

          {/* Git 信息显示 */}
          {currentGitInfo && (
            <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
              <GitBranch className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                Git: {currentGitInfo.branch}
              </span>
              {currentGitInfo.remoteUrl && (
                <span className="text-xs text-green-600 truncate max-w-xs">
                  ({currentGitInfo.remoteUrl})
                </span>
              )}
            </div>
          )}
        </div>

        {/* 目录列表 */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              加载中...
            </div>
          ) : directories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              此目录为空或没有子目录
            </div>
          ) : (
            <div className="space-y-1">
              {/* 返回上级 */}
              {currentDir !== '/' && (
                <button
                  onClick={goToParent}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded text-left text-sm"
                >
                  <Folder className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">..</span>
                  <span className="text-xs text-gray-400">(返回上级)</span>
                </button>
              )}

              {/* 子目录列表 */}
              {directories.map((dir) => (
                <button
                  key={dir.name}
                  onClick={() => handleSelectDir(dir.name)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-blue-50 rounded text-left group"
                >
                  <Folder className="w-4 h-4 text-blue-500" />
                  <span className="font-mono text-sm flex-1">{dir.name}</span>

                  {/* Git 分支标签 */}
                  {dir.gitInfo && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                      <GitBranch className="w-3 h-3" />
                      {dir.gitInfo.branch}
                    </span>
                  )}

                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="p-4 border-t flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
          >
            确认选择
          </button>
        </div>
      </div>
    </div>
  )
}

export default DirectoryPicker
