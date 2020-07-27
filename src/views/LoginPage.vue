<template>
  <div class="login-page__login-container" @click="verify.visible=false">
    <el-card class="login-page__login-card">
      <el-form label-width="80px">
        <el-form-item label="用户名">
          <el-input placeholder="请输入用户名" prefix-icon="el-icon-s-custom" v-model.trim="form.username">
          </el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input placeholder="请输入密码" prefix-icon="el-icon-s-goods" v-model.trim="form.password">
          </el-input>
        </el-form-item>
        <!-- 提交、重置和验证码弹窗 -->
        <el-form-item class="login-page__operation-button">
          <el-popover width="400" trigger="manual" placement="bottom" v-model="verify.visible">
            <slide-verify :l="42" :r="10" :w="400" :h="155" :imgs="verify.imgs" slider-text="向右滑动"
                          @success="onSuccess" @fail="onFail" @refresh="onRefresh"/>
            <p>{{verify.msg}}</p>
            <el-button slot="reference" type="primary" @click.stop="submitForm()">提交</el-button>
          </el-popover>
          <el-button @click="resetForm()">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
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
    methods: {
      /**
       * 验证码验证成功
       */
      onSuccess () {
        // this.verify.msg = '验证成功，正在校验用户名密码...'
        /* 向后端发送请求校验用户名密码 */
      },
      /**
       * 验证码验证失败
       */
      onFail () {
        this.verify.msg = '人机验证失败，请重新验证！'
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
          this.$prompt.showMessage('用户名或密码不能为空!', 'error')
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
      },
      /**
       * 初始化slide-verify所用的背景图片
       */
      initVerifyImgs () {
        const picNum = 42
        for (let i = 1; i <= picNum; i++) {
          this.verify.imgs.push(require(`../assets/images/verify/${i}.jpg`))
        }
      }
    }
  }
</script>

<style>
  /* container */
  .login-page__login-container {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  /* card */
  .login-page__login-card {
    padding-top: 40px;
    width: 460px;
    height: 260px;
    padding-right: 30px;
  }

  /* 操作按钮（提交、重置） */
  .login-page__operation-button > .el-form-item__content {
    margin-left: 0 !important;
    display: flex;
    justify-content: center;
  }

  /* 重置按钮 */
  .login-page__operation-button .el-button:nth-child(2) {
    margin-left: 26px;
  }
</style>
