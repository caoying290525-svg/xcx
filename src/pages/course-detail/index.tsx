import { View, Text, WebView, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { BookOpen, Sparkles, MessageCircle, FileText, X, Mountain, Compass, Users, MapPin, TreePine, Calendar, ChevronLeft, ChevronRight, Navigation } from 'lucide-react-taro'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useCallback, useState, useMemo, useEffect } from 'react'
import { Network } from '@/network'
import GeologicalCompass from '@/components/GeologicalCompass'

// 5C素养类型定义 - 与后端API字段名一致
interface FiveCScores {
  cultural_understanding: number  // 文化理解与传承
  critical_thinking: number // 审辩思维
  innovation: number // 创新
  communication: number // 沟通
  collaboration: number // 合作
}

// 评价数据类型定义
interface EvaluationData {
  id?: number
  user_id: string
  course_id: number
  five_c_scores: FiveCScores
  overall_progress: number
  process_scores: Record<string, number>
  manual_scores: Record<string, number>
  presentation_scores: Record<string, number>
  updated_at?: string
}

// 默认评价数据
const defaultEvaluation: EvaluationData = {
  user_id: '',
  course_id: 1,
  five_c_scores: { cultural_understanding: 0, critical_thinking: 0, innovation: 0, communication: 0, collaboration: 0 },
  overall_progress: 0,
  process_scores: {
    attendance: 0,
    safety: 0,
    tools: 0,
    data_quality: 0,
    teamwork: 0,
    participation: 0
  },
  manual_scores: {
    task_completion: 0,
    data_recording: 0,
    drawing_quality: 0,
    reflection_depth: 0
  },
  presentation_scores: {
    content_logic: 0,
    media_quality: 0,
    expression: 0
  }
}

