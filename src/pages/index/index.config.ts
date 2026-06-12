export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '庐山研学'
    })
  : { navigationBarTitleText: '庐山研学' }
