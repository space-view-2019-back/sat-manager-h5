<template>
  <div class="export-dialog__container">
    <el-dialog title="数据导出设置" :visible.sync="dialogVisible" width="40%">
      <div class="export-dialog__body">
        <el-form
          ref="formRef"
          label-position="left"
          :model="form"
          label-width="76px"
          :rules="rules"
        >
          <el-form-item label="导出格式" prop="format">
            <el-select v-model="form.format" size="small" placeholder="请选择导出格式">
              <el-option label="Excel表格" value="excel"></el-option>
              <el-option label="二进制文件" value="binary"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="导出配置" prop="config">
            <el-checkbox-group v-model="form.config">
              <el-checkbox label="序号" name="seq" disabled></el-checkbox>
              <el-checkbox label="所属星" name="satellite" disabled></el-checkbox>
              <el-checkbox label="入库时间" name="warehousingTime" disabled></el-checkbox>
              <el-checkbox label="星上时间" name="onboardTime"></el-checkbox>
              <el-checkbox label="帧长度" name="frameLength"></el-checkbox>
              <el-checkbox label="帧数据" name="frameData"></el-checkbox>
              <el-checkbox label="包描述" name="describe"></el-checkbox>
              <el-checkbox label="包数据" name="package"></el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmExport('formRef')">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      form: {
        format: 'excel',
        config: ['序号', '所属星', '入库时间'],
      },
      rules: {
        format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
        config: [{ required: true, message: '请选择活动性质', trigger: 'change' }],
      },
    }
  },
  mounted() {
    this.$EventBus.$on('openParamDataExportDialog', (searchCondition) => {
      this.openParamDataExportDialog(searchCondition)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openParamDataExportDialog')
  },
  methods: {
    openDialog() {
      this.dialogVisible = true
    },
    openParamDataExportDialog(searchCondition) {
      this.dialogVisible = true
      console.log(searchCondition)
    },
    /**
     * 导出数据
     */
    confirmExport(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          alert('submit!')
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.export-dialog__container {
  /deep/.el-dialog__title {
    font-size: 16px;
    font-weight: 600;
  }
  .export-dialog__body {
    /deep/ .el-form-item.is-required:not(.is-no-asterisk) > .el-form-item__label {
      // margin-right: 8px;
      position: relative;
      &:before {
        position: absolute;
        content: '';
      }
      &:after {
        position: absolute;
        content: '*';
        right: 10px;
        color: #f56c6c;
      }
    }
  }
}
</style>
