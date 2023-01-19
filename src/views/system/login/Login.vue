<template>
  <div
    class="login-page__container"
    @click="verify.visible = false"
    :style="backgourndStyle"
  >
    <img :src="logoUrl" class="qianxing-logo" />
    <a href="https://qxsjcloud.com/" target="_blank" class="data-platform">数据平台</a>
    <a
      href="https://satview.qxsjcloud.com/#/remoteSensing"
      target="_blank"
      class="satview"
    >
      应用系统
    </a>
    <el-card class="login-page__login-card">
      <h3 class="login-page__title">卫星运管系统</h3>
      <el-form :rules="rules" ref="ruleForm" :model="form">
        <el-form-item prop="mobile" v-if="mode === 'mobile'">
          <el-input size="mini" v-model.trim="form.mobile"></el-input>
          <span class="label">手机号</span>
          <svg class="icon username-icon" fill="currentColor" aria-hidden="true">
            <use xlink:href="#iconjinggao" />
          </svg>
        </el-form-item>

        <el-form-item path="smsCode" v-if="mode === 'mobile'">
          <el-input
            class="login-input"
            v-model="form.smsCode"
            placeholder="验证码"
          ></el-input>
          <el-button
            class="sms-button"
            @click="getVerificationCode"
            :disabled="isCodeSent"
          >
            <span v-if="isCodeSent">{{ count }}s后重试</span>
            <span v-else>获取验证码</span>
          </el-button>
        </el-form-item>

        <!-- 用户名 -->
        <el-form-item prop="username" v-if="mode !== 'mobile'">
          <el-input
            size="mini"
            v-model.trim="form.username"
            @keyup.enter.native="submitForm"
          ></el-input>
          <span class="label">用户名</span>
          <svg class="icon username-icon" fill="currentColor" aria-hidden="true">
            <use xlink:href="#iconjinggao" />
          </svg>
        </el-form-item>
        <!-- 密码 -->
        <el-form-item prop="password" v-if="mode !== 'mobile'">
          <el-input
            size="mini"
            show-password
            v-model.trim="form.password"
            @keyup.enter.native="submitForm"
          ></el-input>
          <span class="label">密码</span>
        </el-form-item>
        <!-- 提交、重置和验证码弹窗 -->
        <el-form-item class="login-page__button-container">
          <el-popover
            trigger="manual"
            placement="bottom-end"
            popper-class="el-popover-login"
            v-model="verify.visible"
          >
            <slide-verify
              :l="42"
              :r="10"
              :w="400"
              :h="155"
              :imgs="verify.imgs"
              slider-text="向右滑动"
              @success="onSuccess"
              @fail="onFail"
              @refresh="onRefresh"
              ref="verify"
            />
            <p>{{ verify.msg }}</p>
            <el-button
              slot="reference"
              type="primary"
              size="small"
              @click.stop="submitForm"
              round
            >
              登 录
            </el-button>
          </el-popover>
        </el-form-item>
      </el-form>
      <div class="login-page__apply-container" v-if="false">
        <div class="other-line">
          <div></div>
          <span>或者</span>
          <div></div>
        </div>
        <el-button class="login-page__message-button" @click="toPhoneLogin" round>
          用户名登陆
        </el-button>
        <el-button class="login-page__apply-button" @click="toRegister" round>
          立即注册
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import auth from 'utils/authUtil'
import { validateMobile } from 'utils/validate'

