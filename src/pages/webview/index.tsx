import { View, WebView, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { ArrowLeft, ExternalLink, MessageCircle } from 'lucide-react-taro'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export default function WebViewPage() {
  const router = useRouter()
  const [url, setUrl] = useState<string>('')
  const [title, setTitle] = useState<string>('加载中...')

  useEffect(() => {
    if (router.params.url) {
      const decodedUrl = decodeURIComponent(router.params.url)
      setUrl(decodedUrl)
      
      // 根据URL设置标题
      if (decodedUrl.includes('web-sdk') || decodedUrl.includes('coze.cn')) {
        setTitle('AI研学导师')
      } else if (decodedUrl.includes('.pdf')) {
        setTitle('研学手册')
      } else if (decodedUrl.includes('baidu.com')) {
        setTitle('地图导航')
      } else {
        setTitle('详情页面')
      }
    }
  }, [router.params.url])

  const handleBack = () => {
    Taro.navigateBack()
  }

  // 检测是否在小程序环境
  const isMiniApp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP || Taro.getEnv() === Taro.ENV_TYPE.TT

  // H5环境 - 使用 iframe 嵌入
  if (!isMiniApp) {
    if (url) {
      // 判断是否是Coze智能体 - 使用 iframe 嵌入
      const isCozeBot = url.includes('coze.cn')
      
      if (isCozeBot) {
        return (
          <View style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#fff' }}>
            {/* 顶部导航栏 */}
            <View style={{ 
              display: 'flex', 
              alignItems: 'center', 
              height: '50px', 
              padding: '0 12px', 
              backgroundColor: '#059669',
              flexShrink: 0
            }}
            >
              <View 
                onClick={handleBack} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  width: '36px', 
                  height: '36px' 
                }}
              >
                <ArrowLeft size={24} color="#fff" />
              </View>
              <View style={{ flex: 1, textAlign: 'center' }}>
                <Text style={{ fontSize: '17px', fontWeight: 500, color: '#fff' }}>AI研学导师</Text>
              </View>
              <View style={{ width: '36px' }} />
            </View>
            
            {/* iframe 嵌入 Coze 智能体 */}
            <iframe 
              src={url}
              style={{ 
                flex: 1, 
                width: '100%', 
                height: 'calc(100vh - 50px)', 
                border: 'none' 
              }}
              allow="microphone; camera; *"
              allowFullScreen
            />
          </View>
        )
      }
      
      // 非 Coze 链接 - 直接跳转新窗口
      if (typeof window !== 'undefined') {
        window.open(url, '_blank')
      }
      
      return (
        <View style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#f5f5f5' }}>
          <View style={{ textAlign: 'center', padding: '32px', backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', maxWidth: '320px' }}>
            <MessageCircle size={56} color="#059669" style={{ marginBottom: '16px' }} />
            <Text className="block text-xl font-semibold text-gray-800 mb-2">{title}</Text>
            <Text className="block text-sm text-gray-500 mb-6">页面已在新窗口打开，请切换查看</Text>
            <Button 
              className="w-full bg-emerald-600 text-white rounded-xl py-3 mb-3"
              onClick={() => window.open(url, '_blank')}
            >
              <View style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <ExternalLink size={18} color="#fff" />
                <Text style={{ color: '#fff', fontSize: '15px' }}>打开{title}</Text>
              </View>
            </Button>
            <Text 
              className="block text-sm text-emerald-600 mt-2" 
              style={{ cursor: 'pointer' }}
              onClick={handleBack}
            >
              返回上一页
            </Text>
          </View>
        </View>
      )
    }
    return (
      <View style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#fff' }}>
        <Text className="text-gray-500">正在加载...</Text>
      </View>
    )
  }

  // 小程序环境
  return (
    <View style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#fff' }}>
      {/* 顶部导航栏 */}
      <View style={{ 
        display: 'flex', 
        alignItems: 'center', 
        height: '50px', 
        padding: '0 12px', 
        backgroundColor: '#059669',
        flexShrink: 0
      }}
      >
        <View 
          onClick={handleBack} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            width: '36px', 
            height: '36px' 
          }}
        >
          <ArrowLeft size={24} color="#fff" />
        </View>
        <View style={{ flex: 1, textAlign: 'center' }}>
          <Text style={{ fontSize: '17px', fontWeight: 500, color: '#fff' }}>{title}</Text>
        </View>
        <View style={{ width: '36px' }} />
      </View>
      
      {/* WebView内容 */}
      {url && (
        <WebView 
          src={url} 
          style={{ flex: 1 }} 
        />
      )}
      
      {/* 小程序提示 */}
      <View style={{ 
        padding: '8px 12px', 
        backgroundColor: '#fef3c7', 
        borderTop: '1px solid #fcd34d',
        flexShrink: 0
      }}
      >
        <Text style={{ fontSize: '12px', color: '#92400e' }}>
          ⚠️ 如无法正常对话，请在微信小程序后台配置业务域名：code.coze.cn
        </Text>
      </View>
    </View>
  )
}
