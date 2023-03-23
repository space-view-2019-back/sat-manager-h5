<template>
  <div class="register-page__container">
    <el-card class="register-page__register-card">
      <h3 class="register-page__title">注册申请</h3>
      <el-form
        :rules="rules"
        label-width="80px"
        label-position="left"
        :model="registerForm"
        ref="registerRef"
        size="small"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            placeholder="请输入用户名（4~6位）"
            v-model.trim="registerForm.username"
          ></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            placeholder="6位及以上, 数字、字母和特殊字符任两种组合"
            show-password
            v-model.trim="registerForm.password"
          ></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="checkPassword">
          <el-input
            placeholder="确认密码"
            show-password
            v-model.trim="registerForm.checkPassword"
          ></el-input>
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input
            placeholder="请输入昵称(只能为中文)"
            v-model.trim="registerForm.nickname"
          ></el-input>
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="registerForm.gender" placeholder="请选择性别">
            <el-option
              v-for="role in genderOptions"
              :key="role.id"
              :label="role.genderLabel"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="来源" prop="source">
          <el-select
            v-model="registerForm.source"
            filterable
            allow-create
            default-first-optio
            placeholder="请选择用户来源"
          >
            <el-option
              v-for="role in sourceOptions"
              :key="role.value"
              :label="role.label"
              :value="role.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input
            type="text"
            v-model.trim="registerForm.mobile"
            placeholder="请输入11位手机号"
          />
        </el-form-item>
        <el-form-item label="座机号" prop="telephone">
          <el-input type="text" v-model="registerForm.telephone" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input type="text" v-model="registerForm.email" />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-input type="text" v-model="registerForm.department" />
        </el-form-item>
        <el-form-item label="职位" prop="position">
          <el-input
            type="text"
            v-model="registerForm.position"
            placeholder="请输入职位"
          />
        </el-form-item>
        <!-- 提交、重置和验证码弹窗 -->
        <el-form-item class="register-page__button-container">
          <el-button type="primary" @click="submitForm()">注册</el-button>
        </el-form-item>
      </el-form>
      <div class="register-page__apply-container">
        <el-button type="text" class="register-page__apply-button" @click="toLogin">
          返回登录
        </el-button>
      </div>
    </el-card>
    <!-- 注册成功对话框 -->
    <el-dialog
      class="register-page__container__result"
      :visible.sync="resisterResultVisible"
      :close-on-click-modal="false"
      :show-close="false"
      width="55%"
    >
      <i class="el-icon-success"></i>
      <span class="sbumit-status">提交成功</span>
      <span class="sbumit-tip">
        用户注册请求提交成功，已将注册请求提交给管理员进行审批！审批通过后，将通过钉钉消息对您进行通知！
      </span>
      <el-button @click="toLogin">返回登录</el-button>
    </el-dialog>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import RoleModel from 'api/sat-basic/RoleModel'
import { checkNickname, validateEmail, validateTelephone } from '@/utils/validate'

