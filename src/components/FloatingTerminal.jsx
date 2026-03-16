import { useState, useRef, useEffect } from 'react'
import Draggable from 'react-draggable'
import { X, Minus, Maximize2, Send, Copy, Trash2, GitBranch } from 'lucide-react'
import useTaskStore from '../store/useTaskStore'
import BranchSwitcher from './BranchSwitcher'

const FloatingTerminal = ({ taskId }) => {
  const [command, setCommand] = useState('')
  const logEndRef = useRef(null)
  const {
    tasks,
    windows,
    closeWindow,
    minimizeWindow,
    bringToFront,
    updateWindowPosition,
    addLog,
    clearLogs,
    updateTask
  } = useTaskStore()

  // 从全局获取 sendCommand 函数
  const sendCommand = (taskId, command) => {
    // 通过全局 socket 发送（在 useWebSocket 中定义）
    if (window.globalSocket && window.globalSocket.connected) {
      window.globalSocket.emit('command', { taskId, command })
    } else {
      console.error('WebSocket 未连接')
    }
  }

  const handleBranchChanged = (newGitInfo) => {
    // 更新任务的 Git 信息
    updateTask(taskId, { gitInfo: newGitInfo })
  }

  const task = tasks.find(t => t.id === taskId)
  const windowState = windows[taskId]

  console.log('FloatingTerminal 渲染:', {
    taskId,
    hasTask: !!task,
    hasWindowState: !!windowState,
    windowState: windowState,
    isMinimized: windowState?.isMinimized
  })

  useEffect(() => {
    // 自动滚动到底部
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [task?.logs])

  if (!task) {
    console.log('❌ 任务不存在:', taskId)
    return null
  }

  if (!windowState) {
    console.log('❌ 窗口状态不存在:', taskId, '所有窗口:', windows)
    return null
  }

  if (windowState.isMinimized) {
    console.log('⚠️ 窗口已最小化:', taskId)
    return null
  }

  console.log('✅ 渲染终端窗口:', taskId)

  const handleSendCommand = () => {
    if (command.trim()) {
      // 直接发送命令到后端，不在前端添加日志
      // 后端会统一添加
      sendCommand(taskId, command)
      setCommand('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendCommand()
    }
  }

  const copyLogs = () => {
    const logsText = task.logs.map(log => `[${new Date(log.timestamp).toLocaleTimeString()}] ${log.message}`).join('\n')
    navigator.clipboard.writeText(logsText)
    alert('日志已复制到剪贴板')
  }

  const clearTaskLogs = () => {
    if (confirm('确定要清空日志吗？')) {
      clearLogs(taskId)
    }
  }

  return (
    <Draggable
      handle=".terminal-header"
      position={windowState.position}
      onDrag={(e, data) => {
        updateWindowPosition(taskId, { x: data.x, y: data.y })
      }}
    >
      <div
        className="absolute bg-gray-900 rounded-lg shadow-2xl overflow-hidden flex flex-col"
        style={{
          width: '800px',
          height: '700px',
          zIndex: windowState.zIndex
        }}
        onMouseDown={() => bringToFront(taskId)}
      >
        {/* 头部 */}
        <div className="terminal-header bg-gray-800 px-4 py-3 flex items-center justify-between cursor-move select-none flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 cursor-pointer" onClick={() => closeWindow(taskId)} />
              <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 cursor-pointer" onClick={() => minimizeWindow(taskId)} />
              <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 cursor-pointer" />
            </div>
            <span className="text-white font-medium">{task.name}</span>
            <span className="text-gray-400 text-sm">({taskId})</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyLogs}
              className="p-1.5 hover:bg-gray-700 rounded transition-colors"
              title="复制日志"
            >
              <Copy className="w-4 h-4 text-gray-400" />
            </button>
            <button
              onClick={clearTaskLogs}
              className="p-1.5 hover:bg-gray-700 rounded transition-colors"
              title="清空日志"
            >
              <Trash2 className="w-4 h-4 text-gray-400" />
            </button>
            <button
              onClick={() => minimizeWindow(taskId)}
              className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            >
              <Minus className="w-4 h-4 text-gray-400" />
            </button>
            <button
              onClick={() => closeWindow(taskId)}
              className="p-1.5 hover:bg-gray-700 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* 任务信息栏 */}
        <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-4">
              <span className="text-gray-400">状态:</span>
              <span className={`px-2 py-1 rounded text-xs ${
                task.status === 'running' ? 'bg-green-500/20 text-green-400' :
                task.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {task.status === 'running' ? '运行中' : task.status === 'paused' ? '已暂停' : '异常'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400">进度:</span>
              <span className="text-white">{task.currentStep}/{task.totalSteps}</span>
            </div>
          </div>
          {/* 工作目录 */}
          {task.workingDirectory && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-blue-300 bg-gray-900 px-2 py-1 rounded">
                <span className="text-gray-500">📁</span>
                <span className="font-mono truncate">{task.workingDirectory}</span>
              </div>

              {/* Git 分支信息 */}
              {task.gitInfo && (
                <div className="flex items-center justify-between">
                  <BranchSwitcher
                    workingDirectory={task.workingDirectory}
                    currentBranch={task.gitInfo.branch}
                    onBranchChanged={handleBranchChanged}
                    theme="dark"
                  />
                  {task.gitInfo.remoteUrl && (
                    <span className="text-xs text-green-500/70 truncate">
                      {task.gitInfo.remoteUrl.split('/').pop().replace('.git', '')}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 日志输出区域 - 聊天式界面 */}
        <div className="bg-black p-4 flex-1 overflow-y-auto terminal-output">
          {task.logs.length === 0 ? (
            <div className="text-gray-500 text-center py-8">
              <div className="mb-2">💬 准备开始对话...</div>
              <div className="text-xs">在下方输入框发送消息给 Claude</div>
            </div>
          ) : (
            <div className="space-y-4">
              {task.logs.map((log, index) => {
                const isUserMessage = log.message.startsWith('$')
                const isClaudeMessage = log.message.includes('💬 Claude:')
                const isSystemMessage = !isUserMessage && !isClaudeMessage

                return (
                  <div key={index} className={`flex ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
                    {isUserMessage ? (
                      // 用户消息（右侧，蓝色气泡）
                      <div className="max-w-[75%] bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-br-sm shadow-lg">
                        <div className="text-base leading-relaxed">{log.message.replace('$ ', '')}</div>
                        <div className="text-xs opacity-70 mt-2">
                          {new Date(log.timestamp).toLocaleTimeString('zh-CN', {
                            hour12: false,
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    ) : isClaudeMessage ? (
                      // Claude 回复（左侧，深色气泡）
                      <div className="max-w-[80%] bg-gray-800 text-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm shadow-lg border border-gray-700">
                        <div className="text-base whitespace-pre-wrap break-words leading-relaxed">
                          {log.message.replace('💬 Claude:', '').trim()}
                        </div>
                        <div className="text-xs text-gray-500 mt-2">
                          {new Date(log.timestamp).toLocaleTimeString('zh-CN', {
                            hour12: false,
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    ) : (
                      // 系统消息（居中，灰色）
                      <div className="w-full text-center my-2">
                        <span className="text-xs text-gray-500 bg-gray-900 px-3 py-1.5 rounded-full border border-gray-800">
                          {log.message}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          <div ref={logEndRef} />
        </div>

        {/* 命令输入区域 */}
        <div className="bg-gray-800 p-4 border-t border-gray-700 flex-shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendCommand()
                }
              }}
              placeholder="输入消息... (Enter 发送, Shift+Enter 换行)"
              rows={3}
              className="flex-1 bg-gray-900 text-white px-3 py-2 rounded border border-gray-700 focus:border-blue-500 focus:outline-none text-sm resize-none"
            />
            <button
              onClick={handleSendCommand}
              disabled={!command.trim()}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-[76px]"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-2 text-xs text-gray-500 flex items-center justify-between">
            <span>💡 像聊天一样与 Claude 对话</span>
            <span className="text-gray-600">步骤: {task.currentStep}/{task.totalSteps}</span>
          </div>
        </div>
      </div>
    </Draggable>
  )
}

export default FloatingTerminal
