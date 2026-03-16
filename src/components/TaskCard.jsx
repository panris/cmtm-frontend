import { Terminal, Pause, Play, AlertCircle, CheckCircle, Folder, GitBranch } from 'lucide-react'
import useTaskStore from '../store/useTaskStore'
import BranchSwitcher from './BranchSwitcher'

const TaskCard = ({ task }) => {
  const { openWindow, updateTask, deleteTask } = useTaskStore()

  const handleBranchChanged = (newGitInfo) => {
    // 更新任务的 Git 信息
    updateTask(task.id, { gitInfo: newGitInfo })
  }

  const getStatusColor = () => {
    switch (task.status) {
      case 'running':
        return 'bg-green-500'
      case 'paused':
        return 'bg-yellow-500'
      case 'error':
        return 'bg-red-500'
      case 'completed':
        return 'bg-blue-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusIcon = () => {
    switch (task.status) {
      case 'running':
        return <Play className="w-4 h-4 text-green-500" />
      case 'paused':
        return <Pause className="w-4 h-4 text-yellow-500" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-blue-500" />
      default:
        return null
    }
  }

  const getStatusText = () => {
    switch (task.status) {
      case 'running':
        return '运行中'
      case 'paused':
        return '已暂停'
      case 'error':
        return '异常'
      case 'completed':
        return '已完成'
      default:
        return '未知'
    }
  }

  const toggleStatus = (e) => {
    e.stopPropagation()
    if (task.status === 'running') {
      if (window.pauseTask) window.pauseTask(task.id)
      updateTask(task.id, { status: 'paused' })
    } else if (task.status === 'paused') {
      if (window.resumeTask) window.resumeTask(task.id)
      updateTask(task.id, { status: 'running' })
    }
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (confirm(`确定要删除任务 "${task.name}" 吗？`)) {
      if (window.deleteTaskWS) window.deleteTaskWS(task.id)
      deleteTask(task.id)
    }
  }

  const progress = (task.currentStep / task.totalSteps) * 100

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 p-5 cursor-pointer border border-gray-200">
      {/* 头部 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full ${getStatusColor()} ${task.status === 'running' ? 'animate-pulse' : ''}`} />
            <h3 className="font-semibold text-gray-800 text-lg">{task.name}</h3>
          </div>
          <p className="text-xs text-gray-500">{task.id}</p>
        </div>
        {getStatusIcon()}
      </div>

      {/* 状态信息 */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">进度: {task.currentStep}/{task.totalSteps}</span>
          <span className="text-gray-600">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full ${getStatusColor()} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 最后一条日志 */}
      <div className="mb-4 p-2 bg-gray-50 rounded text-sm text-gray-700 font-mono min-h-[40px] flex items-center">
        <span className="truncate">{task.lastLog}</span>
      </div>

      {/* 工作目录 */}
      {task.workingDirectory && (
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-2 text-xs text-gray-600 bg-blue-50 px-3 py-2 rounded border border-blue-100">
            <Folder className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="font-mono truncate">{task.workingDirectory}</span>
          </div>

          {/* Git 分支信息 */}
          {task.gitInfo && (
            <div className="flex items-center gap-2 justify-between">
              <BranchSwitcher
                workingDirectory={task.workingDirectory}
                currentBranch={task.gitInfo.branch}
                onBranchChanged={handleBranchChanged}
              />
              {task.gitInfo.remoteUrl && (
                <span className="text-xs text-green-600 truncate">
                  {task.gitInfo.remoteUrl.split('/').pop().replace('.git', '')}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            console.log('点击进入终端，任务ID:', task.id)
            openWindow(task.id)
          }}
          className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
        >
          <Terminal className="w-4 h-4" />
          <span>进入终端</span>
        </button>
        <button
          onClick={toggleStatus}
          className={`px-4 py-2 rounded-md transition-colors ${
            task.status === 'running'
              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
              : 'bg-green-100 hover:bg-green-200 text-green-700'
          }`}
          disabled={task.status === 'error' || task.status === 'completed'}
        >
          {task.status === 'running' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-md transition-colors"
        >
          删除
        </button>
      </div>

      {/* 状态标签 */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {new Date(task.createdAt).toLocaleString('zh-CN')}
        </span>
        <span className={`text-xs px-2 py-1 rounded-full ${
          task.status === 'running' ? 'bg-green-100 text-green-700' :
          task.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
          task.status === 'error' ? 'bg-red-100 text-red-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {getStatusText()}
        </span>
      </div>
    </div>
  )
}

export default TaskCard
