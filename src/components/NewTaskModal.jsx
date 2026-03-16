import { useState, useEffect } from 'react'
import { X, Folder, Search } from 'lucide-react'
import useTaskStore from '../store/useTaskStore'
import DirectoryPicker from './DirectoryPicker'

const NewTaskModal = ({ onClose }) => {
  const [taskName, setTaskName] = useState('')
  const [prompt, setPrompt] = useState('')
  const [workingDirectory, setWorkingDirectory] = useState('')
  const [totalSteps, setTotalSteps] = useState(10)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDirectoryPicker, setShowDirectoryPicker] = useState(false)
  const { addTask } = useTaskStore()

  // 获取当前目录作为默认值
  useEffect(() => {
    setWorkingDirectory('/Users/panris')
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!taskName.trim() || !prompt.trim()) {
      alert('请填写任务名称和目标提示词')
      return
    }

    setIsSubmitting(true)

    try {
      // 调用后端 API 创建任务
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
      const response = await fetch(`${BACKEND_URL}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: taskName,
          prompt: prompt,
          workingDirectory: workingDirectory || '/Users/panris',
          totalSteps: parseInt(totalSteps)
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '创建任务失败')
      }

      const task = await response.json()

      // 添加到前端 store
      addTask(task)

      onClose()
    } catch (error) {
      console.error('创建任务失败:', error)
      alert(`创建任务失败: ${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">新建 Claude 任务</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 任务名称 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              任务名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="例如: 网站内容分析"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>

          {/* 工作目录 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              工作目录 <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Folder className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={workingDirectory}
                  onChange={(e) => setWorkingDirectory(e.target.value)}
                  placeholder="/Users/panris/project"
                  className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm"
                  required
                />
              </div>
              <button
                type="button"
                onClick={() => setShowDirectoryPicker(true)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg border border-gray-300 transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                浏览
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Claude 将在此目录下工作，可以访问该目录的文件
            </p>
          </div>

          {/* 目标提示词 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              目标提示词 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="请描述你希望 Claude 完成的任务..."
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              required
            />
            <p className="mt-2 text-sm text-gray-500">
              提示: 描述越详细，Claude 执行效果越好
            </p>
          </div>

          {/* 预估步数 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              预估总步数
            </label>
            <input
              type="number"
              value={totalSteps}
              onChange={(e) => setTotalSteps(e.target.value)}
              min="1"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <p className="mt-2 text-sm text-gray-500">
              用于进度条显示，可随时调整
            </p>
          </div>

          {/* 提示信息 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">快速开始提示</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• 任务创建后会立即开始执行</li>
              <li>• 点击"进入终端"查看实时日志</li>
              <li>• 可以随时暂停或恢复任务</li>
              <li>• 支持同时运行多个任务</li>
            </ul>
          </div>

          {/* 按钮 */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '创建中...' : '创建任务'}
            </button>
          </div>
        </form>
      </div>

      {/* 目录选择器 */}
      {showDirectoryPicker && (
        <DirectoryPicker
          currentPath={workingDirectory}
          onSelect={(path) => setWorkingDirectory(path)}
          onClose={() => setShowDirectoryPicker(false)}
        />
      )}
    </div>
  )
}

export default NewTaskModal
