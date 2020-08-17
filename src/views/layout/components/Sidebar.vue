<template>
  <el-menu class="sidebar__main-menu" router unique-opened :default-active="$route.path"
           :collapse="isCollapse" background-color="#304156" text-color="#BFCBD9" active-text-color="#409EFF">
    <SidebarItem :menus="menus"/>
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
        isCollapse: state => state.sidebar.isCollapse,
        menus: state => state.permission.menus
      })
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss">
  .sidebar {
    /* 菜单栏 */
    &__main-menu {
      height: 100vh;

      /* 菜单栏（展开态） */
      &:not(.el-menu--collapse) {
        width: 220px;
      }

      /* 菜单栏（折叠态） */
      &.el-menu--collapse {
        width: 37px;
      }
    }
  }

  /* 菜单栏 Icon */
  .el-submenu__title {
    padding: 0 10px !important;
  }

  /* 菜单栏（折叠态）点击Icon弹出的Popup */
  .el-menu--popup {
    height: 100vh;
    overflow-y: scroll;
  }
</style>
