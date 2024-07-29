<template>
  <div>
    <el-dialog
      title="上传文件"
      :visible.sync="dialogVisible"
      width="40%"
      :before-close="handleClose"
    >
      <el-form ref="form" :model="form" label-width="100px" v-if="dialogVisible">
        <el-form-item label="文件">
          <el-upload
            class="trackControl-upload"
            drag
            action="https://jsonplaceholder.typicode.com/posts/"
            multiple
            :on-change="changeFile"
            :auto-upload="false"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          </el-upload>
          <div class="file-list">
            <el-alert
              class="file-name"
              :title="file.name"
              :type="file.uploadStatus"
              v-for="(file, index) in fileList"
              :key="file.name"
              @close="removeFile(file, index)"
            >
            </el-alert>
          </div>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="upload">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import trackControlApi from 'api/sat-basic/trackControl'
export default {
  data() {
    return {
      dialogVisible: false,
      form: {
        name: '',
      },
      fileList: [],
    }
  },
  methods: {
    handleClose() {
      this.fileList = []
      this.dialogVisible = false
    },
    async upload() {
      let errorCunt = 0
      for (let i = 0; i < this.fileList.length; i++) {
        const file = this.fileList[i]
        const fromData = new FormData()
        fromData.append('file', file)
        const res = await trackControlApi.parseFile(fromData)
        if (res.data.status) {
          this.$toastUtil.showMessage(res.data.info, 'success')
        } else {
          errorCunt += 1
        }
        file.uploadStatus = res.data.status ? 'success' : 'error'
      }
      if (!errorCunt) {
        this.dialogVisible = false
        this.fileList = []
      } else {
        this.fileList = this.fileList.filter((i) => i.uploadStatus == 'error')
      }
    },
    removeFile(file, index) {
      this.fileList.splice(index, 1)
    },
    changeFile(file, list) {
      this.fileList = list.map((i) => {
        if (!i.uploadStatus) {
          i.uploadStatus = 'info'
        }
        return i.raw
      })
    },
  },
  created() {
    this.$EventBus.$on('openUploadFile', () => {
      this.dialogVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openUploadFile')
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

.file-list {
  margin: 0 10px;
  max-height: 200px;
  overflow-y: auto;
  .file-name {
    padding: 0 20px;
    margin: 3px;
  }
}
</style>
