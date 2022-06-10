<template>
  <div class="login-page__container"
       @click="verify.visible=false">
    <el-card class="login-page__login-card">
      <h3 class="login-page__title">卫星运管系统</h3>
      <el-form label-width="80px">
        <el-form-item label="用户名">
          <el-input placeholder="请输入用户名"
                    prefix-icon="el-icon-s-custom"
                    v-model.trim="form.username"
                    @keyup.enter.native="submitForm">
          </el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input placeholder="请输入密码"
                    prefix-icon="el-icon-s-goods"
                    show-password
                    v-model.trim="form.password"
                    @keyup.enter.native="submitForm">
          </el-input>
        </el-form-item>
        <!-- 提交、重置和验证码弹窗 -->
        <el-form-item class="login-page__button-container">
          <el-popover width="400"
                      trigger="manual"
                      placement="bottom"
                      v-model="verify.visible">
            <slide-verify :l="42"
                          :r="10"
                          :w="400"
                          :h="155"
                          :imgs="verify.imgs"
                          slider-text="向右滑动"
                          @success="onSuccess"
                          @fail="onFail"
                          @refresh="onRefresh"
                          ref="verify"/>
            <p>{{ verify.msg }}</p>
            <el-button slot="reference"
                       type="primary"
                       @click.stop="submitForm">登录
            </el-button>
          </el-popover>
          <el-button @click="resetForm()">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="login-page__apply-container">
        <span>没有账号？</span>
        <el-button type="text" class="login-page__apply-button" @click="toRegister">立即注册</el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
import UserModel from 'api/sat-user/UserModel'
import auth from 'utils/authUtil'

export default {
  data () {
    return {
      form: {
        username: '',
        password: ''
      },
      verify: {
        visible: false,
        msg: '',
        imgs: []
      }
    }
  },
  created () {
    this.initVerifyImgs()
  },
  mounted () {
    this.$refs.verify.reset()
  },
  methods: {
    /**
     * 验证码验证成功
     */
    async onSuccess () {
      /* 测试 */
      const token = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJ3YW5nc2VuIiwic2NvcGUiOlsiYWxsIl0sImlkIjoxNTE0MTI2NDM4NzEwODQ1NDQxLCJleHAiOjE2NTQxNTA5NzcsImF1dGhvcml0aWVzIjpbIjEiXSwianRpIjoiYmJjNDM1MDAtN2I2NC00NjI4LWE2MzYtN2Q1MTk4YjcxZGFiIiwiY2xpZW50X2lkIjoic2F0LW1hbmFnZXIifQ.W-uyBiAQ7Enme6XwNW8Shox_PwmLSF4JY8WBOD4fTfLg-5RjR-rA6-1yreK62JxYehm8E2F5MSUJQJGbvBEL9MZBVWWyRKOR0n9pbBSwflWlLO2N-gfCSP_jTOutIf-7jrRAkwu5UOt5QW3OOQsuZrN4OXhEAPBZ76xt-nAkwKamVkx_apSi4sdyRIRcZ2DphM0sxOfQZ2NcmFbNEqpsRWIpPKd1xWslKBFUlJ2N9b9o5Y5LQXQ75CQiVEoOKdyqL4q37px1iJlxlnZIj_yJ5yh_9S0MdW6u4DwsZvAEnL1Ln4d1pebO8n2BdYdiD2gTpqu5asC5_28hqkndKzPq1g'
      auth.setToken(token)
      auth.setRefreshTokenKey(token)
      this.$router.push({ path: '/' })
      // let {
      //   username,
      //   password
      // } = this.form
      // let promise = await UserModel.doLogin(username, password)
      // let result = promise.data
      // if (result.status) {
      //   auth.setToken(result.info.token)
      //   auth.setRefreshTokenKey(result.info.refreshToken)
      //   this.verify.msg = '人机验证成功,正在跳转到登录页...'
      //   await this.$router.push({ path: '/' })
      // } else {
      //   this.$refs.verify.reset()
      // }
    },
    /**
     * 验证码验证失败
     */
    onFail () {
      this.verify.msg = '人机验证失败，请重新验证！'
      // this.$refs.verify.reset() // 不需要，失败了会自动重置slider-verify
    },
    /**
     * 刷新验证码
     */
    onRefresh () {
      this.verify.msg = ''
    },
    /**
     * 提交表单
     */
    submitForm () {
      /* 校验用户名密码 */
      if (!this.form.username || !this.form.password) {
        this.$toastUtil.showMessage('用户名或密码不能为空!', 'error')
        this.verify.visible = false
        return
      }
      /* 弹出slide-verify人机校验 */
      this.verify.visible = true
    },
    /**
     * 重置表单
     */
    resetForm () {
      this.form.username = this.form.password = ''
      this.$nextTick(() => {
        this.$refs.verify.reset()
      })
    },
    /**
     * 初始化slide-verify所用的背景图片
     */
    initVerifyImgs () {
      const picNum = 42
      for (let i = 1; i <= picNum; i++) {
        this.verify.imgs.push(require(`assets/images/verify/${i}.jpg`))
      }
    },
    /**
     * 注册
     */
    toRegister(){
      this.$router.push({ path: '/register' })
    }
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  /* 页面容器 */
  &__container {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* 登录框Card */
  &__login-card {
    margin-top: 26vh;
    padding-top: 40px;
    width: 500px;
    height: 300px;
    padding-right: 30px;

    .login-page {
      /* 标题 */
      &__title {
        text-align: center;
        margin: {
          left: 22px;
          top: -20px;
          bottom: 20px;
        }
        font: {
          size: 22px;
          weight: bold;
        }
      }

      /* 按钮放置容器 */
      &__button-container {
        /* 按钮放置实际容器 */
        /* 重置按钮 */
        text-align: center;
        padding-top: 8px;
        .el-button {
          &:nth-child(2) {
            margin: 0 48px 0 20px ;
          }
        }
      }

      /* 注册 */
      &__apply-container {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-left: 30px;
        color: #6874ad;
      }
    }
  }
}
</style>
