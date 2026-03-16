import { useState } from 'react'
import { Plus, Settings } from 'lucide-react'
import useTaskStore from '../store/useTaskStore'
import TaskCard from './TaskCard'
import NewTaskModal from './NewTaskModal'
import SettingsModal from './SettingsModal'

const TaskBoard = () => {
  const { tasks } = useTaskStore()
  const [showNewTaskModal, setShowNewTaskModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      {/* 头部 */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Claude 多任务管理系统
            </h1>
            <p className="text-gray-600">
              实时监控和管理多个 Claude 任务实例
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg shadow-md transition-all hover:shadow-lg"
            >
              <Settings className="w-5 h-5" />
              <span className="font-medium">设置</span>
            </button>
            <button
              onClick={() => setShowNewTaskModal(true)}
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg shadow-md transition-all hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">新建任务</span>
            </button>
          </div>
        </div>
      </div>

      {/* 任务统计 */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">总任务数</div>
            <div className="text-2xl font-bold text-gray-800">{tasks.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">运行中</div>
            <div className="text-2xl font-bold text-green-600">
              {tasks.filter(t => t.status === 'running').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">已暂停</div>
            <div className="text-2xl font-bold text-yellow-600">
              {tasks.filter(t => t.status === 'paused').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600 mb-1">异常</div>
            <div className="text-2xl font-bold text-red-600">
              {tasks.filter(t => t.status === 'error').length}
            </div>
          </div>
        </div>
      </div>

      {/* 任务网格 */}
      <div className="max-w-7xl mx-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">
              <Plus className="w-16 h-16 mx-auto" />
            </div>
            <p className="text-gray-600 text-lg mb-4">暂无任务</p>
            <button
              onClick={() => setShowNewTaskModal(true)}
              className="text-blue-500 hover:text-blue-600 font-medium"
            >
              创建你的第一个任务
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>

      {/* 新建任务弹窗 */}
      {showNewTaskModal && (
        <NewTaskModal onClose={() => setShowNewTaskModal(false)} />
      )}

      {/* 设置弹窗 */}
      {showSettingsModal && (
        <SettingsModal onClose={() => setShowSettingsModal(false)} />
      )}
    </div>
  )
}

export default TaskBoard
