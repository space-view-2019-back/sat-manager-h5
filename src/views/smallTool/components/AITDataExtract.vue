<template>
  <el-dialog
    title="AIT地面遥测数据提取"
    :visible.sync="dialogVisible"
    width="40%"
    :close-on-click-modal="false"
  >
    <div class="dialog-content">
      <el-form :model="form" ref="ruleForm" label-width="120px" class="demo-ruleForm">
        <el-form-item label="文件上传" prop="name">
          <el-upload
            class="upload"
            drag
            :on-change="fileChange"
            action="/"
            v-if="!form.file.name"
          >
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          </el-upload>

          <div class="show-file" v-else>
            <div class="el-upload__text">{{ form.file.name }}</div>
            <div class="reset" @click="resetFile">重新上传</div>
          </div>
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="clone">取 消</el-button>
      <el-button type="primary" @click="submit" :loading="submitLoading">提 取</el-button>
    </span>
  </el-dialog>
</template>

<script>
import SmallToolApi from 'api/sat-telemetry/SmallTool.js'
import exportUtil from 'utils/exportUtil'

export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialogVisible: false,
      submitLoading: false,
      form: {
        file: {},
        interval: 0,
        pushByWebsocket: false,
        healthCheck: false,
        insertTime: '',
      },
    }
  },
  watch: {
    dialogVisible() {
      this.$emit('update:visible', this.dialogVisible)
    },
    visible() {
      this.dialogVisible = this.visible
    },
  },
  methods: {
    fileChange(e) {
      this.form.file = e.raw
    },
    resetFile() {
      this.form.file = {}
    },
    reset() {
      this.form = {
        file: {},
      }
    },
    clone() {
      this.reset()
      this.dialogVisible = false
    },
    async submit() {
      if (!this.form.file.name) {
        return this.$message.warning('请先上传文件')
      }
      this.submitLoading = true
      try {
        const from = new FormData()
        from.append('file', this.form.file)
        const res = await SmallToolApi.aitFrameExtract(from)
        exportUtil.exportExcel(res.data, res)
        this.exportLoading = false
        if (res.status == 200) {
          this.reset()
          this.dialogVisible = false
        }
      } catch (error) {}
      this.submitLoading = false
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss" scoped>
.dialog-content {
  .upload {
    :deep(.el-upload-dragger) {
      height: 100px !important;
      line-height: 100px;
    }
  }

  :deep(.show-file) {
    width: 22.5rem;
    line-height: 100px;
    height: 100px !important;
    text-align: center;
    border-style: dashed;
    border-width: 1px;
    border-color: #d9d9d9;
    border-radius: 4px;
    display: flex;
    justify-content: center;

    .el-upload__text {
      max-width: 70%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      word-break: break-all;
    }
    .reset {
      margin-left: 10px;
      color: #409eff;
      cursor: pointer;
    }
  }

  .el-slider {
    width: 80%;
    margin-left: 10px;
  }
}
</style>
