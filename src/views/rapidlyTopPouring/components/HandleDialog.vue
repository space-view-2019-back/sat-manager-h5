<template>
  <div>
    <el-dialog
      width="40%"
      title="处理"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form
        ref="form"
        :model="form"
        label-width="100px"
        v-if="dialogVisible"
        :rules="rules"
      >
        <el-form-item label="状态更变" prop="status">
          <el-select v-model="form.status" clearable placeholder="请选择" size="small">
            <el-option
              v-for="item in handleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 10 }"
            placeholder="请输入内容"
            v-model="form.description"
            style="width: 80%"
          >
          </el-input>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import rapidlyTopPouring from 'api/sat-instruction/rapidlyTopPouring'

export default {
  data() {
    return {
      dialogVisible: false,
      form: {
        status: '',
        description: '',
        dataId: '',
      },
      handleOptions: [
        { value: '4', label: '上注失败' },
        { value: '5', label: '上注成功' },
        { value: '6', label: '取消' },
      ],
      rules: {
        status: [{ required: true, message: '请选择状态', trigger: 'blur' }],
        description: [{ required: true, message: '请输入处理描述', trigger: 'blur' }],
      },
    }
  },
  methods: {
    submit() {
      this.$refs['form'].validate(async (valid) => {
        if (valid) {
          const res = await rapidlyTopPouring.highSpeedHandle({
            ...this.form,
          })
          if (res.data.status) {
            this.$message.success('处理成功')
            this.$emit('submitSuccess')
            this.handleClose()
          }
        }
      })
    },
    handleClose() {
      this.$refs.form.resetFields()
      this.dialogVisible = false
    },
  },
  created() {
    this.$EventBus.$on('openHandleDialog', (data) => {
      this.form.dataId = data.id
      this.dialogVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openHandleDialog')
  },
}
</script>

<style lang="scss" scoped>
.trackControl-upload {
  margin-left: 10px;

  :deep(.el-upload-dragger) {
    width: calc(100% - 10px);
  }

  :deep(.el-upload-list) {
    display: none;
  }
}
</style>

<style lang="scss">
.trackControl-upload {
  .el-upload {
    width: 100% !important;
  }
}
</style>
