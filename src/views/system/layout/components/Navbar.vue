<template>
  <div
    class="main-container"
    :class="{
      'main-container-black': isBlackTheme,
    }"
  >
    <!-- hamburger（显示隐藏左侧菜单）-->
    <Hamburger />

    <!-- 公司Logo -->
    <el-image
      v-if="!isBlackTheme"
      style="width: 90px; height: 72px"
      :src="logoUrl"
      fit="scale-down"
    />
    <el-image
      style="width: 70px; margin: 4px 10px"
      :src="logoUrlWhite"
      fit="scale-down"
    />

    <!-- TCP控制 -->
    <div
      class="tcp-control"
      @click="showTCPControlDialog"
      v-if="auth('TcpControl', getRouterByName('导航栏'))"
    >
      TCP控制
    </div>

    <!-- dragdown -->
    <div class="avatar-container">
      <el-dropdown trigger="click">
        <!-- avatar -->
        <div>
          <el-avatar
            class="avatar"
            shape="circle"
            size="medium"
            v-text="nickname.substr(0, 1)"
          />
          <i class="el-icon-caret-bottom dragdown-icon" />
        </div>

        <el-dropdown-menu class="user-dropdown" slot="dropdown">
          <router-link class="inlineBlock" to="/userProfile">
            <el-dropdown-item>用户中心</el-dropdown-item>
          </router-link>
          <el-dropdown-item divided>
            <span @click="logout" style="display: block">退出账号</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>

    <TCPControlDialog ref="TCPControlDialog" />
  </div>
</template>

<script>
import Hamburger from './Hamburger'
import { mapState } from 'vuex'
import TCPControlDialog from 'components/TCPControlDialog.vue'
import auth from 'utils/authUtil'
import { getRouterByName } from '@/utils/routerUtil'
import authMixin from '@/mixins/authMixin'
import UserModel from '@/api/sat-basic/UserModel'

export default {
  name: 'Navbar',
  mixins: [authMixin],
  components: {
    Hamburger,
    TCPControlDialog,
  },
  data() {
    return {
      logoUrl: require('images/logo/qxsj-logo.png'),
      logoUrlWhite: require('images/logo/qxsj-transparent-logo.png'),
      getRouterByName,
    }
  },
  created() {
    this.getLogoUrl()
  },
  mounted() {
    this.$EventBus.$on('changeLogoUrl', this.getLogoUrl)
  },
  beforeDestroy() {
    this.$EventBus.$off('changeLogoUrl')
  },
  methods: {
    async getLogoUrl() {
      const promise = await UserModel.getLogoInfo()
      if (promise.data.status) {
        this.logoUrl = promise.data.info.menuLogo
      }
    },
    async logout() {
      await UserModel.logout()
      auth.removeToken()
      setTimeout(() => {
        location.reload() // 为了重新实例化vue-router对象 避免bug
      }, 500)
    },
    showTCPControlDialog() {
      this.$refs.TCPControlDialog.showDialog()
    },
  },
  computed: {
    ...mapState({
      nickname: (state) => state.user.nickname,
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

<style rel="stylesheet/scss" lang="scss" scoped>
.main-container {
  height: 49px;
  overflow: hidden;
  position: relative;
  background: #fff;
  -webkit-box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  padding: 0 10px 0 16px;
  .tcp-control {
    position: absolute;
    right: 130px;
    top: 0;
    display: flex;
    align-items: center;
    height: 100%;
    cursor: pointer;
    color: #409eff;
    user-select: none;
  }

  .avatar-container {
    position: absolute;
    right: 15px;
    top: 6px;
    display: flex;
    align-items: center;

    .avatar {
      background-color: cornflowerblue !important;
      font-size: 17px !important;
      transform: rotate(0deg);
      transition: transform ease 1s;

      &:hover {
        transform: rotate(720deg);
      }
    }

    .dragdown-icon {
      margin-left: 9px;
    }
  }
}
.main-container-black {
  background: #111;
  :deep(.hamburger-container) {
    .hamburger__svg {
      fill: #696969 !important;
    }
  }
}
</style>
