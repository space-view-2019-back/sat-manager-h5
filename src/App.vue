<template>
  <div id="app">
    <router-view></router-view>
  </div>
</template>

<script>
export default {
  name: 'app',
  mounted () {
    /* 判断是否支持localStorage */
    this.$fun.isSupportLocalStorage()
    /* 判断设备是否为移动端设备 */
    let isMobile = this.$fun.isMobile()
    if (isMobile) {
      this.$toastUtil.showNotification('提示', '系统尚未做移动端适配，页面布局可能错乱，浏览页面时隐藏菜单可获得更佳体验！'
        , 'error', '10000')
    }
  }
}
</script>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100vw;
  height: 100vh;
  font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
  Microsoft YaHei, Arial, sans-serif !important;
}

* {
  /* 隐藏FireFox滚动条 */
  scrollbar-width: none !important;
}

/* 所有元素默认隐藏滚动条 */
*::-webkit-scrollbar {
  display: none;
}

/* 显示ux-grid的滚动条 */
.elx-table *::-webkit-scrollbar {
  display: unset !important;
}

/* 默认显示所有el-table的滚动条 */
.el-table__body-wrapper::-webkit-scrollbar {
  display: block !important;
}

.icon {
  width: 1.4em;
  height: 1.4em;
  vertical-align: -0.15em;
  margin-right: 1.0em;
  fill: currentColor;
  overflow: hidden;
}
</style>
