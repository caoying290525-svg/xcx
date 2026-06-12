export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '课程'
    })
  : { navigationBarTitleText: '课程' }
