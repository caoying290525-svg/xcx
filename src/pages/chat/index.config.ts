export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'AI研学导师',
      navigationBarBackgroundColor: '#059669',
      navigationBarTextStyle: 'white',
    })
  : {
      navigationBarTitleText: 'AI研学导师',
      navigationBarBackgroundColor: '#059669',
      navigationBarTextStyle: 'white',
    }
