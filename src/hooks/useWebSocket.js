import { useEffect, useRef } from 'react'
import useTaskStore from '../store/useTaskStore'
import io from 'socket.io-client'

const useWebSocket = () => {
  const socketRef = useRef(null)
  const { addLog, updateTask } = useTaskStore()
  const isInitialized = useRef(false)

  useEffect(() => {
    // 防止重复初始化
    if (isInitialized.current) {
      console.log('⚠️ WebSocket 已初始化，跳过')
      return
    }

    isInitialized.current = true

    // 连接到真实后端
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

    console.log('🔌 连接到后端:', BACKEND_URL)
    socketRef.current = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    })

    // 保存到全局变量供其他组件使用
    window.globalSocket = socketRef.current

    // 监听连接成功
    socketRef.current.on('connect', () => {
      console.log('✅ WebSocket 连接成功')
    })

    socketRef.current.on('connect_success', (data) => {
      console.log('📡', data.message)
    })

    // 监听日志事件
    socketRef.current.on('log', (data) => {
      const { taskId, message } = data
      console.log(`[${taskId}]`, message)
      addLog(taskId, message)
    })

    // 监听流式文本（实时打字效果）
    socketRef.current.on('streamText', (data) => {
      const { taskId, text } = data
      // 追加文本到最后一条日志
      useTaskStore.getState().appendToLastLog(taskId, text)
    })

    // 监听流式响应结束
    socketRef.current.on('streamEnd', (data) => {
      const { taskId } = data
      console.log(`[${taskId}] 流式响应结束`)
      // 可以在这里添加换行或结束标记
    })

    // 监听任务状态更新
    socketRef.current.on('taskStatusUpdate', (data) => {
      const { taskId, status, currentStep } = data
      console.log(`[${taskId}] 状态更新:`, status, currentStep)

      const updates = {}
      if (status) updates.status = status
      if (currentStep !== undefined) updates.currentStep = currentStep

      updateTask(taskId, updates)
    })

    // 监听任务创建
    socketRef.current.on('taskCreated', (data) => {
      const { task } = data
      console.log('📝 新任务创建:', task)
      // 前端已经在本地创建了任务，这里只做同步确认
    })

    // 监听任务删除
    socketRef.current.on('taskDeleted', (data) => {
      const { taskId } = data
      console.log('🗑️ 任务已删除:', taskId)
    })

    // 监听命令响应
    socketRef.current.on('commandResponse', (data) => {
      const { taskId, message, success } = data
      if (success) {
        console.log(`[${taskId}] 命令响应:`, message)
      }
    })

    // 监听错误
    socketRef.current.on('error', (error) => {
      console.error('❌ WebSocket 错误:', error)
      if (error.taskId) {
        addLog(error.taskId, `❌ 错误: ${error.message}`)
      }
    })

    // 监听断开连接
    socketRef.current.on('disconnect', (reason) => {
      console.warn('🔌 WebSocket 断开连接:', reason)
    })

    // 监听重连
    socketRef.current.on('reconnect', (attemptNumber) => {
      console.log('🔄 WebSocket 重连成功，尝试次数:', attemptNumber)
    })

    socketRef.current.on('reconnect_error', (error) => {
      console.error('❌ 重连失败:', error.message)
    })

    // 清理函数
    return () => {
      console.log('🔌 清理 WebSocket 连接')
      // 不要真的断开，因为这是全局唯一的连接
      // if (socketRef.current) {
      //   socketRef.current.disconnect()
      // }
    }
  }, []) // 空依赖数组，只运行一次

  // 发送命令到后端
  const sendCommand = (taskId, command) => {
    if (socketRef.current && socketRef.current.connected) {
      console.log('📤 发送命令:', taskId, command)
      socketRef.current.emit('command', { taskId, command })
    } else {
      console.error('WebSocket 未连接')
    }
  }

  // 暂停任务
  const pauseTask = (taskId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('pauseTask', { taskId })
    }
  }

  // 恢复任务
  const resumeTask = (taskId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('resumeTask', { taskId })
    }
  }

  // 删除任务
  const deleteTask = (taskId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('deleteTask', { taskId })
    }
  }

  // 将函数挂载到 window 供全局使用
  useEffect(() => {
    window.sendCommand = sendCommand
    window.pauseTask = pauseTask
    window.resumeTask = resumeTask
    window.deleteTaskWS = deleteTask
  }, [])

  return { sendCommand, pauseTask, resumeTask, deleteTask }
}

export default useWebSocket
