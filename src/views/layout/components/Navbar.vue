<template>
  <div class="navbar__main-container">
    <!-- hamburger -->
    <Hamburger/>
    <!-- 面包屑 -->
    <Breadcrumb/>
    <!-- dragdown -->
    <div class="navbar__avatar-container">
      <el-dropdown trigger="click">
        <!-- avatar -->
        <div>
          <el-avatar class="navbar__avatar" shape="square" v-text="nickname"/>
          <i class="el-icon-caret-bottom navbar__dragdown-icon"/>
        </div>

        <el-dropdown-menu class="user-dropdown" slot="dropdown">
          <router-link class="inlineBlock" to="/">
            <el-dropdown-item>Home</el-dropdown-item>
          </router-link>
          <el-dropdown-item divided>
            <span @click="logout" style="display:block;">LogOut</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
  import Hamburger from './Hamburger'
  import Breadcrumb from './Breadcrumb'
  import { mapState } from 'vuex'
  import UserModel from 'api/UserModel'
  import { removeToken } from 'utils/auth'

  export default {
    name: 'Navbar',
    components: {
      Hamburger,
      Breadcrumb
    },
    data () {
      return {}
    },
    methods: {
      async logout () {
        await UserModel.logout()
        removeToken()
        setTimeout(() => {
          location.reload() // 为了重新实例化vue-router对象 避免bug
        }, 500)
      }
    },
    computed: {
      ...mapState({
        nickname: state => state.user.nickname
      })
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss">
  .navbar {
    &__main-container {
      height: 50px;
      overflow: hidden;
      position: relative;
      background: #fff;
      -webkit-box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
      box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
      display: flex;
      flex-wrap: nowrap;
      /*justify-content: space-between;*/
      align-items: center;
      padding: 0 10px 0 16px;
    }

    &__avatar-container {
      position: absolute;
      right: 15px;
      top: 5px;
    }

    &__avatar {
      background-color: #3e7eff !important;
      font-size: 12px !important;
      border-radius: 20% !important;
    }

    &__dragdown-icon {
      margin-left: 9px
    }
  }
</style>
