import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { User, BookOpen, Clock, Heart, ChevronRight, Mountain } from 'lucide-react-taro'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useCallback } from 'react'

export default function Profile() {
  const stats = {
    completedCourses: 0,
    learningTime: 0,
    favorites: 0
  }

  const recentCourses: Array<{ title: string; progress: number }> = []

  const handleNavigateToCourses = useCallback(() => {
    Taro.switchTab({ url: '/pages/courses/index' })
  }, [])

  return (
    <View className="min-h-screen bg-green-50 pb-16">
      {/* User Header */}
      <View className="bg-gradient-to-br from-emerald-600 to-emerald-700 px-4 pt-8 pb-6">
        <View className="flex items-center gap-4">
          <View className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center">
            <User size={32} color="#ffffff" />
          </View>
          <View>
            <Text className="block text-lg font-semibold text-white">研学探索者</Text>
            <Text className="block text-sm text-emerald-100">开启庐山研学之旅</Text>
          </View>
        </View>
      </View>

      {/* Stats Cards */}
      <View className="px-4 -mt-4">
        <Card className="bg-white shadow-lg">
          <CardContent className="p-4">
            <View className="flex justify-around">
              <View className="text-center">
                <BookOpen size={24} color="#059669" className="mx-auto mb-1" />
                <Text className="block text-xl font-bold text-slate-800">{stats.completedCourses}</Text>
                <Text className="block text-xs text-slate-500">已完成研学</Text>
              </View>
              <View className="text-center">
                <Clock size={24} color="#1d4ed8" className="mx-auto mb-1" />
                <Text className="block text-xl font-bold text-slate-800">{stats.learningTime}</Text>
                <Text className="block text-xs text-slate-500">研学时长(天)</Text>
              </View>
              <View className="text-center">
                <Heart size={24} color="#ef4444" className="mx-auto mb-1" />
                <Text className="block text-xl font-bold text-slate-800">{stats.favorites}</Text>
                <Text className="block text-xs text-slate-500">收藏课程</Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* 5C Competencies */}
      <View className="px-4 py-6">
        <Text className="block text-lg font-semibold text-slate-800 mb-4">5C素养发展</Text>
        <Card className="bg-white">
          <CardContent className="p-4">
            <View className="grid grid-cols-2 gap-3">
              <View className="p-3 bg-emerald-50 rounded-lg">
                <Text className="text-sm font-medium text-emerald-700">文化理解与传承</Text>
                <View className="flex items-center gap-1 mt-2">
                  <View className="flex-1 h-2 bg-emerald-200 rounded-full overflow-hidden">
                    <View className="h-full bg-emerald-500 rounded-full" style={{ width: '0%' }} />
                  </View>
                  <Text className="text-xs text-emerald-600">0%</Text>
                </View>
              </View>
              
              <View className="p-3 bg-blue-50 rounded-lg">
                <Text className="text-sm font-medium text-blue-700">审辩思维</Text>
                <View className="flex items-center gap-1 mt-2">
                  <View className="flex-1 h-2 bg-blue-200 rounded-full overflow-hidden">
                    <View className="h-full bg-blue-500 rounded-full" style={{ width: '0%' }} />
                  </View>
                  <Text className="text-xs text-blue-600">0%</Text>
                </View>
              </View>
              
              <View className="p-3 bg-purple-50 rounded-lg">
                <Text className="text-sm font-medium text-purple-700">创新</Text>
                <View className="flex items-center gap-1 mt-2">
                  <View className="flex-1 h-2 bg-purple-200 rounded-full overflow-hidden">
                    <View className="h-full bg-purple-500 rounded-full" style={{ width: '0%' }} />
                  </View>
                  <Text className="text-xs text-purple-600">0%</Text>
                </View>
              </View>
              
              <View className="p-3 bg-orange-50 rounded-lg">
                <Text className="text-sm font-medium text-orange-700">沟通</Text>
                <View className="flex items-center gap-1 mt-2">
                  <View className="flex-1 h-2 bg-orange-200 rounded-full overflow-hidden">
                    <View className="h-full bg-orange-500 rounded-full" style={{ width: '0%' }} />
                  </View>
                  <Text className="text-xs text-orange-600">0%</Text>
                </View>
              </View>
              
              <View className="p-3 bg-pink-50 rounded-lg col-span-2">
                <Text className="text-sm font-medium text-pink-700">合作</Text>
                <View className="flex items-center gap-1 mt-2">
                  <View className="flex-1 h-2 bg-pink-200 rounded-full overflow-hidden">
                    <View className="h-full bg-pink-500 rounded-full" style={{ width: '0%' }} />
                  </View>
                  <Text className="text-xs text-pink-600">0%</Text>
                </View>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* Learning Progress */}
      <View className="px-4 py-2">
        <Text className="block text-lg font-semibold text-slate-800 mb-4">研学进度</Text>
        <Card className="bg-white">
          <CardContent className="p-4">
            {recentCourses.length === 0 ? (
              <View className="text-center py-8">
                <Mountain size={48} color="#94a3b8" className="mx-auto mb-3" />
                <Text className="block text-slate-500 mb-2">还没有研学记录</Text>
                <Text className="block text-xs text-slate-400 mb-4">
                  横看「山」成岭，侧观「史」成峰{'\n'}开启庐山研学之旅
                </Text>
                <Button
                  className="bg-emerald-600 text-white"
                  onClick={handleNavigateToCourses}
                >
                  开始研学
                </Button>
              </View>
            ) : (
              <View className="space-y-4">
                {recentCourses.map((course, index) => (
                  <View key={index} className="flex items-center gap-3">
                    <View className="flex-1">
                      <Text className="block text-sm font-medium text-slate-800">{course.title}</Text>
                      <View className="flex items-center gap-2 mt-1">
                        <View className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <View
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${course.progress}%` }}
                          />
                        </View>
                        <Text className="text-xs text-slate-500">{course.progress}%</Text>
                      </View>
                    </View>
                    <ChevronRight size={20} color="#94a3b8" />
                  </View>
                ))}
              </View>
            )}
          </CardContent>
        </Card>
      </View>

      {/* About */}
      <View className="px-4 py-6">
        <Card className="bg-gradient-to-r from-emerald-50 to-blue-50">
          <CardContent className="p-4 text-center">
            <Text className="block text-base font-semibold text-slate-800 mb-1">横看「山」成岭</Text>
            <Text className="block text-base font-semibold text-slate-800 mb-2">侧观「史」成峰</Text>
            <Text className="block text-xs text-slate-500">
              基于5C模型的庐山自然人文互馈研学课程设计
            </Text>
          </CardContent>
        </Card>
      </View>
    </View>
  )
}
