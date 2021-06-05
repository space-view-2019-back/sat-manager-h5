<template>
  <div class="navbar__main-container">
    <!-- hamburger（显示隐藏左侧菜单）-->
    <Hamburger/>

    <!-- 公司Logo -->
    <el-image
      style="width: 90px; height: 72px"
      :src="logoUrl"
      fit="scale-down"></el-image>

    <!-- 面包屑 -->
    <Breadcrumb/>
    <!-- dragdown -->
    <div class="navbar__avatar-container">
      <el-dropdown trigger="click">
        <!-- avatar -->
        <div>
          <el-avatar class="navbar__avatar" shape="circle"
                     size="medium" v-text="nickname.substr(0,1)"/>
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
import Breadcrumb from './Breadcrumb'
import Hamburger from './Hamburger'
import { mapState } from 'vuex'
import UserModel from 'api/UserModel'
import auth from 'utils/authUtil'

export default {
  name: 'Navbar',
  components: {
    Breadcrumb,
    Hamburger
  },
  data () {
    return {
      logoUrl: require('../../../assets/images/logo/qxsj-logo.png')
    }
  },
  methods: {
    async logout () {
      // await UserModel.logout()
      auth.removeToken()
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
    height: 49px;
    overflow: hidden;
    position: relative;
    background: #fff;
    -webkit-box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    padding: 0 10px 0 16px;
  }

  &__avatar-container {
    position: absolute;
    right: 15px;
    top: 6px;
  }

  &__avatar {
    background-color: cornflowerblue !important;
    font-size: 17px !important;
    transform: rotate(0deg);
    transition: transform ease 1s;

    &:hover {
      transform: rotate(720deg);
    }
  }

  &__dragdown-icon {
    margin-left: 9px
  }
}
</style>