export default function CourseDetail() {
  const router = useRouter()
  const courseId = Number(router.params.id) || 1
  const initialTab = router.params.tab || 'preview'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [webViewUrl, setWebViewUrl] = useState<string | null>(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const [showCompass, setShowCompass] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [userId, setUserId] = useState<string>('')
  const [evaluation, setEvaluation] = useState<EvaluationData>(defaultEvaluation)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // 计算5C素养进度数据
  const evaluationData = useMemo(() => {
    const { five_c_scores } = evaluation
    const progress = [
      { name: '文化理解与传承', value: five_c_scores.cultural_understanding, color: '#10B981', description: '理解庐山诗词文化、书院文化，形成文化认同' },
      { name: '审辩思维', value: five_c_scores.critical_thinking, color: '#F59E0B', description: '飞来石成因辩论、河流袭夺推演、人地关系分析' },
      { name: '创新', value: five_c_scores.innovation, color: '#EF4444', description: '解说牌设计、专题研究报告、研学成果创新展示' },
      { name: '沟通', value: five_c_scores.communication, color: '#3B82F6', description: '辩论表达、访谈调研、成果汇报' },
      { name: '合作', value: five_c_scores.collaboration, color: '#8B5CF6', description: '小组分工协作、产状测量配合、样方调查协作' }
    ]
    const overall = Math.round(progress.reduce((sum, item) => sum + item.value, 0) / 5)
    
    // 研学评价量表数据
    const evaluationScores = {
      process: [
        { name: '出勤与时间观念', score: 5, max: 5 },
        { name: '安全与纪律意识', score: 5, max: 5 },
        { name: '工具使用规范', score: 4, max: 5 },
        { name: '数据采集质量', score: 4, max: 5 },
        { name: '小组分工协作', score: 5, max: 5 },
        { name: '探究参与度', score: 4, max: 5 }
      ],
      handbook: [
        { name: '任务单完整性', score: 5, max: 6 },
        { name: '数据记录规范性', score: 5, max: 6 },
        { name: '手绘图质量', score: 6, max: 7 },
        { name: '反思与访谈深度', score: 5, max: 6 }
      ],
      presentation: [
        { name: '内容与逻辑', score: 5, max: 6 },
        { name: '媒体制作质量', score: 4, max: 5 },
        { name: '语言表达能力', score: 4, max: 5 }
      ]
    }
    
    return { c5Progress: progress, overallProgress: overall, evaluationScores }
  }, [evaluation])
  
  // 更新5C素养分数
  const handleUpdateC5Score = useCallback((field: string, value: number) => {
    setEvaluation(prev => ({
      ...prev,
      five_c_scores: {
        ...prev.five_c_scores,
        [field]: value
      }
    }))
  }, [])

  // 研学时间安排图片
  const scheduleImages = useMemo(() => [
    'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/schedule_1_85a962fa.png?sign=1783835976-33fd5ad8bc-0-f2b53fe6e043c575ee9c713d1bb89db6c4c6f992c28359057c65fb5687039da0',
    'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/schedule_2_472314bd.png?sign=1783835977-f13fd79f74-0-fdfb8ad0554bd79f845dd8767046e47edafdac31bf00bb30bd88a1eb597137f4',
    'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/schedule_3_3c309673.png?sign=1783835977-3982e137dc-0-0b36ba91e29a3b36f422e23d1ce445a147cdf95721d1763d797170c7fb130a58',
    'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/schedule_4_f2a1bd29.png?sign=1783835977-94e2268b17-0-a454b3d9c5a3345eb0d4aa9a22a51d328cb412c9931ebbde12046fe31733703f'
  ], [])

  // 当 URL 参数中的 tab 变化时，同步更新 activeTab
  useEffect(() => {
    const tab = router.params.tab
    if (tab && ['preview', 'explore', 'resource', 'feedback'].includes(tab)) {
      setActiveTab(tab)
    }
  }, [router.params.tab])

  // 初始化用户ID（从本地存储获取或生成新ID）
  useEffect(() => {
    const initUserId = async () => {
      try {
        let storedUserId = Taro.getStorageSync('lusan_user_id')
        if (!storedUserId) {
          // 生成新的用户ID（使用时间戳 + 随机数）
          storedUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          Taro.setStorageSync('lusan_user_id', storedUserId)
        }
        setUserId(storedUserId)
        console.log('用户ID:', storedUserId)
      } catch (error) {
        console.error('初始化用户ID失败:', error)
      }
    }
    initUserId()
  }, [])

  // 获取用户评价数据
  const fetchEvaluation = useCallback(async () => {
    if (!userId) return
    
    setIsLoading(true)
    try {
      console.log('获取评价数据:', { userId, courseId })
      const res = await Network.request({
        url: '/api/evaluation/get',
        method: 'GET',
        data: { userId, courseId }
      })
      console.log('评价数据响应:', res.data)
      
      if (res.data?.code === 200 && res.data?.data) {
        setEvaluation(res.data.data)
      } else {
        // 新用户，重置为默认值
        setEvaluation({ ...defaultEvaluation, user_id: userId, course_id: courseId })
      }
    } catch (error) {
      console.error('获取评价数据失败:', error)
      // 出错时使用默认值
      setEvaluation({ ...defaultEvaluation, user_id: userId, course_id: courseId })
    } finally {
      setIsLoading(false)
    }
  }, [userId, courseId])

  // 用户ID变化时获取评价数据
  useEffect(() => {
    if (userId) {
      fetchEvaluation()
    }
  }, [userId, fetchEvaluation])

  // 保存评价数据
  const saveEvaluation = useCallback(async (data: Partial<EvaluationData>) => {
    if (!userId) return
    
    setIsSaving(true)
    try {
      const updateData = { ...evaluation, ...data, user_id: userId, course_id: courseId }
      console.log('保存评价数据:', updateData)
      
      const res = await Network.request({
        url: '/api/evaluation/save',
        method: 'POST',
        data: updateData
      })
      console.log('保存响应:', res.data)
      
      if (res.data?.code === 200) {
        setEvaluation(updateData)
        Taro.showToast({ title: '保存成功', icon: 'success' })
      }
    } catch (error) {
      console.error('保存评价数据失败:', error)
      Taro.showToast({ title: '保存失败', icon: 'error' })
    } finally {
      setIsSaving(false)
    }
  }, [userId, courseId, evaluation])

  // 课程数据
  const courses = useMemo(() => ({
    1: {
      title: '横看"山"成岭，侧观"史"成峰',
      subtitle: '基于5C模型的庐山自然人文互馈研学课程设计',
      category: '研学课程',
      description: '探索庐山自然与人文的交融，感悟山水之美与历史之韵'
    }
  }), [])

  const course = courses[courseId as keyof typeof courses] || courses[1]

  // 三大单元数据
  const units = useMemo(() => [
    {
      id: 1,
      title: '第一单元：量山脊骨相，探石语纷争',
      icon: Mountain,
      color: 'emerald',
      description: '测量山脊岩层产状，探索飞来石成因之谜',
      activities: [
        '关卡1：虎背岭·岩层密码 - 测量岩层产状，观察X型节理',
        '关卡2：飞来石成因之谜 - 冰川派 vs 崩塌派辩论',
        '关卡3：环境佐证 - 植被土壤调查，反演古气候',
        '关卡4：宏观视野 - 俯瞰五岭四谷格局',
        '关卡5：证据链辩论赛 - 立论、攻辩、总结'
      ]
    },
    {
      id: 2,
      title: '第二单元：刻岩心节理，探水脉改道',
      icon: Compass,
      color: 'blue',
      description: '观察岩心节理构造，推演河流袭夺过程',
      activities: [
        '关卡1：节理侦探 - 寻找X型节理，测量产状',
        '关卡2：崩塌模拟实验室 - 搭建模型，对照实验',
        '关卡3：袭夺现场推演 - 识别袭夺弯、风口、断头河',
        '关卡4：手绘水系图 - 绘制袭夺三阶段水系图',
        '关卡5：解说牌创意赛 - 设计袭夺遗址解说牌'
      ]
    },
    {
      id: 3,
      title: '第三单元：鉴东西双谷，探人心归处',
      icon: Users,
      color: 'purple',
      description: '考察牯岭双城，探究居民恋地情结',
      activities: [
        '关卡1：探秘牯岭双城 - 对比东谷与西谷功能差异',
        '关卡2：回望百年风云 - 美庐建筑风格分析',
        '专题研究：居民恋地情结 - 访谈调研，撰写报告'
      ]
    }
  ], [])

  const handleTabClick = useCallback((tab: string) => {
    setActiveTab(tab)
    setWebViewUrl(null)
  }, [])

  const handleCloseWebView = useCallback(() => {
    setWebViewUrl(null)
  }, [])

  const handleOpenWebView = useCallback((url: string) => {
    setWebViewUrl(url)
  }, [])

  return (
    <View className="min-h-screen bg-green-50 pb-16">
      {/* Course Header */}
      <View className="bg-gradient-to-br from-emerald-600 to-emerald-700 px-4 py-6">
        <Badge variant="secondary" className="bg-emerald-600 text-white mb-3">
          {course.category}
        </Badge>
        <Text className="block text-xl font-bold text-white mb-2">{course.title}</Text>
        <Text className="block text-sm text-emerald-100 mb-2">{course.subtitle}</Text>
        <Text className="block text-xs text-emerald-200">{course.description}</Text>
      </View>

      {/* Teaching Loop Tabs */}
      <View className="bg-white px-4 py-3 border-b border-emerald-200">
        <View className="flex flex-row gap-2">
          <View
            className={`flex-1 flex flex-col items-center py-3 rounded-xl ${
              activeTab === 'preview' ? 'bg-emerald-100' : 'bg-slate-50'
            }`}
            onClick={() => handleTabClick('preview')}
          >
            <BookOpen
              size={22}
              color={activeTab === 'preview' ? '#059669' : '#64748b'}
            />
            <Text className={`text-xs mt-2 ${activeTab === 'preview' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
              研学准备
            </Text>
          </View>
          
          <View
            className={`flex-1 flex flex-col items-center py-3 rounded-xl ${
              activeTab === 'explore' ? 'bg-blue-100' : 'bg-slate-50'
            }`}
            onClick={() => handleTabClick('explore')}
          >
            <Compass
              size={22}
              color={activeTab === 'explore' ? '#1d4ed8' : '#64748b'}
            />
            <Text className={`text-xs mt-2 ${activeTab === 'explore' ? 'text-blue-700 font-semibold' : 'text-slate-500'}`}>
              实地探究
            </Text>
          </View>
          
          <View
            className={`flex-1 flex flex-col items-center py-3 rounded-xl ${
              activeTab === 'resource' ? 'bg-purple-100' : 'bg-slate-50'
            }`}
            onClick={() => handleTabClick('resource')}
          >
            <Sparkles
              size={22}
              color={activeTab === 'resource' ? '#7c3aed' : '#64748b'}
            />
            <Text className={`text-xs mt-2 ${activeTab === 'resource' ? 'text-purple-700 font-semibold' : 'text-slate-500'}`}>
              研学AI导师
            </Text>
          </View>
          
          <View
            className={`flex-1 flex flex-col items-center py-3 rounded-xl ${
              activeTab === 'feedback' ? 'bg-orange-100' : 'bg-slate-50'
            }`}
            onClick={() => handleTabClick('feedback')}
          >
            <MessageCircle
              size={22}
              color={activeTab === 'feedback' ? '#ea580c' : '#64748b'}
            />
            <Text className={`text-xs mt-2 ${activeTab === 'feedback' ? 'text-orange-700 font-semibold' : 'text-slate-500'}`}>
              评价反馈
            </Text>
          </View>
        </View>
      </View>

      {/* Tab Content */}
      <View className="px-4 py-4">
        {/* 研学准备 Tab */}
        {activeTab === 'preview' && !webViewUrl && (
          <View className="space-y-4">
            <Card className="bg-white">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-slate-800 mb-3">研学准备清单</Text>
                
                <View className="space-y-4">
                  <View>
                    <View className="flex items-center gap-2 mb-2">
                      <BookOpen size={18} color="#059669" />
                      <Text className="text-sm font-medium text-slate-700">思想准备</Text>
                    </View>
                    <Text className="text-xs text-slate-500 pl-6">
                      增强安全与环保意识，注重团队协作，树立人地协调观
                    </Text>
                  </View>
                  
                  <View>
                    <View className="flex items-center gap-2 mb-2">
                      <MapPin size={18} color="#1d4ed8" />
                      <Text className="text-sm font-medium text-slate-700">物品准备</Text>
                    </View>
                    <Text className="text-xs text-slate-500 pl-6">
                      个人物品、学习用品、地质罗盘、地质锤、卷尺等专业器材
                    </Text>
                  </View>
                  
                  <View>
                    <View className="flex items-center gap-2 mb-2">
                      <Users size={18} color="#7c3aed" />
                      <Text className="text-sm font-medium text-slate-700">组织准备</Text>
                    </View>
                    <Text className="text-xs text-slate-500 pl-6">
                      40名学生分5组，每组8人，设组长、记录员、摄影员、安全员
                    </Text>
                  </View>
                  
                  <View>
                    <View className="flex items-center gap-2 mb-2">
                      <TreePine size={18} color="#ea580c" />
                      <Text className="text-sm font-medium text-slate-700">知识准备</Text>
                    </View>
                    <Text className="text-xs text-slate-500 pl-6">
                      预习庐山地质构造、地貌类型、土壤植被垂直分异、人文历史
                    </Text>
                  </View>
                </View>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
              <CardContent className="p-4">
                <Text className="block text-sm font-semibold text-slate-800 mb-2">研学时间与地点</Text>
                <View 
                  className="flex items-start gap-2 mb-2"
                  onClick={async () => {
                    const env = Taro.getEnv()
                    if (env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT) {
                      // 小程序环境：使用内置地图
                      try {
                        await Taro.openLocation({
                          latitude: 29.55,
                          longitude: 115.95,
                          name: '庐山风景名胜区',
                          address: '江西省九江市庐山市',
                          scale: 12
                        })
                      } catch (error) {
                        console.error('打开地图失败:', error)
                        Taro.showToast({ title: '打开地图失败', icon: 'none' })
                      }
                    } else {
                      // H5环境：打开百度地图网页
                      const baiduMapUrl = 'https://map.baidu.com/poi/%E5%BA%90%E5%B1%B1%E9%A3%8E%E6%99%AF%E5%90%8D%E8%83%9C%E5%8C%BA/@12910808.880043555,3425980.9757917393,11.72z/maptype%3DB_EARTH_MAP?uid=6cb01d2a9e7b7c506ca3cc72&ugc_type=3&ugc_ver=1&device_ratio=2&compat=1&en_uid=6cb01d2a9e7b7c506ca3cc72&pcevaname=pc4.1&querytype=detailConInfo&da_src=shareurl'
                      window.open(baiduMapUrl, '_blank')
                    }
                  }}
                >
                  <MapPin size={16} color="#059669" />
                  <Text className="text-sm text-emerald-600 underline">庐山风景名胜区（江西省九江市）</Text>
                </View>
                <View className="flex items-start gap-2">
                  <Compass size={16} color="#1d4ed8" />
                  <Text className="text-sm text-slate-600">春秋季节中期，3天研学行程</Text>
                </View>
              </CardContent>
            </Card>
            
            {/* 研学时间安排 */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="p-4">
                <View className="flex items-center gap-2 mb-3">
                  <Calendar size={20} color="#1d4ed8" />
                  <Text className="text-sm font-semibold text-slate-800">研学时间安排</Text>
                </View>
                <Text className="block text-xs text-slate-600 mb-3">
                  点击查看详细的研学日程安排，包含每日行程与活动内容
                </Text>
                <Button
                  className="w-full bg-blue-600 text-white"
                  onClick={() => {
                    setCurrentImageIndex(0)
                    setShowSchedule(true)
                  }}
                >
                  查看研学时间安排
                </Button>
              </CardContent>
            </Card>
          </View>
        )}

        {/* 研学时间安排图片预览弹窗 */}
        {showSchedule && (
          <View className="fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col">
            {/* 顶部标题栏 */}
            <View className="flex items-center justify-between px-4 py-3 bg-black">
              <Text className="text-white text-lg font-semibold">研学时间安排</Text>
              <View onClick={() => setShowSchedule(false)}>
                <X size={24} color="#ffffff" />
              </View>
            </View>
            
            {/* 图片展示区域 */}
            <View className="flex-1 flex items-center justify-center px-4">
              <Image
                src={scheduleImages[currentImageIndex]}
                mode="widthFix"
                className="w-full"
              />
            </View>
            
            {/* 底部导航 */}
            <View className="flex items-center justify-between px-4 py-4 bg-black">
              <View 
                className={`p-2 rounded-full ${currentImageIndex > 0 ? 'bg-white bg-opacity-20' : 'bg-white bg-opacity-5'}`}
                onClick={() => {
                  if (currentImageIndex > 0) {
                    setCurrentImageIndex(currentImageIndex - 1)
                  }
                }}
              >
                <ChevronLeft size={24} color={currentImageIndex > 0 ? '#ffffff' : '#666666'} />
              </View>
              
              {/* 缩略图指示器 */}
              <View className="flex gap-2">
                {scheduleImages.map((_, index) => (
                  <View
                    key={index}
                    className={`w-2 h-2 rounded-full ${index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-30'}`}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </View>
              
              <View 
                className={`p-2 rounded-full ${currentImageIndex < scheduleImages.length - 1 ? 'bg-white bg-opacity-20' : 'bg-white bg-opacity-5'}`}
                onClick={() => {
                  if (currentImageIndex < scheduleImages.length - 1) {
                    setCurrentImageIndex(currentImageIndex + 1)
                  }
                }}
              >
                <ChevronRight size={24} color={currentImageIndex < scheduleImages.length - 1 ? '#ffffff' : '#666666'} />
              </View>
            </View>
          </View>
        )}

        {/* 地质罗盘弹窗 */}
        {showCompass && (
          <GeologicalCompass onClose={() => setShowCompass(false)} />
        )}

        {/* 实地探究 Tab - 三大单元 */}
        {activeTab === 'explore' && !webViewUrl && (
          <View className="space-y-4">
            {/* 研学手册 */}
            <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
              <CardContent className="p-4">
                <View className="flex items-center gap-2 mb-3">
                  <FileText size={20} color="#059669" />
                  <Text className="text-sm font-semibold text-slate-800">研学手册</Text>
                </View>
                <Text className="block text-xs text-slate-600 mb-3">
                  查看详细的研学手册，包含行程安排、任务要求、安全须知等内容
                </Text>
                <Button
                  className="w-full bg-emerald-600 text-white"
                  onClick={() => {
                    // 直接跳转到webview页面查看PDF
                    const pdfUrl = 'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/proxy_7965b470?sign=1783845072-069f05864a-0-deab77041956cce8071679fde0a0af719a435f82a4fc0e3a518f9c2d9ed62e06'
                    handleOpenWebView(pdfUrl)
                  }}
                >
                  查看研学手册
                </Button>
              </CardContent>
            </Card>
            
            {/* 地质罗盘工具 */}
            <Card className="bg-gradient-to-r from-amber-50 to-orange-50">
              <CardContent className="p-4">
                <View className="flex items-center gap-2 mb-3">
                  <Navigation size={20} color="#d97706" />
                  <Text className="text-sm font-semibold text-slate-800">地质罗盘 - 产状测量工具</Text>
                </View>
                <Text className="block text-xs text-slate-600 mb-3">
                  使用地质罗盘测量岩层的走向、倾向和倾角，科学记录产状数据
                </Text>
                <Button
                  className="w-full bg-amber-600 text-white"
                  onClick={() => setShowCompass(true)}
                >
                  打开地质罗盘
                </Button>
              </CardContent>
            </Card>
            
            <Text className="block text-base font-semibold text-slate-800">三大研学单元</Text>
            
            {units.map((unit) => {
              const IconComponent = unit.icon
              const colorMap: Record<string, { bg: string; text: string; border: string }> = {
                emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
                blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
                purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' }
              }
              const colors = colorMap[unit.color]
              
              return (
                <Card key={unit.id} className="bg-white">
                  <CardContent className="p-4">
                    <View className="flex items-start gap-3 mb-3">
                      <View className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                        <IconComponent size={20} color={unit.color === 'emerald' ? '#059669' : unit.color === 'blue' ? '#1d4ed8' : '#7c3aed'} />
                      </View>
                      <View className="flex-1">
                        <Text className="block text-sm font-semibold text-slate-800">{unit.title}</Text>
                        <Text className="block text-xs text-slate-500 mt-1">{unit.description}</Text>
                      </View>
                    </View>
                    
                    <View className="space-y-2 pl-1">
                      {unit.activities.map((activity, idx) => (
                        <View key={idx} className="flex items-start gap-2">
                          <View className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-1">
                            <Text className="text-xs text-slate-600">{idx + 1}</Text>
                          </View>
                          <Text className="text-xs text-slate-600 flex-1">{activity}</Text>
                        </View>
                      ))}
                    </View>
                  </CardContent>
                </Card>
              )
            })}
          </View>
        )}

        {/* 研学AI导师 Tab */}
        {activeTab === 'resource' && !webViewUrl && (
          <View className="space-y-4">
            <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
              <CardContent className="p-4">
                <View className="flex items-center gap-3 mb-3">
                  <View className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Sparkles size={24} color="#059669" />
                  </View>
                  <View>
                    <Text className="block text-base font-semibold text-slate-800">研学AI导师</Text>
                    <Text className="block text-xs text-slate-500">智能问答 · 研学指导</Text>
                  </View>
                </View>
                
                <Text className="block text-sm text-slate-600 mb-4">
                  你好！我是研学AI导师，可以帮你解答庐山地质、人文、生态等方面的问题，还可以指导你的研学报告撰写。
                </Text>
                
                <Button
                  className="w-full bg-emerald-600 text-white"
                  onClick={() => {
                    Taro.navigateTo({
                      url: '/pages/webview/index?url=' + encodeURIComponent('https://code.coze.cn/web-sdk/7650404255077072915')
                    })
                  }}
                >
                  开始与AI导师对话
                </Button>
              </CardContent>
            </Card>
            
            <Card className="bg-white">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-slate-800 mb-3">研学成果展示</Text>
                
                <View className="space-y-3">
                  <View className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                    <FileText size={20} color="#059669" />
                    <View>
                      <Text className="text-sm font-medium text-slate-800">研学报告</Text>
                      <Text className="text-xs text-slate-500">包含文字、图片、数据、手绘图等</Text>
                    </View>
                  </View>
                  
                  <View className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <MessageCircle size={20} color="#1d4ed8" />
                    <View>
                      <Text className="text-sm font-medium text-slate-800">辩论赛成果</Text>
                      <Text className="text-xs text-slate-500">飞来石成因证据链辩论</Text>
                    </View>
                  </View>
                  
                  <View className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                    <Sparkles size={20} color="#7c3aed" />
                    <View>
                      <Text className="text-sm font-medium text-slate-800">解说牌设计</Text>
                      <Text className="text-xs text-slate-500">袭夺遗址解说牌创意赛作品</Text>
                    </View>
                  </View>
                  
                  <View className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                    <Users size={20} color="#ea580c" />
                    <View>
                      <Text className="text-sm font-medium text-slate-800">专题研究报告</Text>
                      <Text className="text-xs text-slate-500">旅游开发背景下的居民恋地情结</Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
              <CardContent className="p-4">
                <Text className="block text-sm font-semibold text-slate-800 mb-2">5C素养培养</Text>
                <View className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">文化理解与传承</Badge>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">审辩思维</Badge>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700">创新</Badge>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700">沟通</Badge>
                  <Badge variant="secondary" className="bg-pink-100 text-pink-700">合作</Badge>
                </View>
              </CardContent>
            </Card>
          </View>
        )}

        {/* 评价反馈 Tab */}
        {activeTab === 'feedback' && !webViewUrl && (
          <View className="space-y-4">
            {isLoading && (
              <View className="p-4 bg-slate-50 rounded-lg text-center">
                <Text className="text-slate-500">加载评价数据中...</Text>
              </View>
            )}
            {/* 综合素养进度 */}
            <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 overflow-hidden">
              <CardContent className="p-5">
                <View className="flex items-center justify-between">
                  <View>
                    <Text className="text-white text-opacity-80 text-sm">综合素养发展进度</Text>
                    <Text className="text-white text-4xl font-bold mt-1">{evaluationData.overallProgress}%</Text>
                  </View>
                  <View className="w-20 h-20 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                    <Text className="text-white text-2xl font-bold">5C</Text>
                  </View>
                </View>
                <View className="mt-4 h-2 bg-white bg-opacity-20 rounded-full overflow-hidden">
                  <View className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${evaluationData.overallProgress}%` }} />
                </View>
              </CardContent>
            </Card>

            {/* 5C素养发展详情 */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <View className="flex items-center justify-between mb-4">
                  <Text className="block text-base font-semibold text-slate-800">5C素养发展详情</Text>
                  <Text className="text-xs text-slate-400">点击可调整进度</Text>
                </View>
                
                <View className="space-y-4">
                  {evaluationData.c5Progress.map((item, index) => (
                    <View key={index} className="group">
                      <View className="flex justify-between items-center mb-1">
                        <View className="flex items-center gap-2">
                          <View className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <Text className="text-sm text-slate-700 font-medium">{item.name}</Text>
                        </View>
                        <View className="flex items-center gap-2">
                          <Text className="text-sm font-bold" style={{ color: item.color }}>{item.value}%</Text>
                          <View className="flex gap-1">
                            <View 
                              className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center active:bg-slate-200"
                              onClick={() => {
                                const fields = ['cultural_understanding', 'critical_thinking', 'innovation', 'communication', 'collaboration']
                                handleUpdateC5Score(fields[index], Math.max(0, item.value - 10))
                              }}
                            >
                              <Text className="text-slate-600 text-xs font-bold">−</Text>
                            </View>
                            <View 
                              className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center active:bg-slate-200"
                              onClick={() => {
                                const fields = ['cultural_understanding', 'critical_thinking', 'innovation', 'communication', 'collaboration']
                                handleUpdateC5Score(fields[index], Math.min(100, item.value + 10))
                              }}
                            >
                              <Text className="text-slate-600 text-xs font-bold">+</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                      <View className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <View 
                          className="h-full rounded-full transition-all duration-300" 
                          style={{ width: `${item.value}%`, backgroundColor: item.color }} 
                        />
                      </View>
                      <Text className="text-xs text-slate-500 mt-1 ml-5">{item.description}</Text>
                    </View>
                  ))}
                </View>
                
                {/* 保存按钮 */}
                <View className="mt-4 pt-4 border-t border-slate-100">
                  <Button 
                    className="w-full bg-emerald-600 text-white"
                    onClick={() => saveEvaluation({})}
                    disabled={isSaving}
                  >
                    <Text className="text-white font-medium">{isSaving ? '保存中...' : '保存评价数据'}</Text>
                  </Button>
                </View>
              </CardContent>
            </Card>

            {/* 研学评价量表 */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-slate-800 mb-3">研学评价量表</Text>
                
                <View className="space-y-3">
                  {/* 研学过程表现 */}
                  <View className="p-3 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg">
                    <Text className="text-sm font-medium text-slate-700 mb-2">📊 研学过程表现</Text>
                    <View className="grid grid-cols-2 gap-2">
                      {evaluationData.evaluationScores.process.map((item, i) => (
                        <View key={i} className="flex justify-between items-center p-2 bg-white rounded">
                          <Text className="text-xs text-slate-600">{item.name}</Text>
                          <View className="flex items-center gap-1">
                            <Text className="text-xs font-medium text-emerald-600">{item.score}/{item.max}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                  
                  {/* 研学手册完成 */}
                  <View className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                    <Text className="text-sm font-medium text-blue-700 mb-2">📖 研学手册完成</Text>
                    <View className="grid grid-cols-2 gap-2">
                      {evaluationData.evaluationScores.handbook.map((item, i) => (
                        <View key={i} className="flex justify-between items-center p-2 bg-white rounded">
                          <Text className="text-xs text-slate-600">{item.name}</Text>
                          <Text className="text-xs font-medium text-blue-600">{item.score}/{item.max}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  
                  {/* 研学汇报表现 */}
                  <View className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                    <Text className="text-sm font-medium text-purple-700 mb-2">🎤 研学汇报表现</Text>
                    <View className="grid grid-cols-2 gap-2">
                      {evaluationData.evaluationScores.presentation.map((item, i) => (
                        <View key={i} className="flex justify-between items-center p-2 bg-white rounded">
                          <Text className="text-xs text-slate-600">{item.name}</Text>
                          <Text className="text-xs font-medium text-purple-600">{item.score}/{item.max}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
            
            {/* 评价量表 */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-slate-800 mb-3">研学评价量表</Text>
                
                <View className="space-y-3">
                  <Text className="text-sm font-medium text-slate-700">研学过程表现</Text>
                  
                  <View className="space-y-2 ml-2">
                    {[
                      { name: '出勤与时间观念', score: 5, max: 5 },
                      { name: '安全与纪律意识', score: 5, max: 5 },
                      { name: '工具使用规范', score: 4, max: 5 },
                      { name: '数据采集质量', score: 4, max: 5 },
                      { name: '小组分工协作', score: 5, max: 5 },
                      { name: '探究参与度', score: 4, max: 5 },
                    ].map((item, idx) => (
                      <View key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <Text className="text-xs text-slate-600">{item.name}</Text>
                        <View className="flex gap-1">
                          {Array.from({ length: item.max }).map((_, i) => (
                            <View key={i} className={`w-4 h-4 rounded-full ${i < item.score ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                          ))}
                          <Text className="text-xs text-slate-500 ml-1">{item.score}/{item.max}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                  
                  <Text className="text-sm font-medium text-slate-700 mt-4">研学手册完成</Text>
                  <View className="space-y-2 ml-2">
                    {[
                      { name: '任务单完整性', score: 6, max: 6 },
                      { name: '数据记录规范性', score: 5, max: 6 },
                      { name: '手绘图质量', score: 7, max: 7 },
                      { name: '反思与访谈深度', score: 5, max: 6 },
                    ].map((item, idx) => (
                      <View key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <Text className="text-xs text-slate-600">{item.name}</Text>
                        <View className="flex gap-1">
                          {Array.from({ length: item.max }).map((_, i) => (
                            <View key={i} className={`w-4 h-4 rounded-full ${i < item.score ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                          ))}
                          <Text className="text-xs text-slate-500 ml-1">{item.score}/{item.max}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                  
                  <Text className="text-sm font-medium text-slate-700 mt-4">研学汇报表现</Text>
                  <View className="space-y-2 ml-2">
                    {[
                      { name: '内容与逻辑', score: 6, max: 6 },
                      { name: '媒体制作质量', score: 5, max: 5 },
                      { name: '语言表达能力', score: 5, max: 5 },
                    ].map((item, idx) => (
                      <View key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <Text className="text-xs text-slate-600">{item.name}</Text>
                        <View className="flex gap-1">
                          {Array.from({ length: item.max }).map((_, i) => (
                            <View key={i} className={`w-4 h-4 rounded-full ${i < item.score ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                          ))}
                          <Text className="text-xs text-slate-500 ml-1">{item.score}/{item.max}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </CardContent>
            </Card>
            
            {/* 评价方式说明 */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-slate-800 mb-3">评价方式</Text>
                
                <View className="space-y-3">
                  <View className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                    <View className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Text className="text-lg font-bold text-emerald-600">自</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-emerald-700">自我评价</Text>
                      <Text className="text-xs text-slate-500 mt-1">对研学过程中的表现进行自我反思与总结，填写研学评价量表</Text>
                    </View>
                  </View>
                  
                  <View className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <View className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Text className="text-lg font-bold text-blue-600">互</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-blue-700">组间互评</Text>
                      <Text className="text-xs text-slate-500 mt-1">展示研学成果，交流对庐山世界遗产保护的见解，小组互评</Text>
                    </View>
                  </View>
                  
                  <View className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                    <View className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Text className="text-lg font-bold text-purple-600">师</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-purple-700">教师评价</Text>
                      <Text className="text-xs text-slate-500 mt-1">从知识掌握、实践操作、团队协作、成果展示等方面综合评价</Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
            
            {/* 研学AI导师 */}
            <Card className="bg-gradient-to-r from-emerald-500 to-teal-600">
              <CardContent className="p-4">
                <View className="flex items-center gap-3 mb-3">
                  <View className="w-12 h-12 rounded-xl bg-white bg-opacity-20 flex items-center justify-center">
                    <Sparkles size={24} color="white" />
                  </View>
                  <View>
                    <Text className="text-base font-semibold text-white">研学AI导师</Text>
                    <Text className="text-xs text-white text-opacity-80">智能问答 · 研学指导 · 成果反馈</Text>
                  </View>
                </View>
                <Text className="text-sm text-white text-opacity-90 mb-3">
                  遇到研学问题？想深入了解庐山地质文化？AI导师为你答疑解惑，帮助你更好地完成研学任务。
                </Text>
                <Button 
                  className="w-full bg-white hover:bg-slate-100"
                  onClick={() => Taro.navigateTo({ url: '/pages/webview/index?url=' + encodeURIComponent('https://code.coze.cn/p/7650404255077072915/preview') })}
                >
                  <Text className="text-emerald-700 font-medium">开始与AI导师对话</Text>
                </Button>
              </CardContent>
            </Card>
            
            {/* 研学完成 */}
            <Card className="bg-gradient-to-r from-emerald-100 to-blue-100">
              <CardContent className="p-4 text-center">
                <View className="w-16 h-16 rounded-full bg-emerald-200 mx-auto mb-3 flex items-center justify-center">
                  <Sparkles size={32} color="#059669" />
                </View>
                <Text className="block text-base font-semibold text-slate-800">研学完成</Text>
                <Text className="block text-sm text-slate-500 mt-1">
                  恭喜完成庐山研学之旅！{'\n'}横看「山」成岭，侧观「史」成峰
                </Text>
              </CardContent>
            </Card>
          </View>
        )}

        {/* WebView 全屏展示 */}
        {webViewUrl && (
          <View className="fixed inset-0 bg-white z-50">
            {/* 顶部关闭按钮 */}
            <View 
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"
              onClick={handleCloseWebView}
            >
              <X size={20} color="#64748b" />
            </View>
            {/* WebView 内容 */}
            <WebView src={webViewUrl} className="w-full h-full" />
          </View>
        )}

        {/* 地质罗盘弹窗 */}
        {showCompass && (
          <View className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <View className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
              {/* 关闭按钮 */}
              <View className="flex items-center justify-between p-4 border-b border-slate-100">
                <Text className="text-lg font-bold text-slate-800">地质罗盘 - 产状测量</Text>
                <View 
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                  onClick={() => setShowCompass(false)}
                >
                  <X size={18} color="#64748b" />
                </View>
              </View>
              {/* 罗盘组件 */}
              <View className="p-4">
                <GeologicalCompass />
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  )
}
