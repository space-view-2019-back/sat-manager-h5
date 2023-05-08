<template>
  <div class="edit-instruction-container">
    <el-dialog title="编辑指令" :visible.sync="visible">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px">
        <el-form-item label="指令分组" prop="groupId">
          <el-select
            size="small"
            v-model="form.groupId"
            placeholder="请选择指令分组"
            filterable
          >
            <el-option
              v-for="item in groupList"
              :label="item.groupInfo"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="指令类型" prop="type">
          <el-select size="small" v-model="form.type" placeholder="请选择指令类型">
            <el-option label="直接指令" :value="1"></el-option>
            <el-option label="间接指令" :value="2"></el-option>
            <el-option label="程控指令块" :value="3"></el-option>
            <el-option label="程控数据块" :value="4"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="指令代号" prop="code">
          <el-input
            size="small"
            v-model="form.code"
            placeholder="请输入指令代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="星上代号">
          <el-input
            size="small"
            v-model="form.fileCode"
            placeholder="请输入星上代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="指令名称" prop="name">
          <el-input
            size="small"
            v-model="form.name"
            placeholder="请输入指令名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="指令内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="6"></el-input>
        </el-form-item>
        <el-form-item label="校对人" prop="verifyId">
          <el-select
            size="small"
            v-model="form.verifyId"
            placeholder="请选择校对人"
            filterable
          >
            <el-option
              v-for="item in userList"
              :label="item.nickname"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="审批人" prop="applyInfoMap">
          <el-select
            size="small"
            v-model="form.applyInfoMap"
            placeholder="请选择审批人"
            filterable
            multiple
          >
            <el-option
              v-for="item in userList"
              :label="item.nickname"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <div class="footer-left">
          <el-popconfirm title="是否确认删除？" @confirm="removeIns(form.id)">
            <el-button slot="reference" type="danger" size="small">删 除</el-button>
          </el-popconfirm>
          <el-popconfirm
            title="是否确认禁用？"
            @confirm="disableIns(form.id)"
            v-if="!form?.isDisable"
          >
            <el-button slot="reference" type="warning" size="small">禁 用</el-button>
          </el-popconfirm>
        </div>
        <el-button @click="visible = false" size="small">取 消</el-button>
        <el-button type="primary" size="small" @click="confirmEditIns" :loading="loading">
          确 定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'

export default {
  props: {
    userList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    const checkInsContent = (_, value, callback) => {
      if (!value) {
        return callback(new Error('指令内容不能为空'))
      }
      const pattern = /^[a-zA-Z0-9]{1,}$/
      if (value.length % 2 !== 0) {
        //长度为偶数
        callback(new Error('指令长度必须为偶数'))
      } else if (pattern.test(value)) {
        callback()
      } else {
        callback(new Error('指令内容必须是由字母或数字的一种或两种组成'))
      }
    }
    return {
      visible: false,
      loading: false,
      form: {
        id: '',
        groupId: '',
        type: '',
        code: '',
        fileCode: '',
        name: '',
        content: '',
        verifyId: '',
        applyInfoMap: [],
      },
      rules: {
        type: [{ required: true, message: '请选择添加方式', trigger: 'change' }],
        groupId: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
        type: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
        code: [{ required: true, message: '请输入星上代号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入指令名称', trigger: 'blur' }],
        content: [
          { required: true, validator: checkInsContent, trigger: ['blur', 'change'] },
        ],
        verifyId: [{ required: true, message: '请选择校对人', trigger: 'change' }],
        applyInfoMap: [{ required: true, message: '请选择审批人', trigger: 'change' }],
      },
    }
  },
  mounted() {
    this.$EventBus.$on('editInstruction', (row) => {
      this.form = cloneDeep(row)
      const applyInfoMap = (row.applyInfoList || []).map((user) => user.id)
      this.$set(this.form, 'applyInfoMap', applyInfoMap)
      this.visible = true
    })
  },
  methods: {
    /**
     * 确认编辑指令
     */
    confirmEditIns() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        const applyInfoList = this.form.applyInfoMap.map((id) => {
          const currentUser = this.userList.find((user) => user.id === id)
          return {
            id,
            user: currentUser.nickname,
          }
        })
        const promise = await InstructionGroupModel.saveOrUpdateIns({
          ...this.form,
          applyInfoList,
        })
        this.loading = false
        if (promise.data.status) {
          this.$message.success('修改成功')
          this.visible = false
          this.$EventBus.$emit('updateInsTable', null, 'keepGroupId')
          this.$EventBus.$emit('updateCheckOrApproveCount')
        }
      })
    },
    /**
     * 删除指令
     */
    async removeIns(id) {
      const promise = await InstructionGroupModel.removeIns(id)
      if (promise.data.status) {
        this.$message.success('删除成功')
        this.visible = false
        this.$EventBus.$emit('updateInsTable', null, 'keepGroupId')
      }
    },
    /**
     * 禁用指令
     */
    async disableIns(id) {
      const promise = await InstructionGroupModel.disableIns([id])
      if (promise.data.status) {
        this.$message.success('禁用成功')
        this.visible = false
        this.$EventBus.$emit('updateInsTable', null, 'keepGroupId')
      }
    },
  },
  computed: {
    ...mapState({
      groupList: (state) => state.instructionManagement.groupList,
    }),
  },
  watch: {},
  beforeDestroy() {
    this.$EventBus.$off('editInstruction')
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog {
  width: 632px;
  .el-dialog__body {
    padding: 10px 20px;
  }
  .el-radio {
    margin-right: 10px;
  }
  .el-select {
    width: 70%;
    .el-input {
      width: 100%;
    }
  }
  .el-input {
    width: 70%;
  }
  .el-textarea {
    width: 90%;
  }
  .dialog-footer {
    position: relative;
    .footer-left {
      position: absolute;
      left: 0;
      .el-button {
        margin-right: 10px;
      }
    }
  }
}
</style>
