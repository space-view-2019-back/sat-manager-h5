<template>
  <el-menu router default-active="2" class="nav-menu__main-menu el-menu-vertical-demo"
           :collapse="isMenuCollapse" @open="handleOpen" @close="handleClose"
           background-color="#545c64" text-color="#fff" active-text-color="#ffd04b">
    <el-submenu v-for="(menu,index) in menuList" :key="menu.menuId" :index="index.toString()">
      <template slot="title">
        <i class="el-icon-view"/>
        <span v-text="menu.name"/>
      </template>
      <div v-if="menu.children.length">
        <el-menu-item v-for="(child) in menu.children" :key="child.menuId"
                      :index="child.url" v-text="child.name">
        </el-menu-item>
      </div>
    </el-submenu>
  </el-menu>
</template>

<script>
  import { mapState } from 'vuex'

  export default {
    name: 'NavMenu',
    data () {
      return {
        menuList: []
      }
    },
    created () {
      this.getRoleMenus()
    },
    methods: {
      handleOpen (key, keyPath) {
        // console.log(key, keyPath)
      },
      handleClose (key, keyPath) {
        // console.log(key, keyPath)
      },
      /**
       * 获取用户菜单
       */
      getRoleMenus () {
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/menu/getRolesMenus`, {
            roleId: 1
          })
          .then(response => {
            this.menuList = response.data
          })
          .catch(error => {
            console.log(error)
          })
      }
    },
    computed: {
      ...mapState(['isMenuCollapse'])
    }
  }
</script>

<style>
  /* 菜单栏 */
  .nav-menu__main-menu {
    height: 100vh;
  }

  /* 菜单栏（展开态） */
  .el-menu-vertical-demo:not(.el-menu--collapse) {
    width: 220px;
  }

  /* 菜单栏（折叠态） */
  .el-menu-vertical-demo.el-menu--collapse {
    width: 42px;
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
