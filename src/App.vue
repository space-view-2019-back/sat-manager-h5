<template>
  <el-container class="app__main-container">
    <!-- 侧边栏菜单 -->
    <el-aside width="64" v-show="path!=='/'">
      <NavMenu/>
    </el-aside>

    <!-- Container -->
    <el-container>
      <!-- Header -->
      <el-header class="app__header" v-show="path!=='/'">
        <PageHeader/>
      </el-header>

      <!-- 页面内容container -->
      <el-main class="app__main">
        <router-view/>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
  import NavMenu from './components/NavMenu'
  import PageHeader from './components/PageHeader'

  export default {
    components: {
      NavMenu,
      PageHeader
    },
    data () {
      return {
        path: '/'
      }
    },
    mounted () {
      /* 获取当前页面路由 */
      this.path = this.$route.path
      /* 判断是否支持localStorage */
      this.$fun.isSupportLocalStorage()
      /* 判断设备是否为移动端设备 */
      let isMobile = this.$fun.isMobile()
      if (isMobile) {
        this.$prompt.showNotification('提示', '系统尚未做移动端适配，页面布局可能错乱，浏览页面时隐藏菜单可获得更佳体验！'
          , 'error', '10000')
      }
    },
    watch: {
      /**
       * 检测路由变化 获取新页面path
       */
      $route (to, from) {
        this.path = to.path
      }
    }
  }
</script>

<style>
  html, body, .app__main-container {
    margin: 0;
    padding: 0;
    height: 100%;
    width: 100%;
  }

  .app__header {
    padding: 0 !important;
  }

  .app__main {
    padding: 10px 20px !important;
  }

  .el-menu-vertical-demo.el-menu--collapse {
    width: 0;
  }
</style>
