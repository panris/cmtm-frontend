import TaskBoard from './components/TaskBoard'
import FloatingTerminal from './components/FloatingTerminal'
import TaskBar from './components/TaskBar'
import useTaskStore from './store/useTaskStore'
import useWebSocket from './hooks/useWebSocket'
import { useEffect } from 'react'

function App() {
  const { windows } = useTaskStore()

  // 只初始化一次 WebSocket 连接
  useWebSocket()

  console.log('当前打开的窗口:', windows)

  return (
    <div className="relative min-h-screen">
      {/* 任务看板 */}
      <TaskBoard />

      {/* 浮动终端容器 - 使用 fixed 定位 */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 1000 }}>
        {/* 所有打开的浮动终端窗口 */}
        {Object.keys(windows).map(taskId => {
          console.log('渲染终端窗口:', taskId)
          return (
            <div key={taskId} className="pointer-events-auto">
              <FloatingTerminal taskId={taskId} />
            </div>
          )
        })}
      </div>

      {/* 右下角任务栏 */}
      <TaskBar />
    </div>
  )
}

export default App