export default {
  computed: {
    backgourndStyle() {
      /* imageIndex取值范围1-4 */
      let imageIndex = Math.floor(Math.random() * 4 + 1)
      let image = require(`images/background/login-background${imageIndex}.png`)
      return {
        backgroundImage: 'url(' + image + ')',
        backgroundRepeat: 'no-repeat',
      }
    },
  },
  data() {
    const checkMobile = (_, value, callback) => {
      if (!value) {
        return callback(new Error('手机号不能为空'))
      }
      const pattern =
        /^((13[0-9])|(14[5,7,9])|(15([0-3]|[5-9]))|(16[5,6])|(17[0-8])|(18[0-9])|(19[1,5,8,9]))\\d{8}$/
      if (pattern.test(value)) {
        callback()
      } else {
        callback(new Error('手机号不符合要求'))
      }
    }

    const checkUsername = (_, value, callback) => {
      if (!value) {
        return callback(new Error('用户名不能为空'))
      }
      const pattern = /^[a-zA-Z0-9_-]{4,16}$/
      if (pattern.test(value)) {
        callback()
      } else {
        callback(new Error('4到16位 (字母, 数字, 下划线, 减号)'))
      }
    }
    const validatePassword = (_, value, callback) => {
      if (value === '') {
        return callback(new Error('请输入密码'))
      }
      if (value.length > 5 && value.length < 17) {
        callback()
      } else {
        callback(new Error('请输入正确的密码'))
      }
    }
    return {
      mode: 'mobile',
      isCodeSent: false,
      count: 60,
      timer: null,
      logoUrl: require('images/logo/qxsj-transparent-logo.png'),
      form: {
        username: '',
        password: '',
        smsCode: '',
        mobile: '',
      },
      rules: {
        mobile: [
          {
            required: true,
            validator: validateMobile,
            trigger: 'blur',
          },
        ],
        username: [
          {
            required: true,
            validator: checkUsername,
            trigger: 'blur',
          },
        ],
        password: [{ required: true, validator: validatePassword, trigger: 'blur' }],
      },
      verify: {
        visible: false,
        msg: '',
        imgs: [],
      },
    }
  },
  created() {
    this.initVerifyImgs()
  },
  mounted() {
    this.$refs.verify.reset()
  },
  methods: {
    getVerificationCode() {
      this.$refs.ruleForm.validate(async (valid) => {
        if (valid) {
          let { mobile } = this.form
          let promise = await UserModel.sendSmsCode(mobile)
          let result = promise.data
          if (result.status) {
            this.$toastUtil.showMessage('验证码发送成功!', 'success')
            if (!this.timer) {
              this.count = 60
              this.isCodeSent = true
              this.timer = setInterval(() => {
                if (this.count > 0 && this.count <= 60) {
                  this.count--
                } else {
                  this.isCodeSent = false
                  clearInterval(this.timer)
                  this.timer = null
                }
              }, 1000)
            }
          }
        }
      })
    },
    /**
     * 验证码验证成功
     */
    async onSuccess() {
      let { mobile, smsCode } = this.form
      let promise = await UserModel.doLoginByMobile(mobile, smsCode)
      let result = promise.data
      if (result.status) {
        auth.setToken(result.info.token)
        this.verify.msg = '人机验证成功,正在跳转到登录页...'
        await this.$router.push({ path: '/' })
      } else {
        this.$refs.verify.reset()
      }
    },
    /**
     * 验证码验证失败
     */
    onFail() {
      this.verify.msg = '人机验证失败，请重新验证！'
    },
    /**
     * 刷新验证码
     */
    onRefresh() {
      this.verify.msg = ''
    },
    /**
     * 提交表单
     */
    submitForm() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          if (this.form.smsCode.length === 6) {
            this.verify.visible = true
          } else {
            this.$toastUtil.showMessage('验证码不符合要求!', 'error')
          }
        }
      })
    },

    /**
     * 重置表单
     */
    resetForm() {
      this.form.username = this.form.password = ''
      this.$nextTick(() => {
        this.$refs.verify.reset()
      })
    },
    /**
     * 初始化slide-verify所用的背景图片
     */
    initVerifyImgs() {
      const picNum = 42
      for (let i = 1; i <= picNum; i++) {
        this.verify.imgs.push(require(`assets/images/verify/${i}.jpg`))
      }
    },
    toPhoneLogin() {
      this.$toastUtil.showMessage('敬请期待！', 'warning')
    },
    /**
     * 注册
     */
    toRegister() {
      this.$toastUtil.showMessage('暂不支持注册，如需账号请联系管理员!', 'warning')
      // this.$router.push({ path: '/register' })
    },
  },
}
</script>
<style lang="scss">
.el-popover-login {
  width: 399px !important;
  left: 16vw !important;
  .popper__arrow {
    left: 325px !important;
  }
}
</style>
<style lang="scss" scoped>
.login-page {
  /* 页面容器 */
  &__container {
    width: 100%;
    height: 100%;
    display: flex;
    padding-left: 16%;
    align-items: center;
    background-size: cover;
    .qianxing-logo {
      position: absolute;
      width: 48px;
      left: 23px;
      top: 15px;
    }
    .data-platform {
      position: absolute;
      color: #fff;
      font-size: 16px;
      right: 178px;
      top: 15px;
      text-shadow: #000 1px 0 2px;
    }
    .satview {
      position: absolute;
      color: #fff;
      font-size: 16px;
      right: 54px;
      top: 15px;
      text-shadow: #000 1px 0 2px;
    }
    /deep/.el-card__body {
      padding: 0;
    }
  }

  /* 登录框Card */
  &__login-card {
    padding: 36px 60px;
    width: 303px;
    height: 280px;
    /deep/.el-form-item {
      margin-top: 30px !important;
      .el-form-item__content {
        position: relative;
        .login-input {
          width: 178px;
        }
        .el-input {
          input {
            border: none;
            outline: none;
            border-bottom: 1px solid #ccc;
            border-radius: unset;
            padding-left: 4px;
            font-size: 14px;
          }
          input:focus {
            border-bottom: 1px solid #4e94e2;
          }
        }
        .username-icon {
          display: none;
          position: absolute;
          right: -10px;
          top: 12px;
          width: 16px;
          color: #e34850;
        }
        .label {
          position: absolute;
          color: #999;
          font-size: 12px;
          transition: 0.4 ease;
          top: -22px;
          left: 5px;
        }
      }
    }
    /deep/.is-error {
      .username-icon {
        display: block !important;
      }
    }
    .login-page {
      /* 标题 */
      &__title {
        margin-bottom: 52px;
        font: {
          size: 30px;
          weight: bold;
        }
      }

      /* 按钮放置容器 */
      &__button-container {
        margin-top: -4px !important;
        text-align: right;
        .el-button {
          width: 67px;
          background-color: #1473e6;
          &:hover {
            background-color: #409eff;
          }
        }
      }

      /* 注册 */
      &__apply-container {
        color: #6874ad;
        .other-line {
          width: 100%;
          display: flex;
          align-items: center;
          div {
            flex: 1;
            height: 1px;
            background-color: #eaeaea;
          }
          span {
            font-size: 12px;
            line-height: 12px;
            color: #656565;
            margin: 0 10px;
          }
        }
        .login-page__message-button {
          width: 100%;
          display: block;
          margin-top: 15px;
        }
        .login-page__apply-button {
          width: 100%;
          display: block;
          background-color: #000;
          color: #fff;
          &:hover {
            background-color: #222;
          }
          margin: {
            top: 15px;
            left: 0;
          }
        }
      }
    }
  }
}
</style>
