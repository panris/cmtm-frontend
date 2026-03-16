# Claude 多任务后台管理系统 (CMTM)

一个极简的 React 前端原型，用于同时启动、监控和操作多个独立的 Claude 任务。

## 功能特性

- **任务看板**: Grid 布局展示所有任务卡片
- **实时监控**: 显示任务状态、进度和最新日志
- **多终端管理**: 支持多个浮动终端窗口同时运行
- **可拖拽窗口**: 终端窗口可自由拖拽定位
- **最小化功能**: 窗口可最小化到右下角任务栏
- **WebSocket 模拟**: 实时接收后端 Claude 任务日志
- **开箱即用**: 无需复杂配置，适合小白部署

## 技术栈

- **React 18** - UI 框架
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **Zustand** - 状态管理
- **react-draggable** - 拖拽功能
- **Lucide React** - 图标库
- **Socket.io-client** - WebSocket 客户端（已包含模拟实现）

## 快速开始

### 1. 安装依赖

```bash
cd cmtm-frontend
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

服务器会自动在浏览器中打开 `http://localhost:3000`

### 3. 构建生产版本

```bash
npm run build
```

构建后的文件在 `dist/` 目录中。

### 4. 预览生产版本

```bash
npm run preview
```

## 项目结构

```
cmtm-frontend/
├── public/                 # 静态资源
├── src/
│   ├── components/         # React 组件
│   │   ├── TaskBoard.jsx       # 任务看板（主页面）
│   │   ├── TaskCard.jsx        # 任务卡片
│   │   ├── FloatingTerminal.jsx # 浮动终端窗口
│   │   ├── TaskBar.jsx         # 右下角任务栏
│   │   └── NewTaskModal.jsx    # 新建任务弹窗
│   ├── store/              # 状态管理
│   │   └── useTaskStore.js     # Zustand store
│   ├── hooks/              # 自定义 Hooks
│   │   └── useWebSocket.js     # WebSocket 钩子
│   ├── utils/              # 工具函数
│   │   └── mockWebSocket.js    # 模拟 WebSocket
│   ├── App.jsx             # 根组件
│   ├── main.jsx            # 入口文件
│   └── index.css           # 全局样式
├── index.html              # HTML 模板
├── package.json            # 项目配置
├── vite.config.js          # Vite 配置
├── tailwind.config.js      # Tailwind 配置
└── postcss.config.js       # PostCSS 配置
```

## 使用说明

### 新建任务

1. 点击右上角"新建任务"按钮
2. 填写任务名称和目标提示词
3. 设置预估步数（可选）
4. 点击"创建任务"

### 查看任务终端

1. 点击任务卡片上的"进入终端"按钮
2. 终端窗口将弹出，显示实时日志
3. 可以拖拽窗口到任意位置
4. 支持同时打开多个终端窗口

### 最小化/恢复窗口

- 点击终端窗口左上角黄色按钮最小化
- 或点击右上角的最小化图标
- 最小化后，窗口会显示在右下角任务栏
- 点击任务栏图标恢复窗口

### 任务控制

- **暂停/恢复**: 点击任务卡片上的暂停/播放按钮
- **删除**: 点击任务卡片上的删除按钮
- **发送命令**: 在终端窗口底部输入框输入命令，按 Enter 发送

## WebSocket 集成

当前版本使用模拟 WebSocket 实现（`src/utils/mockWebSocket.js`）。

### 连接真实后端

修改 `src/hooks/useWebSocket.js` 文件：

```javascript
// 将这一行：
socketRef.current = new MockWebSocket('ws://localhost:4000')

// 替换为：
import io from 'socket.io-client'
socketRef.current = io('ws://your-backend-url')
```

### 后端 WebSocket 事件

前端监听以下事件：

- `connect` - 连接成功
- `log` - 接收任务日志
  ```javascript
  {
    taskId: 'task-001',
    message: '日志内容',
    timestamp: '2024-01-01T00:00:00.000Z'
  }
  ```
- `taskStatusUpdate` - 任务状态更新
  ```javascript
  {
    taskId: 'task-001',
    status: 'running', // running | paused | error | completed
    currentStep: 5
  }
  ```
- `commandResponse` - 命令响应
- `disconnect` - 断开连接

前端发送事件：

- `command` - 发送命令到任务
  ```javascript
  {
    taskId: 'task-001',
    command: '用户输入的命令'
  }
  ```

## 部署

### Vercel 部署

1. 安装 Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. 部署:
   ```bash
   vercel
   ```

### Netlify 部署

1. 构建项目:
   ```bash
   npm run build
   ```

2. 将 `dist/` 目录上传到 Netlify

### Docker 部署

创建 `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
RUN npm install -g serve
CMD ["serve", "-s", "dist", "-l", "3000"]
```

构建并运行:

```bash
docker build -t cmtm-frontend .
docker run -p 3000:3000 cmtm-frontend
```

## 自定义配置

### 修改端口

编辑 `vite.config.js`:

```javascript
export default defineConfig({
  server: {
    port: 3000, // 修改为你想要的端口
    open: true
  }
})
```

### 修改样式

- 全局样式: 编辑 `src/index.css`
- Tailwind 配置: 编辑 `tailwind.config.js`
- 组件样式: 直接在组件中使用 Tailwind 类名

## 常见问题

### Q: 终端窗口无法拖拽？
A: 确保鼠标点击在窗口头部区域（深灰色区域）。

### Q: 任务日志不更新？
A: 检查 WebSocket 连接状态，确保后端正常运行。在模拟模式下，日志每 3 秒自动生成一次。

### Q: 如何同时打开多个终端？
A: 点击不同任务卡片上的"进入终端"按钮，每个任务可以独立打开终端窗口。

### Q: 窗口最小化后如何恢复？
A: 查看屏幕右下角的任务栏，点击对应的任务图标即可恢复。

## 开发建议

- 使用 Chrome DevTools 调试
- 建议使用 VS Code + Vite 插件
- 开发时建议使用 React DevTools 扩展

## 许可证

MIT

## 联系方式

如有问题或建议，欢迎提 Issue。
