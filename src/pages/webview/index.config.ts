export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '网页浏览',
      navigationStyle: 'custom'
    })
  : {
      navigationBarTitleText: '网页浏览',
      navigationStyle: 'custom'
    }
