<template>
  <div id="app">
    <router-view></router-view>
  </div>
</template>

<script>
import documentTitleMinix from '@/mixins/documentTitleMinix'
import unregisterServiceWorker from './unregisterServiceWorker.js'

export default {
  name: 'app',
  mixins: [documentTitleMinix],
  mounted () {
    /* 判断是否支持localStorage */
    this.$fun.isSupportLocalStorage()
    /* 判断设备是否为移动端设备 */
    let isMobile = this.$fun.isMobile()
    if (isMobile) {
      this.$toastUtil.showNotification('提示', '系统尚未做移动端适配，页面布局可能错乱，浏览页面时隐藏菜单可获得更佳体验！'
        , 'error', '10000')
    }
    /* 移除ServiceWorker */
    unregisterServiceWorker.unregister()
  }
}
</script>
