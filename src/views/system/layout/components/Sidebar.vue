<template>
  <el-menu
    ref="elMenu"
    router
    class="sidebar__main-menu"
    :default-active="$route.path"
    :collapse="isCollapse"
    :background-color="isBlackTheme ? '#111' : '#FFFFFF'"
    text-color="#696969"
    active-text-color="#409EFF"
    :default-openeds="getDefaultOpenedIndexArr"
  >
    <SidebarItem :menus="menus" />
  </el-menu>
</template>

<script>
import { mapState } from 'vuex'
import SidebarItem from './SidebarItem'

export default {
  name: 'NavMenu',
  components: { SidebarItem },
  computed: {
    ...mapState({
      isCollapse: (state) => state.sidebar.isCollapse,
      menus: (state) => state.user.menuTrees,
    }),
    getDefaultOpenedIndexArr() {
      return this.menus
        ?.filter((menu) => {
          return menu.children && menu.children.length
        })
        .map((item) => item.id.toString())
    },
    /**
     * 是否改为黑色主体
     */
    isBlackTheme() {
      // 成像任务需要设置黑色主题色
      return this.$route.path === '/imagingTask'
    },
  },
  watch: {
    isCollapse(newVal, oldVal) {
      if (!this.isCollapse) {
        this.getDefaultOpenedIndexArr.forEach((index) => {
          this.$refs.elMenu.open(index)
        })
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.sidebar {
  /* 菜单栏 */
  &__main-menu {
    height: calc(100vh - 54px);
    overflow-y: scroll;
    border: none !important;

    /* 菜单栏（展开态） */
    &:not(.el-menu--collapse) {
      width: 210px;
    }

    /* 菜单栏（折叠态） */
    &.el-menu--collapse {
      width: 37px;

      .el-submenu__title i {
        display: none !important;
      }
    }
  }
}

/* 菜单栏 Icon */
.el-submenu__title {
  padding: 0 10px !important;
}

/* 菜单栏（折叠态）点击Icon弹出的Popup */
.el-menu--popup {
  //height: 100vh;
  overflow-y: scroll;
}
</style>
