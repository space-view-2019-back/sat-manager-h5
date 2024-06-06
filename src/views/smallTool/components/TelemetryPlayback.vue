<template>
  <el-dialog
    title="遥测帧文件回放"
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
            action="https://jsonplaceholder.typicode.com/posts/"
            v-if="!form.file.name"
          >
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          </el-upload>

          <div class="show-file" v-else>
            <div class="el-upload__text">{{ form.file.name }}</div>
            <div class="reset" @click="resetFile">重新上传</div>
          </div>
        </el-form-item>

        <el-form-item label="间隔（毫秒）" prop="split">
          <el-slider
            v-model="form.interval"
            :max="5000"
            :min="100"
            :step="100"
          ></el-slider>
        </el-form-item>

        <el-form-item label="健康判读" prop="split">
          <el-switch v-model="form.healthCheck"> </el-switch>
        </el-form-item>

        <el-form-item label="推送WebSocket" prop="split">
          <el-switch v-model="form.pushByWebsocket"> </el-switch>
        </el-form-item>

        <el-form-item label="插入时间" prop="split">
          <el-date-picker
            v-model="form.insertTime"
            type="datetime"
            placeholder="选择日期时间"
            default-time="12:00:00"
            value-format="yyyy-MM-dd HH:mm:ss"
          >
          </el-date-picker>
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="clone">取 消</el-button>
      <el-button type="primary" @click="submit" :loading="submitLoading">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import moment from 'moment'
import SmallToolApi from 'api/sat-telemetry/SmallTool.js'

export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      submitLoading: false,
      dialogVisible: false,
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
      this.form.insertTime = moment(e.raw.lastModifiedDate).format('YYYY-MM-DD HH:mm:ss')
    },
    resetFile() {
      this.form.file = {}
    },
    reset() {
      this.form = {
        file: {},
        interval: 0,
        pushByWebsocket: false,
        healthCheck: false,
        insertTime: '',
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
        from.append('interval', this.form.interval)
        from.append('pushByWebsocket', this.form.pushByWebsocket)
        from.append('healthCheck', this.form.healthCheck)
        from.append('insertTime', this.form.insertTime)
        const res = await SmallToolApi.queryFrameQualityData(from)

        if (res.data.status) {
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
