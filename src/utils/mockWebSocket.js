// 模拟 WebSocket 连接和日志推送
class MockWebSocket {
  constructor(url, getRunningTasksFn) {
    this.url = url
    this.getRunningTasks = getRunningTasksFn
    this.listeners = {}
    this.connected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5

    // 模拟连接延迟
    setTimeout(() => {
      this.connected = true
      this.emit('connect', { message: '已连接到服务器' })
      this.startMockLogs()
    }, 500)
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data))
    }
  }

  // 模拟日志生成
  startMockLogs() {
    const logTemplates = [
      '🤖 正在初始化 Claude 实例...',
      '📚 正在加载上下文信息...',
      '🚀 开始执行任务...',
      '🔍 正在分析数据结构...',
      '⚙️ 处理中... [进度: {progress}%]',
      '📊 正在生成分析报告...',
      '✨ 正在优化输出结果...',
      '✅ 完成当前步骤',
      '⏳ 等待下一步指令...',
      '💬 Claude: 我已经理解了你的需求',
      '🧠 Claude: 正在思考最佳解决方案...',
      '📝 Claude: 开始生成代码...',
      '🔧 Claude: 正在优化实现方案...',
      '🎯 Claude: 任务进展顺利',
      '💡 Claude: 发现了一个有趣的模式',
      '🔄 Claude: 正在迭代优化...',
      '🎉 执行成功！',
      '📋 日志: 检查点 #{checkpoint} 完成',
      '⚡ 性能优化: 响应时间 {time}ms',
      '🌟 质量评分: {score}/100'
    ]

    // 为每个运行中的任务立即生成初始日志
    const initialRunningTasks = this.getRunningTasks ? this.getRunningTasks() : []
    initialRunningTasks.forEach(task => {
      this.emit('log', {
        taskId: task.id,
        message: '🤖 Claude 任务已启动，正在初始化...',
        timestamp: new Date().toISOString()
      })

      setTimeout(() => {
        this.emit('log', {
          taskId: task.id,
          message: '✅ 系统就绪，开始执行任务',
          timestamp: new Date().toISOString()
        })
      }, 500)
    })

    // 定期生成新日志
    this.logInterval = setInterval(() => {
      if (!this.connected) return

      // 获取当前运行中的任务
      const runningTasks = this.getRunningTasks ? this.getRunningTasks() : []

      if (runningTasks.length === 0) {
        return // 没有运行中的任务，不生成日志
      }

      // 随机选择一个运行中的任务
      const randomTask = runningTasks[Math.floor(Math.random() * runningTasks.length)]

      // 随机选择一个模板
      const template = logTemplates[Math.floor(Math.random() * logTemplates.length)]
      const progress = Math.floor(Math.random() * 100)
      const checkpoint = Math.floor(Math.random() * 10) + 1
      const time = Math.floor(Math.random() * 500) + 50
      const score = Math.floor(Math.random() * 30) + 70

      let log = template
        .replace('{progress}', progress)
        .replace('{checkpoint}', checkpoint)
        .replace('{time}', time)
        .replace('{score}', score)

      this.emit('log', {
        taskId: randomTask.id,
        message: log,
        timestamp: new Date().toISOString()
      })

      // 20% 概率生成任务状态更新
      if (Math.random() < 0.2) {
        const currentStep = Math.floor(Math.random() * 10) + 1
        this.emit('taskStatusUpdate', {
          taskId: randomTask.id,
          currentStep: currentStep
        })
      }
    }, 2000) // 每2秒生成一条日志
  }

  // 发送命令到后端
  send(event, data) {
    console.log('发送命令:', event, data)

    // 模拟命令响应
    setTimeout(() => {
      this.emit('commandResponse', {
        taskId: data.taskId,
        success: true,
        message: `命令 "${data.command}" 已执行`
      })
    }, 500)
  }

  // 断开连接
  disconnect() {
    this.connected = false
    if (this.logInterval) {
      clearInterval(this.logInterval)
    }
    this.emit('disconnect', { message: '已断开连接' })
  }

  // 重连
  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`尝试重连... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

      setTimeout(() => {
        this.connected = true
        this.reconnectAttempts = 0
        this.emit('connect', { message: '重连成功' })
        this.startMockLogs()
      }, 2000)
    } else {
      console.error('重连失败: 已达到最大重连次数')
      this.emit('error', { message: '无法连接到服务器' })
    }
  }
}

export default MockWebSocket
