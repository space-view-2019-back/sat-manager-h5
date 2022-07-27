<template>
  <div>
    <div class="user-left-title">
      <el-avatar style="width: 104px;height: 104px"
                 src="https://img02.mockplus.cn/preview/2021-07-26/434d7fd3-b750-4863-b947-e16a360d9a19/images/%E7%94%A8%E6%88%B7%E4%B8%AD%E5%BF%83/u53.png"></el-avatar>
      <div class="user-name">
        <div>
          <span class="user-title">{{ form.username }}</span>
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconedit"></use>
          </svg>
        </div>
        <p>{{ form.nickname || '无'}}</p>
      </div>
    </div>
    <div class="user-left-list">
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconuser"></use>
        </svg>
        用户名: {{ form.username || '无'}}
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#icontipsdepartmentup"></use>
        </svg>
        部门: {{ form.department || '无'}}
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconmobile"></use>
        </svg>
        手机: {{ form.mobile || '无'}}
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#icontels"></use>
        </svg>
        座机: {{ form.telephone || '无'}}
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
    </div>
    <div class="user-left-pwd-reset">
      <el-form ref="perform" style="width: 90%" :rules="rules" :model="pwdForm" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="pwdForm.oldPassword" type="password"></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="pwdForm.newPassword" type="password"></el-input>
        </el-form-item>
        <el-form-item label="确认新密码" prop="newPwd">
          <el-input v-model="pwdForm.newPwd" type="password"></el-input>
        </el-form-item>
        <el-form-item class="pwd-btn-item">
          <el-button @click="resetPwdFrom">重置</el-button>
          <el-button type="primary" @click="onSubmit">提交</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import userProfileModel from 'api/sat-basic/SubscribeModel'

export default {
  name: 'leftComponent',
  props: ['userForm'],
  data () {
    const validatePass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== this.pwdForm.newPassword) {
        callback(new Error('两次输入密码不一致!'))
      } else {
        callback()
      }
    }
    return {
      form: this.userForm,
      pwdForm: {},
      rules: {
        oldPassword: [
          {
            required: true,
            message: '请输入旧密码',
            trigger: 'blur'
          }
        ],
        newPassword: [
          {
            required: true,
            message: '请填写新密码',
            trigger: 'blur'
          },
          {
            min: 6,
            max: 20,
            message: '密码需长度在 6 到 20 个字符之间',
            trigger: 'blur'
          }
        ],
        newPwd: [
          {
            validator: validatePass,
            trigger: 'blur'
          }
        ]
      }
    }
  },
  created () {
  },
  watch: {
    userForm (newData) {
      this.form = newData
    }
  },
  methods: {
    onSubmit () {
      // 修改密码
      this.$refs.perform.validate((valid) => {
        if (valid) {
          userProfileModel.resetPassword(this.pwdForm).then(res => {
            if (res.status) {
              this.$message.success('成功')
              this.$refs.perform.resetFields()
            }
          })
        } else {
          return false
        }
      })
    },
    resetPwdFrom () {
      this.$refs.perform.resetFields()
    }
  }
}
</script>

<style lang="scss">
.user-left-pwd-reset {
  margin: 20px 0;

  .el-input__inner {
    line-height: 36px;
    height: 36px;
    padding: 0 5px;
  }
  .pwd-btn-item {
    .el-form-item__content {
      .el-button {
        padding: 10px 20px;
        margin-left: 20px;
      }
    }
  }
}
</style>