export default {
  data() {
    const checkUsername = async (_, value, callback) => {
      if (!value) {
        return callback(new Error('用户名不能为空'));
      }
      const pattern =  /^[a-zA-Z0-9_-]{4,16}$/
      if (pattern.test(value)) {
        const { status, info } = await this.usernameExistOrNot(value)
        if (status && info) {
          callback(new Error('用户名已存在'))
        } else {
          callback()
        }
      } else {
        callback(new Error('4到16位 (字母, 数字, 下划线, 减号)'))
      }
    }
    const validateMobile = async (_, value, callback) => {
      if (!value) {
        return callback(new Error('手机号不能为空'))
      }
      const pattern = /^[1][3,4,5,7,8][0-9]{9}$/
      if (pattern.test(value)) {
        const { status, info } = await this.mobileExistOrNot(value)
        if (status && info) {
          callback(new Error('手机号已存在'))
           this.getUserDepartmentInfo(value)
        } else {
          callback()
        }
      } else {
        callback(new Error('请输入正确的手机号'))
      }
    }
    const validatePass = (_, value, callback) => {
      if (value === '') {
        return callback(new Error('请输入密码'))
      }
      const pattern = /^(?![\d]+$)(?![a-zA-Z]+$)(?![^\da-zA-Z]+$).{6,}$/
      if (pattern.test(value)) {
        if (this.registerForm.checkPassword !== '') {
          this.$refs.registerRef.validateField('checkPassword')
        }
        callback()
      } else {
        callback(new Error('必须为数字、字母、特殊字符任意两种组合，且至少6位'))
      }
    }
    const validatePass2 = (_, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== this.registerForm.password) {
        callback(new Error('两次输入密码不一致!'))
      } else {
        callback()
      }
    }
    return {
      //来源可选
      sourceOptions: [],
      //注册结果对话框
      resisterResultVisible: false,
      registerForm: {
        username: '',
        password: '',
        checkPassword: '',
        nickname: '',
        gender: 1,
        source: '',
        mobile: '',
        telephone: '',
        email: '',
        department: '',
        position: '',
        roles: [],
      },
      rules: {
        username: [{ required: true, validator: checkUsername, trigger: 'blur' }],
        password: [{ required: true, validator: validatePass, trigger: 'blur' }],
        checkPassword: [{ required: true, validator: validatePass2, trigger: 'blur' }],
        nickname: [{ required: true, validator: checkNickname, trigger: 'blur' }],
        gender: [{ required: true, trigger: 'change', message: '性别不能为空' }],
        source: [{ required: true, trigger: 'change', message: '来源不能为空' }],
        mobile: [{ required: true, validator: validateMobile, trigger: 'blur' }],
        telephone: [{ validator: validateTelephone, trigger: 'blur' }],
        email: [{ required: true, validator: validateEmail, trigger: 'blur' }],
        department: [{ required: true, trigger: 'blur', message: '部门不能为空' }],
        position: [{ required: true, trigger: 'blur', message: '职位不能为空' }],
        roles: [{ required: true, trigger: 'blur', message: '角色不能为空' }],
      },
      //性别可选
      genderOptions: [
        {
          id: 1,
          genderLabel: '男',
        },
        {
          id: 2,
          genderLabel: '女',
        },
      ],
    }
  },
  mounted() {
    this.getUserSourceList()
  },
  methods: {
    /* 获取用户来源列表 */
    async getUserSourceList() {
      let {
        data: { info },
      } = await RoleModel.getUserSourceList()
      this.sourceOptions = info?.filter((item) => {
        return item.value
      })
    },
    /**
     * 用户名是否存在
     */
    async usernameExistOrNot(username) {
      const {
        data: { status, info },
      } = await UserModel.checkUser(username)
      return { status, info }
    },
    /**
     * 用户名是否存在
     */
    async mobileExistOrNot(mobile) {
      const {
        data: { status, info },
      } = await UserModel.checkMobile(mobile)
      return { status, info }
    },
    /**
     * 根据手机号获取部门和职位信息
     */
    async getUserDepartmentInfo(mobile) {
      const res = await UserModel.getUserDepartmentInfo({ mobile })
      if (res.data.status) {
        this.registerForm.department = res.data.info?.department
        this.registerForm.position = res.data.info?.position
      }
    },
    /* 提交申请 */
    submitForm() {
      this.$refs.registerRef.validate(async (valid) => {
        if (valid) {
          const promise = await UserModel.registerUser(this.registerForm)
          if (promise.data.status) {
            this.resisterResultVisible = true
          }
        } else {
          return false
        }
      })
    },
    /* 切换到登录 */
    toLogin() {
      this.resisterResultVisible = false
      this.$router.push({ path: '/login' })
    },
  },
}
</script>

<style lang="scss" scoped>
.register-page {
  /* 页面容器 */
  &__container {
    width: 100%;
    height: 100%;
    min-height: 800px;
    display: flex;
    justify-content: center;
    align-items: center;
    &__result {
      ::v-deep .el-dialog__body {
        height: 240px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 60px;
        .el-icon-success {
          color: #55d187;
          font-size: 70px;
        }
        .sbumit-status {
          font-size: 24px;
        }
        .sbumit-tip {
          margin: 0 50px;
          font-size: 14px;
          color: #7f7f7f;
        }
      }
    }
  }

  /* 注册框Card */
  &__register-card {
    padding: 20px 40px;
    width: 650px;
    height: 750px;

    .register-page {
      /* 标题 */
      &__title {
        text-align: center;
        margin-bottom: 20px;
        font: {
          size: 22px;
          weight: bold;
        }
      }

      /* 按钮放置容器 */
      &__button-container {
        margin-top: 20px;
        text-align: center;
        ::v-deep .el-form-item__content {
          margin-left: 0 !important;
        }
        ::v-deep .el-button {
          font-size: 14px;
          height: 38px;
          width: 100%;
        }
      }

      /* 注册 */
      &__apply-container {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6874ad;
      }
    }
  }
}
</style>
