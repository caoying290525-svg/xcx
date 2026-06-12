import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Mountain, BookOpen, Sparkles, MessageCircle, Compass, Users, ChevronDown } from 'lucide-react-taro'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { useCallback } from 'react'

export default function Index() {
  const courses = [
    {
      id: 1,
      title: '横看"山"成岭，侧观"史"成峰',
      subtitle: '基于5C模型的庐山自然人文互馈研学课程设计',
      category: '研学课程',
      description: '探索庐山自然与人文的交融，感悟山水之美与历史之韵',
      cover: 'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/course-cover_dd24bb78.png?sign=1783834216-4709f2eebf-0-782a697d21fb6223e4de488fcfbb9a14b896c7ee9df07d2b0c640765f680828d'
    }
  ]

  const handleNavigateToDetail = useCallback(() => {
    Taro.navigateTo({ url: '/pages/course-detail/index?id=1' })
  }, [])

  const handleNavigateToTab = useCallback((tab: string) => {
    Taro.navigateTo({ url: `/pages/course-detail/index?id=1&tab=${tab}` })
  }, [])

  return (
    <ScrollView scrollY className="h-screen">
      {/* 引言页面 - 全屏 */}
      <View className="relative h-screen w-full">
        <Image 
          src="https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/proxy_121f38f9?sign=1783843657-dd78aca7b4-0-36795bcf95e9700f123d954819fc9521ae0e6d74ab5f8f80038d44c00916e837"
          mode="aspectFill"
          className="w-full h-full"
        />
        {/* 向下滑动提示 */}
        <View className="absolute bottom-8 left-0 right-0 flex flex-col items-center animate-bounce">
          <Text className="text-white text-sm mb-2">向下滑动</Text>
          <ChevronDown size={24} color="white" />
        </View>
      </View>

      {/* 原有首页内容 */}
      <View className="min-h-screen relative">
        {/* 背景图片 */}
        <Image 
          src="https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/background_1781250338592_d6ad7814.png?sign=1783842339-6bfe9f7cae-0-815a4de31dbb92059286a29d0cfef0e580850f5d47904c03f0b8245459379b6e"
          mode="aspectFill"
          className="fixed top-0 left-0 w-full h-full -z-10 opacity-30"
        />
        {/* 内容区域 */}
        <View className="relative z-10">
          {/* Hero Section - 使用图片作为背景 */}
          <View className="relative px-4 pt-12 pb-8 overflow-hidden">
            {/* 背景图片 */}
            <Image 
              src="https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/proxy_426d1e03?sign=1783843245-94dd6f195e-0-eee2a9d614cf8c72e2ba38c876cdddbdea8987ef11dbee083891773e094bdec7"
              mode="aspectFill"
              className="absolute top-0 left-0 w-full h-full"
              style={{ top: '-20px' }}
            />
            {/* 半透明遮罩 */}
            <View className="absolute top-0 left-0 w-full h-full bg-emerald-900 bg-opacity-40" />
            {/* 内容 */}
            <View className="relative z-10">
              <View className="flex items-center gap-2 mb-4">
                <Mountain size={24} color="#10b981" />
                <Text className="block text-xl font-bold text-white">庐山研学</Text>
              </View>
              <Text className="block text-2xl font-bold text-white mb-2">横看「山」成岭</Text>
              <Text className="block text-2xl font-bold text-white mb-4">侧观「史」成峰</Text>
              <Text className="block text-base text-white text-opacity-90 mb-6">
                基于5C模型的庐山自然人文互馈研学{'\n'}探索山水之间的文化与历史
              </Text>
              <View className="flex gap-3">
                <Button
                  className="bg-white text-emerald-700 hover:bg-emerald-50"
                  onClick={handleNavigateToDetail}
                >
                  <View className="flex items-center gap-2">
                    <BookOpen size={18} color="#059669" />
                    <Text>开始研学</Text>
                  </View>
                </Button>
              </View>
            </View>
          </View>

          {/* Teaching Loop Section */}
          <View className="px-4 py-6">
            <Text className="block text-lg font-semibold text-slate-800 mb-4">教学闭环</Text>
            <View className="grid grid-cols-2 gap-3">
              <Card className="bg-white cursor-pointer" onClick={() => handleNavigateToTab('preview')}>
                <CardContent className="p-4">
                  <BookOpen size={24} color="#059669" className="mb-2" />
                  <Text className="block text-sm font-medium text-slate-800">研学准备</Text>
                  <Text className="block text-xs text-slate-500 mt-1">物品、组织、知识准备</Text>
                </CardContent>
              </Card>
              <Card className="bg-white cursor-pointer" onClick={() => handleNavigateToTab('explore')}>
                <CardContent className="p-4">
                  <Compass size={24} color="#1d4ed8" className="mb-2" />
                  <Text className="block text-sm font-medium text-slate-800">实地探究</Text>
                  <Text className="block text-xs text-slate-500 mt-1">3天三大单元探索</Text>
                </CardContent>
              </Card>
              <Card className="bg-white cursor-pointer" onClick={() => Taro.navigateTo({ url: '/pages/webview/index?url=' + encodeURIComponent('https://code.coze.cn/web-sdk/7650404255077072915') })}>
                <CardContent className="p-4">
                  <Sparkles size={24} color="#7c3aed" className="mb-2" />
                  <Text className="block text-sm font-medium text-slate-800">AI研学导师</Text>
                  <Text className="block text-xs text-slate-500 mt-1">智能问答与学习指导</Text>
                </CardContent>
              </Card>
              <Card className="bg-white cursor-pointer" onClick={() => handleNavigateToTab('feedback')}>
                <CardContent className="p-4">
                  <MessageCircle size={24} color="#64748b" className="mb-2" />
                  <Text className="block text-sm font-medium text-slate-800">评价反馈</Text>
                  <Text className="block text-xs text-slate-500 mt-1">自评、互评、师评</Text>
                </CardContent>
              </Card>
            </View>
          </View>

          {/* 5C Competencies */}
          <View className="px-4 py-4">
            <Text className="block text-lg font-semibold text-slate-800 mb-4">5C素养模型</Text>
            <View className="flex gap-2 overflow-x-auto pb-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 whitespace-nowrap">
                文化理解与传承
              </Badge>
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 whitespace-nowrap">
                审辩思维
              </Badge>
              <Badge variant="secondary" className="bg-purple-50 text-purple-700 whitespace-nowrap">
                创新
              </Badge>
              <Badge variant="secondary" className="bg-orange-50 text-orange-700 whitespace-nowrap">
                沟通
              </Badge>
              <Badge variant="secondary" className="bg-pink-50 text-pink-700 whitespace-nowrap">
                合作
              </Badge>
            </View>
          </View>

          {/* Recommended Courses */}
          <View className="px-4 py-4">
            <Text className="block text-lg font-semibold text-slate-800 mb-4">推荐课程</Text>
            <Carousel>
              <CarouselContent>
                {courses.map((course) => (
                  <CarouselItem key={course.id} className="basis-[85%]">
                    <Card className="bg-white overflow-hidden" onClick={handleNavigateToDetail}>
                      <View className="aspect-video w-full overflow-hidden bg-gradient-to-br from-emerald-100 to-blue-100">
                        <Image
                          src={course.cover}
                          mode="aspectFill"
                          className="w-full h-full"
                        />
                      </View>
                      <CardContent className="p-4">
                        <View className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">
                            {course.category}
                          </Badge>
                        </View>
                        <Text className="block text-base font-semibold text-slate-800 mb-1">{course.title}</Text>
                        <Text className="block text-xs text-slate-500 mb-2">{course.subtitle}</Text>
                        <Text className="block text-sm text-slate-600 line-clamp-2">{course.description}</Text>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </View>

          {/* Course Units Preview */}
          <View className="px-4 py-4">
            <Text className="block text-lg font-semibold text-slate-800 mb-4">课程单元</Text>
            <View className="space-y-3">
              <Card className="bg-white">
                <CardContent className="p-4">
                  <View className="flex items-start gap-3">
                    <View className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Mountain size={20} color="#059669" />
                    </View>
                    <View className="flex-1">
                      <Text className="block text-sm font-medium text-slate-800">第一单元：量山脊骨相，探石语纷争</Text>
                      <Text className="block text-xs text-slate-500 mt-1">岩层密码、成因之谜、证据链辩论</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-4">
                  <View className="flex items-start gap-3">
                    <View className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Compass size={20} color="#1d4ed8" />
                    </View>
                    <View className="flex-1">
                      <Text className="block text-sm font-medium text-slate-800">第二单元：刻岩心节理，探水脉改道</Text>
                      <Text className="block text-xs text-slate-500 mt-1">节理侦探、崩塌模拟、袭夺推演</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-4">
                  <View className="flex items-start gap-3">
                    <View className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Users size={20} color="#7c3aed" />
                    </View>
                    <View className="flex-1">
                      <Text className="block text-sm font-medium text-slate-800">第三单元：鉴东西双谷，探人心归处</Text>
                      <Text className="block text-xs text-slate-500 mt-1">牯岭双城、文化碰撞、居民恋地情结</Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            </View>
          </View>

          {/* Quick Stats */}
          <View className="px-4 py-6 mb-16">
            <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
              <CardContent className="p-4">
                <View className="flex justify-around">
                  <View className="text-center">
                    <Text className="block text-2xl font-bold text-emerald-700">3</Text>
                    <Text className="block text-xs text-slate-500">研学天数</Text>
                  </View>
                  <View className="text-center">
                    <Text className="block text-2xl font-bold text-blue-700">3</Text>
                    <Text className="block text-xs text-slate-500">课程单元</Text>
                  </View>
                  <View className="text-center">
                    <Text className="block text-2xl font-bold text-purple-700">5</Text>
                    <Text className="block text-xs text-slate-500">核心素养</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}
