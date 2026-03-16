import { useState, useEffect } from 'react'
import { X, Key, Save, AlertCircle, CheckCircle } from 'lucide-react'

const SettingsModal = ({ onClose }) => {
  const [apiKey, setApiKey] = useState('')
  const [baseURL, setBaseURL] = useState('https://www.dmxapi.cn')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    // 从 localStorage 加载配置
    const savedKey = localStorage.getItem('anthropic_api_key')
    const savedURL = localStorage.getItem('anthropic_base_url')
    if (savedKey) {
      setApiKey(savedKey)
    }
    if (savedURL) {
      setBaseURL(savedURL)
    }
  }, [])

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setMessage({ type: 'error', text: '请输入 API Key' })
      return
    }

    if (!apiKey.startsWith('sk-ant-')) {
      setMessage({ type: 'error', text: 'API Key 格式错误，应以 sk-ant- 开头' })
      return
    }

    setIsSaving(true)
    setMessage(null)

    try {
      // 保存到 localStorage
      localStorage.setItem('anthropic_api_key', apiKey)

      // 发送到后端
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
      const response = await fetch(`${BACKEND_URL}/api/settings/api-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ apiKey })
      })

      if (!response.ok) {
        throw new Error('保存失败')
      }

      setMessage({ type: 'success', text: '✅ API Key 保存成功！' })

      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (error) {
      console.error('保存 API Key 失败:', error)
      setMessage({ type: 'error', text: `保存失败: ${error.message}` })
    } finally {
      setIsSaving(false)
    }
  }

  const testConnection = async () => {
    if (!apiKey.trim()) {
      setMessage({ type: 'error', text: '请先输入 API Key' })
      return
    }

    setIsSaving(true)
    setMessage(null)

    try {
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
      const response = await fetch(`${BACKEND_URL}/api/settings/test-api-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apiKey,
          baseURL: baseURL || undefined
        })
      })

      const result = await response.json()

      if (result.valid) {
        setMessage({ type: 'success', text: '✅ API Key 有效！' })
      } else {
        setMessage({ type: 'error', text: '❌ API Key 无效或已过期' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: '测试失败，请检查网络连接' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Key className="w-6 h-6 text-blue-500" />
            <h2 className="text-2xl font-bold text-gray-800">系统设置</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-6">
          {/* API Key 配置 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-DbiimREkBrSAwjATx8i8OIznD9sVffb8kVzCHW4BlM7HQtzy"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm"
            />
            <p className="mt-2 text-sm text-gray-500">
              你的 API Key 将被安全存储，仅用于调用 Claude API
            </p>
          </div>

          {/* Base URL 配置 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Base URL <span className="text-gray-400">(可选)</span>
            </label>
            <input
              type="text"
              value={baseURL}
              onChange={(e) => setBaseURL(e.target.value)}
              placeholder="https://www.dmxapi.cn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm"
            />
            <p className="mt-2 text-sm text-gray-500">
              如果使用代理或中转服务，填写自定义 Base URL。留空使用官方 API
            </p>
          </div>

          {/* 消息提示 */}
          {message && (
            <div
              className={`flex items-center gap-2 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* 获取 API Key 说明 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
              <Key className="w-4 h-4" />
              如何获取 API Key？
            </h3>
            <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
              <li>访问 <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-900">Anthropic Console</a></li>
              <li>注册或登录你的账号</li>
              <li>进入 Settings → API Keys</li>
              <li>点击 "Create Key" 创建新的 API Key</li>
              <li>复制 Key 并粘贴到上面的输入框</li>
            </ol>
          </div>

          {/* 按钮组 */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={testConnection}
              disabled={isSaving || !apiKey.trim()}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              测试连接
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !apiKey.trim()}
              className="flex-1 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? '保存中...' : '保存设置'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
