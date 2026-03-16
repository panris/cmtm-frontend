import { Terminal } from 'lucide-react'
import useTaskStore from '../store/useTaskStore'

const TaskBar = () => {
  const { tasks, windows, restoreWindow } = useTaskStore()

  const minimizedWindows = Object.entries(windows)
    .filter(([_, window]) => window.isMinimized)
    .map(([taskId, _]) => tasks.find(t => t.id === taskId))
    .filter(Boolean)

  if (minimizedWindows.length === 0) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-40">
      {minimizedWindows.map(task => (
        <button
          key={task.id}
          onClick={() => restoreWindow(task.id)}
          className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 transition-all hover:scale-105 min-w-[200px]"
        >
          <Terminal className="w-5 h-5 text-blue-400" />
          <div className="flex-1 text-left">
            <div className="font-medium truncate">{task.name}</div>
            <div className="text-xs text-gray-400 truncate">{task.lastLog}</div>
          </div>
          <div className={`w-2 h-2 rounded-full ${
            task.status === 'running' ? 'bg-green-500 animate-pulse' :
            task.status === 'paused' ? 'bg-yellow-500' :
            'bg-red-500'
          }`} />
        </button>
      ))}
    </div>
  )
}

export default TaskBar
