<template>
  <el-container
    class="app__main-container"
    :class="{
      'app__main-container-black': isBlackTheme,
    }"
  >
    <!-- Header -->
    <el-header class="app__header" v-if="isShowHeaderAndAside">
      <Navbar />
    </el-header>

    <!-- Container -->
    <el-container>
      <!-- 侧边栏菜单 -->
      <el-aside width="64" class="app__aside" v-if="isShowHeaderAndAside">
        <Sidebar />
      </el-aside>

      <!-- 页面内容container -->
      <el-main
        class="app__main"
        :style="{ '--show-header': isShowHeaderAndAside ? 1 : 0 }"
      >
        <router-view ref="contentContainer" />
      </el-main>
    </el-container>

    <!-- 用户消息推送 -->
    <MessagePusher />

    <!-- 公告 -->
    <Notice />

    <!-- 意见反馈 -->
    <transition name="to-tip">
      <to-tip v-if="!isCollapse" />
    </transition>
  </el-container>
</template>

<script>
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import MessagePusher from './components/MessagePusher'
import Notice from './components/notice.vue'
import ToTip from 'components/ToTip'
import { mapState } from 'vuex'

export default {
  name: 'layout',
  components: {
    Navbar,
    Sidebar,
    MessagePusher,
    Notice,
    ToTip,
  },
  data() {
    return {
      path: '/',
      menu: null,
    }
  },
  mounted() {
    this.initAppMainContentContainerHeight()
  },
  methods: {
    async initAppMainContentContainerHeight() {
      const headerHeight = 54
      const appMainPadding = 5
      this.$refs.contentContainer.$el.style.height =
        document.body.clientHeight - headerHeight - appMainPadding + 'px'
    },
  },
  watch: {
    /**
     * 监听路由变化
     */
    $route(to, from) {
      this.$nextTick(() => {
        this.initAppMainContentContainerHeight()
      })
    },
  },

  computed: {
    ...mapState({
      isCollapse: (state) => state.sidebar.isCollapse,
      isShowHeaderAndAside: (state) => state.commonState.isShowHeaderAndAside,
    }),
    /**
     * 是否改为黑色主体
     */
    isBlackTheme() {
      // 成像任务需要设置黑色主题色
      return this.$route.path === '/imagingTask'
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss">
html,
body,
.app__main-container {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  background: rgb(242, 242, 242);
}
.app__main-container-black {
  background: #111;
}

.app {
  /* 侧边菜单 */
  &__aside {
    overflow: scroll !important;
    /* 隐藏侧边菜单滚动条 */
    &::-webkit-scrollbar {
      display: none;
    }

    /* 侧边菜单折叠后直接隐藏 */
    .el-menu-vertical-demo.el-menu--collapse {
      width: 0;
    }
  }

  /* 头部 */
  &__header {
    height: 54px !important;
    padding: 0 !important;
  }

  /* 主体 */
  &__main {
    &-container {
      display: flex;
      flex-direction: column;
    }
    /* 隐藏主体区的滚动条 防止影响页面样式 */
    &::-webkit-scrollbar {
      display: none;
    }

    overflow: hidden !important;
    margin-left: 5px;
    padding: 0 !important;
    height: calc(100vh - var(--show-header) * 54px);
  }
  &__main-no-header {
    height: 100vh;
  }
}

.to-tip-enter-active,
.to-tip-leave-active {
  transition: opacity 0.9s;
}

.to-tip-enter,
.to-tip-leave-active {
  opacity: 0;
}
</style>
