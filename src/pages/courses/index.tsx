import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Search, BookOpen, Mountain } from 'lucide-react-taro'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useCallback, useState } from 'react'

export default function Courses() {
  const [activeTab, setActiveTab] = useState('all')

  const courses = [
    {
      id: 1,
      title: '横看"山"成岭，侧观"史"成峰',
      subtitle: '基于5C模型的庐山自然人文互馈研学课程设计',
      category: '研学课程',
      description: '探索庐山自然与人文的交融，感悟山水之美与历史之韵',
      cover: 'https://coze-coding-project.tos.coze.site/coze_storage_7650338486934929408/course-cover-2_19eba514455_bcd4535f.png?sign=1783834349-d0a74281a2-0-9b5b66614a411b68f6ccd9f2e05491515bfdb68e1e2c9ae8517e95dd96652903',
      progress: 0,
      duration: '3天',
      units: 3
    }
  ]

  const categories = [
    { value: 'all', label: '全部' },
    { value: 'research', label: '研学课程' }
  ]

  const handleNavigateToDetail = useCallback((id: number) => {
    Taro.navigateTo({ url: `/pages/course-detail/index?id=${id}` })
  }, [])

  const filteredCourses = activeTab === 'all'
    ? courses
    : courses.filter(c => c.category.includes('研学'))

  return (
    <View className="min-h-screen bg-green-50 pb-16">
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-emerald-200">
        <Text className="block text-xl font-bold text-slate-800 mb-4">研学课程</Text>
        {/* Search */}
        <View className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2">
          <Search size={18} color="#64748b" />
          <Input
            className="flex-1 bg-transparent border-none text-sm"
            placeholder="搜索课程..."
          />
        </View>
      </View>

      {/* Category Tabs */}
      <View className="bg-white px-4 py-3 border-b border-emerald-200">
        <View className="flex gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <Badge
              key={cat.value}
              variant={activeTab === cat.value ? 'default' : 'secondary'}
              className={activeTab === cat.value
                ? 'bg-emerald-600 text-white px-3 py-2 whitespace-nowrap'
                : 'bg-slate-100 text-slate-600 px-3 py-2 whitespace-nowrap'
              }
              onClick={() => setActiveTab(cat.value)}
            >
              {cat.label}
            </Badge>
          ))}
        </View>
      </View>

      {/* Course Grid */}
      <View className="px-4 py-4">
        {filteredCourses.length === 0 ? (
          <View className="flex flex-col items-center justify-center py-12">
            <Mountain size={48} color="#94a3b8" />
            <Text className="block text-slate-500 mt-4">暂无课程</Text>
          </View>
        ) : (
          <View className="space-y-4">
            {filteredCourses.map((course) => (
              <Card
                key={course.id}
                className="bg-white overflow-hidden"
                onClick={() => handleNavigateToDetail(course.id)}
              >
                <View className="aspect-video w-full overflow-hidden bg-gradient-to-br from-emerald-100 to-blue-100">
                  <Image
                    src={course.cover}
                    mode="aspectFill"
                    className="w-full h-full"
                  />
                </View>
                <CardContent className="p-4">
                  <View className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 text-xs">
                      {course.category}
                    </Badge>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 text-xs">
                      {course.duration}
                    </Badge>
                  </View>
                  <Text className="block text-base font-semibold text-slate-800 mb-1">
                    {course.title}
                  </Text>
                  <Text className="block text-xs text-slate-500 mb-2">
                    {course.subtitle}
                  </Text>
                  <Text className="block text-sm text-slate-600 line-clamp-2 mb-3">
                    {course.description}
                  </Text>
                  
                  {/* Course Info */}
                  <View className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <View className="flex items-center gap-1">
                      <BookOpen size={14} color="#64748b" />
                      <Text className="text-xs text-slate-500">{course.units}个单元</Text>
                    </View>
                    {course.progress > 0 && (
                      <View className="flex items-center gap-2">
                        <View className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <View 
                            className="h-full bg-emerald-500 rounded-full" 
                            style={{ width: `${course.progress}%` }}
                          />
                        </View>
                        <Text className="text-xs text-slate-500">{course.progress}%</Text>
                      </View>
                    )}
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}
