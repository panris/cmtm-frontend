import { create } from 'zustand'

const useTaskStore = create((set, get) => ({
  // 任务列表 - 初始为空，从后端加载
  tasks: [],

  // 窗口状态管理
  windows: {},

  // 添加新任务
  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, {
      ...task,
      logs: task.logs || []
    }]
  })),

  // 更新任务状态
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map(task =>
      task.id === taskId ? { ...task, ...updates } : task
    )
  })),

  // 添加日志到任务
  addLog: (taskId, log) => set((state) => ({
    tasks: state.tasks.map(task =>
      task.id === taskId
        ? {
            ...task,
            logs: [...task.logs, { timestamp: new Date().toISOString(), message: log }],
            lastLog: log
          }
        : task
    )
  })),

  // 清空任务日志
  clearLogs: (taskId) => set((state) => ({
    tasks: state.tasks.map(task =>
      task.id === taskId
        ? {
            ...task,
            logs: [],
            lastLog: '日志已清空'
          }
        : task
    )
  })),

  // 追加文本到最后一条日志（用于流式响应）
  appendToLastLog: (taskId, text) => set((state) => ({
    tasks: state.tasks.map(task => {
      if (task.id === taskId && task.logs.length > 0) {
        const newLogs = [...task.logs]
        const lastLog = newLogs[newLogs.length - 1]

        // 如果最后一条日志是 "💬 Claude:"，开始累积响应
        if (lastLog.message.includes('💬 Claude:')) {
          lastLog.message += text
          return {
            ...task,
            logs: newLogs,
            lastLog: lastLog.message
          }
        }
      }
      return task
    })
  })),

  // 删除任务
  deleteTask: (taskId) => set((state) => ({
    tasks: state.tasks.filter(task => task.id !== taskId),
    windows: Object.fromEntries(
      Object.entries(state.windows).filter(([id]) => id !== taskId)
    )
  })),

  // 打开终端窗口
  openWindow: (taskId) => set((state) => {
    const existingWindows = Object.keys(state.windows).length
    // 计算居中位置（假设窗口是 800x700）
    const centerX = (window.innerWidth - 800) / 2
    const centerY = (window.innerHeight - 700) / 2

    return {
      windows: {
        ...state.windows,
        [taskId]: {
          isOpen: true,
          isMinimized: false,
          position: {
            x: Math.max(50, centerX + existingWindows * 40),
            y: Math.max(50, centerY + existingWindows * 40)
          },
          zIndex: Math.max(...Object.values(state.windows).map(w => w.zIndex || 0), 0) + 1
        }
      }
    }
  }),

  // 关闭窗口
  closeWindow: (taskId) => set((state) => {
    const newWindows = { ...state.windows }
    delete newWindows[taskId]
    return { windows: newWindows }
  }),

  // 最小化窗口
  minimizeWindow: (taskId) => set((state) => ({
    windows: {
      ...state.windows,
      [taskId]: {
        ...state.windows[taskId],
        isMinimized: true
      }
    }
  })),

  // 恢复窗口
  restoreWindow: (taskId) => set((state) => ({
    windows: {
      ...state.windows,
      [taskId]: {
        ...state.windows[taskId],
        isMinimized: false,
        zIndex: Math.max(...Object.values(state.windows).map(w => w.zIndex || 0), 0) + 1
      }
    }
  })),

  // 置顶窗口
  bringToFront: (taskId) => set((state) => ({
    windows: {
      ...state.windows,
      [taskId]: {
        ...state.windows[taskId],
        zIndex: Math.max(...Object.values(state.windows).map(w => w.zIndex || 0), 0) + 1
      }
    }
  })),

  // 更新窗口位置
  updateWindowPosition: (taskId, position) => set((state) => ({
    windows: {
      ...state.windows,
      [taskId]: {
        ...state.windows[taskId],
        position
      }
    }
  }))
}))

export default useTaskStore
