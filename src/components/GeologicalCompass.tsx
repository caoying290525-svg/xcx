import { View, Text } from '@tarojs/components'
import { useState, useEffect, useCallback } from 'react'
import Taro from '@tarojs/taro'
import { Compass, RotateCw, Info, Save, RefreshCw } from 'lucide-react-taro'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface MeasurementData {
  strike: number      // 走向（度）
  dipDirection: number // 倾向（度）
  dipAngle: number     // 倾角（度）
  timestamp: number
  location?: string
}

interface GeologicalCompassProps {
  onSave?: (data: MeasurementData) => void
  onClose?: () => void
}

export default function GeologicalCompass({ onSave, onClose }: GeologicalCompassProps) {
  const [heading, setHeading] = useState(0)           // 设备朝向
  const [pitch, setPitch] = useState(0)               // 设备俯仰角
  const [roll, setRoll] = useState(0)                 // 设备滚转角
  const [isMeasuring, setIsMeasuring] = useState(false)
  const [measurementStep, setMeasurementStep] = useState<'strike' | 'dip'>('strike')
  const [measurements, setMeasurements] = useState<MeasurementData[]>([])
  const [currentMeasurement, setCurrentMeasurement] = useState<Partial<MeasurementData>>({})
  const [showGuide, setShowGuide] = useState(true)
  const [isSupported, setIsSupported] = useState(true)
  const [sensorStatus, setSensorStatus] = useState<'pending' | 'granted' | 'denied'>('pending')

  // 检测设备支持并启动传感器
  useEffect(() => {
    const env = Taro.getEnv()
    
    if (env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT) {
      // 小程序环境
      setIsSupported(true)
      setSensorStatus('granted')
      
      // 立即启动传感器监听
      const startSensors = async () => {
        try {
          // 启动罗盘
          await Taro.startCompass({
            success: () => {
              Taro.onCompassChange((res) => {
                setHeading(res.direction)
              })
            },
            fail: (err) => {
              console.error('罗盘启动失败:', err)
            }
          })
          
          // 启动加速度计
          await Taro.startAccelerometer({
            success: () => {
              Taro.onAccelerometerChange((res) => {
                const { x, y, z } = res
                // 计算俯仰角和滚转角
                const pitchAngle = Math.atan2(x, Math.sqrt(y * y + z * z)) * (180 / Math.PI)
                const rollAngle = Math.atan2(y, Math.sqrt(x * x + z * z)) * (180 / Math.PI)
                setPitch(pitchAngle)
                setRoll(rollAngle)
              })
            },
            fail: (err) => {
              console.error('加速度计启动失败:', err)
            }
          })
        } catch (error) {
          console.error('传感器启动失败:', error)
        }
      }
      
      startSensors()
      
      return () => {
        Taro.stopCompass()
        Taro.stopAccelerometer()
      }
    } else if (env === Taro.ENV_TYPE.WEB) {
      // H5环境
      if (!window.DeviceOrientationEvent) {
        setIsSupported(false)
        setSensorStatus('denied')
        return
      }
      
      // iOS 13+ 需要请求权限
      const requestPermission = async () => {
        if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
          try {
            const permission = await (DeviceOrientationEvent as any).requestPermission()
            if (permission === 'granted') {
              setSensorStatus('granted')
              startWebSensors()
            } else {
              setSensorStatus('denied')
              setIsSupported(false)
            }
          } catch (error) {
            console.error('权限请求失败:', error)
            setSensorStatus('denied')
          }
        } else {
          // 非iOS或旧版iOS，直接启动
          setSensorStatus('granted')
          startWebSensors()
        }
      }
      
      const startWebSensors = () => {
        const handleOrientation = (event: DeviceOrientationEvent) => {
          // alpha: 设备绕Z轴旋转角度（0-360），即罗盘方向
          if (event.alpha !== null) {
            setHeading(event.alpha)
          }
          // beta: 设备绕X轴旋转角度（-180到180），前后倾斜
          if (event.beta !== null) {
            setPitch(event.beta)
          }
          // gamma: 设备绕Y轴旋转角度（-90到90），左右倾斜
          if (event.gamma !== null) {
            setRoll(event.gamma)
          }
        }
        
        window.addEventListener('deviceorientation', handleOrientation)
        
        return () => {
          window.removeEventListener('deviceorientation', handleOrientation)
        }
      }
      
      // 添加点击事件监听器来请求权限（iOS需要用户交互）
      const handleUserInteraction = () => {
        requestPermission()
        document.removeEventListener('click', handleUserInteraction)
        document.removeEventListener('touchstart', handleUserInteraction)
      }
      
      // 检查是否需要权限请求
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        // iOS 13+ 需要用户交互后请求权限
        document.addEventListener('click', handleUserInteraction)
        document.addEventListener('touchstart', handleUserInteraction)
      } else {
        // 非iOS，直接启动
        requestPermission()
      }
      
      return () => {
        document.removeEventListener('click', handleUserInteraction)
        document.removeEventListener('touchstart', handleUserInteraction)
      }
    }
  }, [])

  // 开始测量
  const startMeasuring = useCallback(() => {
    setIsMeasuring(true)
    setCurrentMeasurement({})
    setMeasurementStep('strike')
  }, [])

  // 停止测量
  const stopMeasuring = useCallback(() => {
    setIsMeasuring(false)
  }, [])

  // 记录走向
  const recordStrike = useCallback(() => {
    const strike = Math.round(heading)
    // 倾向 = 走向 + 90°（顺时针方向）
    const dipDirection = (strike + 90) % 360
    
    setCurrentMeasurement(prev => ({
      ...prev,
      strike,
      dipDirection,
      timestamp: Date.now()
    }))
    setMeasurementStep('dip')
  }, [heading])

  // 记录倾角
  const recordDipAngle = useCallback(() => {
    // 倾角 = 设备倾斜角度
    const dipAngle = Math.round(Math.abs(pitch))
    
    setCurrentMeasurement(prev => ({
      ...prev,
      dipAngle,
      timestamp: Date.now()
    }))
    setIsMeasuring(false)
  }, [pitch])

  // 保存测量结果
  const saveMeasurement = useCallback(() => {
    if (currentMeasurement.strike !== undefined && 
        currentMeasurement.dipDirection !== undefined && 
        currentMeasurement.dipAngle !== undefined) {
      const newMeasurement: MeasurementData = {
        strike: currentMeasurement.strike,
        dipDirection: currentMeasurement.dipDirection,
        dipAngle: currentMeasurement.dipAngle,
        timestamp: Date.now()
      }
      
      setMeasurements(prev => [...prev, newMeasurement])
      onSave?.(newMeasurement)
      setCurrentMeasurement({})
    }
  }, [currentMeasurement, onSave])

  // 清除测量
  const clearMeasurement = useCallback(() => {
    setCurrentMeasurement({})
    setMeasurementStep('strike')
  }, [])

  // 清除所有记录
  const clearAllMeasurements = useCallback(() => {
    setMeasurements([])
  }, [])

  // 格式化角度显示
  const formatAngle = (angle: number | undefined) => {
    if (angle === undefined) return '--°'
    return `${Math.round(angle)}°`
  }

  // 角度转方位描述
  const angleToDirection = (angle: number | undefined) => {
    if (angle === undefined) return '--'
    const directions = ['北', '北东', '东', '南东', '南', '南西', '西', '北西']
    const index = Math.round(angle / 45) % 8
    return directions[index]
  }

  // 产状表示法（走向/倾向∠倾角）
  const formatAttitude = (data: MeasurementData) => {
    return `${data.strike}°/${data.dipDirection}°∠${data.dipAngle}°`
  }

  // H5环境请求权限按钮
  const requestSensorPermission = useCallback(async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission()
        if (permission === 'granted') {
          setSensorStatus('granted')
          setIsSupported(true)
          // 重新启动传感器
          const handleOrientation = (event: DeviceOrientationEvent) => {
            if (event.alpha !== null) setHeading(event.alpha)
            if (event.beta !== null) setPitch(event.beta)
            if (event.gamma !== null) setRoll(event.gamma)
          }
          window.addEventListener('deviceorientation', handleOrientation)
        } else {
          setSensorStatus('denied')
        }
      } catch (error) {
        console.error('权限请求失败:', error)
      }
    }
  }, [])

  return (
    <View className="w-full">
      {/* 使用指南 */}
      {showGuide && (
        <Card className="mb-4 bg-blue-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-blue-700">
              <Info size={18} color="#1d4ed8" />
              <Text>地质罗盘使用指南</Text>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <View className="text-sm text-blue-800 space-y-2">
              <Text className="block font-semibold">📍 测量原理：</Text>
              <Text className="block pl-4">走向：岩层层面与水平面的交线方向</Text>
              <Text className="block pl-4">倾向：岩层倾斜方向，始终与走向垂直</Text>
              <Text className="block pl-4">倾角：岩层层面与水平面的夹角</Text>
              
              <Text className="block font-semibold mt-3">📐 测量步骤：</Text>
              <Text className="block pl-4">1. 将设备贴平岩层表面</Text>
              <Text className="block pl-4">2. 点击「记录走向」获取走向和倾向</Text>
              <Text className="block pl-4">3. 将设备垂直于岩层表面</Text>
              <Text className="block pl-4">4. 点击「记录倾角」获取倾角数据</Text>
              <Text className="block pl-4">5. 保存测量结果</Text>
              
              <Text className="block font-semibold mt-3">⚠️ 注意事项：</Text>
              <Text className="block pl-4">• 远离金属物体和电磁干扰</Text>
              <Text className="block pl-4">• 测量前校准设备罗盘</Text>
              <Text className="block pl-4">• 多次测量取平均值更准确</Text>
            </View>
            <View className="mt-3">
              <Button size="sm" variant="outline" onClick={() => setShowGuide(false)}>
                关闭指南
              </Button>
            </View>
          </CardContent>
        </Card>
      )}

      {/* 罗盘显示区域 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Compass size={20} color="#059669" />
            <Text>地质罗盘</Text>
          </CardTitle>
          {onClose && (
            <View className="absolute right-2 top-2">
              <Button size="sm" variant="ghost" onClick={onClose}>
                <Text>关闭</Text>
              </Button>
            </View>
          )}
        </CardHeader>
        <CardContent>
          {/* 设备不支持或权限被拒绝 */}
          {!isSupported || sensorStatus === 'denied' ? (
            <View className="text-center py-8">
              <Text className="block text-gray-500">⚠️ 无法访问设备传感器</Text>
              <Text className="block text-sm mt-2 text-gray-400">
                {sensorStatus === 'denied' 
                  ? '请在浏览器设置中允许访问传感器权限' 
                  : '当前设备不支持方向传感器'}
              </Text>
              {Taro.getEnv() === Taro.ENV_TYPE.WEB && sensorStatus === 'denied' && (
                <Button className="mt-4" onClick={requestSensorPermission}>
                  重新请求权限
                </Button>
              )}
            </View>
          ) : (
            <>
              {/* 水平指示器 */}
              <View className="flex items-center justify-center mb-4">
                <View className={`px-3 py-1 rounded-full ${Math.abs(roll) < 10 ? 'bg-green-100' : 'bg-orange-100'}`}>
                  <Text className={`text-xs ${Math.abs(roll) < 10 ? 'text-green-700' : 'text-orange-700'}`}>
                    {Math.abs(roll) < 10 ? '✓ 设备水平' : `⚠️ 设备倾斜 ${Math.abs(roll).toFixed(0)}°`}
                  </Text>
                </View>
              </View>

              {/* 罗盘可视化 */}
              <View className="relative">
                {/* 罗盘盘面 */}
                <View 
                  className="w-48 h-48 mx-auto rounded-full border-4 border-emerald-600 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative"
                  style={{
                    transform: `rotate(${-heading}deg)`,
                    transition: 'transform 0.1s ease-out'
                  }}
                >
                  {/* 方向标识 */}
                  <Text className="absolute top-2 text-sm font-bold text-red-600">N</Text>
                  <Text className="absolute bottom-2 text-sm font-bold text-gray-600">S</Text>
                  <Text className="absolute left-2 text-sm font-bold text-gray-600">W</Text>
                  <Text className="absolute right-2 text-sm font-bold text-gray-600">E</Text>
                  
                  {/* 刻度线 */}
                  <View className="absolute inset-4 border-2 border-gray-300 rounded-full" />
                  
                  {/* 指针 - 红色指向北 */}
                  <View className="w-1 h-16 bg-red-600 rounded-full absolute" 
                    style={{ transform: `rotate(${0}deg)`, transformOrigin: 'bottom center', bottom: '50%' }}
                  />
                  {/* 白色指向南 */}
                  <View className="w-1 h-16 bg-gray-400 rounded-full absolute"
                    style={{ transform: `rotate(${180}deg)`, transformOrigin: 'bottom center', bottom: '50%' }}
                  />
                </View>

                {/* 实时数据显示 */}
                <View className="mt-4 grid grid-cols-3 gap-2">
                  <View className="bg-slate-50 rounded-lg p-3 text-center">
                    <Text className="block text-xs text-gray-500">走向</Text>
                    <Text className="block text-lg font-bold text-emerald-600">{formatAngle(heading)}</Text>
                    <Text className="block text-xs text-gray-400">{angleToDirection(heading)}</Text>
                  </View>
                  <View className="bg-slate-50 rounded-lg p-3 text-center">
                    <Text className="block text-xs text-gray-500">倾向</Text>
                    <Text className="block text-lg font-bold text-blue-600">
                      {formatAngle(currentMeasurement.dipDirection ?? ((heading + 90) % 360))}
                    </Text>
                    <Text className="block text-xs text-gray-400">
                      {angleToDirection(currentMeasurement.dipDirection ?? ((heading + 90) % 360))}
                    </Text>
                  </View>
                  <View className="bg-slate-50 rounded-lg p-3 text-center">
                    <Text className="block text-xs text-gray-500">倾角</Text>
                    <Text className="block text-lg font-bold text-purple-600">{formatAngle(Math.abs(pitch))}</Text>
                    <Text className="block text-xs text-gray-400">
                      {Math.abs(pitch) > 45 ? '陡峭' : Math.abs(pitch) > 15 ? '中等' : '平缓'}
                    </Text>
                  </View>
                </View>

                {/* 当前测量状态 */}
                {isMeasuring && (
                  <View className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <Text className="block text-sm text-amber-800">
                      {measurementStep === 'strike' 
                        ? '📐 步骤1：将设备贴平岩层表面，点击"记录走向"' 
                        : '📐 步骤2：将设备垂直于岩层表面，点击"记录倾角"'}
                    </Text>
                  </View>
                )}

                {/* 操作按钮 */}
                <View className="mt-4 flex flex-wrap gap-2">
                  {!isMeasuring ? (
                    <Button className="flex-1" onClick={startMeasuring}>
                      <RotateCw size={16} color="#059669" className="mr-1" />
                      开始测量
                    </Button>
                  ) : (
                    <>
                      {measurementStep === 'strike' ? (
                        <Button className="flex-1" onClick={recordStrike}>
                          <Compass size={16} color="#059669" className="mr-1" />
                          记录走向
                        </Button>
                      ) : (
                        <Button className="flex-1" onClick={recordDipAngle}>
                          <Compass size={16} color="#059669" className="mr-1" />
                          记录倾角
                        </Button>
                      )}
                      <Button variant="outline" onClick={stopMeasuring}>
                        停止
                      </Button>
                    </>
                  )}
                </View>

                {/* 保存测量结果 */}
                {currentMeasurement.strike !== undefined && 
                 currentMeasurement.dipDirection !== undefined && 
                 currentMeasurement.dipAngle !== undefined && (
                  <View className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                    <View className="flex items-center justify-between">
                      <View>
                        <Text className="block text-sm font-semibold text-emerald-800">测量结果</Text>
                        <Text className="block text-lg font-bold text-emerald-600">
                          {formatAttitude(currentMeasurement as MeasurementData)}
                        </Text>
                      </View>
                      <View className="flex gap-2">
                        <Button size="sm" onClick={saveMeasurement}>
                          <Save size={14} color="#ffffff" className="mr-1" />
                          保存
                        </Button>
                        <Button size="sm" variant="outline" onClick={clearMeasurement}>
                          清除
                        </Button>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </>
          )}
        </CardContent>
      </Card>

      {/* 测量记录列表 */}
      {measurements.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">测量记录</CardTitle>
            <Button size="sm" variant="ghost" onClick={clearAllMeasurements}>
              <RefreshCw size={14} color="#059669" />
              清空
            </Button>
          </CardHeader>
          <CardContent>
            <View className="space-y-2">
              {measurements.map((m, index) => (
                <View key={m.timestamp} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <View>
                    <Text className="block text-sm font-medium">
                      测量 {index + 1}
                    </Text>
                    <Text className="block text-xs text-gray-500">
                      {new Date(m.timestamp).toLocaleTimeString()}
                    </Text>
                  </View>
                  <View className="text-right">
                    <Text className="block text-sm font-bold text-emerald-600">
                      {formatAttitude(m)}
                    </Text>
                    <Text className="block text-xs text-gray-400">
                      {angleToDirection(m.strike)}走向，{angleToDirection(m.dipDirection)}倾向
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            
            {/* 统计信息 */}
            {measurements.length >= 3 && (
              <View className="mt-4 p-3 bg-blue-50 rounded-lg">
                <Text className="block text-sm font-semibold text-blue-800 mb-2">统计分析</Text>
                <View className="grid grid-cols-3 gap-2 text-xs">
                  <View>
                    <Text className="block text-gray-500">平均走向</Text>
                    <Text className="block font-bold text-blue-600">
                      {Math.round(measurements.reduce((sum, m) => sum + m.strike, 0) / measurements.length)}°
                    </Text>
                  </View>
                  <View>
                    <Text className="block text-gray-500">平均倾向</Text>
                    <Text className="block font-bold text-blue-600">
                      {Math.round(measurements.reduce((sum, m) => sum + m.dipDirection, 0) / measurements.length)}°
                    </Text>
                  </View>
                  <View>
                    <Text className="block text-gray-500">平均倾角</Text>
                    <Text className="block font-bold text-blue-600">
                      {Math.round(measurements.reduce((sum, m) => sum + m.dipAngle, 0) / measurements.length)}°
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </CardContent>
        </Card>
      )}
    </View>
  )
}
