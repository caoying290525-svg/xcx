import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useRef, useEffect } from 'react'
import { Send, Loader, Bot, User, Image as ImageIcon } from 'lucide-react-taro'
import { Network } from '@/network'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  images?: string[]
  timestamp: number
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollViewRef = useRef<string>('')

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      // 调用后端 API 与智能体对话
      const response = await Network.request({
        url: '/api/chat',
        method: 'POST',
        data: {
          message: userMessage.content,
          userId: 'user_' + Date.now()
        }
      })

      console.log('Chat response:', response)

      if (response?.data) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.data.content || response.data.answer || '抱歉，我暂时无法回答这个问题。',
          images: response.data.images || [],
          timestamp: Date.now()
        }
        setMessages(prev => [...prev, assistantMessage])
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，网络连接出现问题，请稍后重试。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenInBrowser = () => {
    // 在浏览器中打开 Coze 智能体
    const url = 'https://code.coze.cn/p/7650404255077072915/preview'
    
    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP || Taro.getEnv() === Taro.ENV_TYPE.TT) {
      // 小程序环境：使用 WebView
      Taro.navigateTo({
        url: `/pages/webview/index?url=${encodeURIComponent(url)}&title=${encodeURIComponent('AI研学导师')}`
      })
    } else {
      // H5 环境：直接打开新窗口
      window.open(url, '_blank')
    }
  }

  useEffect(() => {
    // 滚动到底部
    scrollViewRef.current = `msg-${messages.length - 1}`
  }, [messages])

  return (
    <View className="flex flex-col h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <View className="flex items-center h-12 px-4 bg-emerald-600">
        <View className="flex-1 flex items-center justify-center">
          <Bot size={24} color="#fff" className="mr-2" />
          <Text className="text-white text-lg font-semibold">AI研学导师</Text>
        </View>
      </View>

      {/* 提示信息 */}
      <View className="bg-amber-50 px-4 py-2 border-b border-amber-100">
        <Text className="text-amber-700 text-xs">
          💡 当前为简化版对话界面，如需完整功能（生图等），请点击下方打开完整版
        </Text>
      </View>

      {/* 消息列表 */}
      <ScrollView 
        className="flex-1 px-4 py-3"
        scrollY
        scrollIntoView={scrollViewRef.current}
        scrollWithAnimation
      >
        {messages.length === 0 ? (
          <View className="flex flex-col items-center justify-center py-20">
            <Bot size={48} color="#059669" />
            <Text className="text-gray-500 mt-4 text-center">
              你好！我是AI研学导师{'\n'}有什么可以帮助你的吗？
            </Text>
          </View>
        ) : (
          messages.map((msg, index) => (
            <View 
              key={msg.id} 
              id={`msg-${index}`}
              className={`flex mb-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {msg.role === 'assistant' && (
                <View className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mr-2">
                  <Bot size={20} color="#059669" />
                </View>
              )}
              <View 
                className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-white shadow-sm'
                }`}
              >
                <Text className={`text-sm ${msg.role === 'user' ? 'text-white' : 'text-gray-700'}`}>
                  {msg.content}
                </Text>
                {msg.images && msg.images.length > 0 && (
                  <View className="mt-2">
                    {msg.images.map((img, i) => (
                      <Text key={i} className="text-xs text-emerald-600 underline">{img}</Text>
                    ))}
                  </View>
                )}
              </View>
              {msg.role === 'user' && (
                <View className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center ml-2">
                  <User size={20} color="#666" />
                </View>
              )}
            </View>
          ))
        )}
        {isLoading && (
          <View className="flex items-center mb-4">
            <View className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mr-2">
              <Bot size={20} color="#059669" />
            </View>
            <View className="bg-white px-4 py-3 rounded-2xl shadow-sm flex items-center">
              <Loader size={16} color="#059669" className="animate-spin mr-2" />
              <Text className="text-gray-500 text-sm">正在思考...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 打开完整版按钮 */}
      <View className="px-4 py-2 bg-white border-t border-gray-100">
        <Button 
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full py-2 text-sm"
          onClick={handleOpenInBrowser}
        >
          <View className="flex items-center justify-center">
            <ImageIcon size={16} color="#fff" className="mr-1" />
            <Text className="text-white text-sm ml-1">打开完整版（支持生图）</Text>
          </View>
        </Button>
      </View>

      {/* 输入区域 */}
      <View className="flex items-center px-4 py-3 bg-white border-t border-gray-200">
        <View className="flex-1 bg-gray-100 rounded-full px-4 py-2">
          <Input
            className="w-full text-sm bg-transparent"
            placeholder="输入你的问题..."
            value={inputValue}
            onInput={(e) => setInputValue(e.detail.value)}
            onConfirm={handleSend}
            confirmType="send"
          />
        </View>
        <Button
          className={`ml-3 w-10 h-10 rounded-full flex items-center justify-center ${
            inputValue.trim() ? 'bg-emerald-500' : 'bg-gray-300'
          }`}
          onClick={handleSend}
          disabled={!inputValue.trim() || isLoading}
        >
          <Send size={20} color="#fff" />
        </Button>
      </View>
    </View>
  )
}
