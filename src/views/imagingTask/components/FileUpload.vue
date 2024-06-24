<template>
  <div>
    <el-upload
      ref="upload"
      :auto-upload="false"
      :action="action()"
      class="upload-demo"
      :limit="1"
      accept=".kml,.shp"
      :multiple="false"
      :show-file-list="false"
      :on-change="onFileChange"
      :on-exceed="onFileExceed"
      :on-error="onUploadError"
      :file-list="fileList"
    >
    </el-upload>
  </div>
</template>

<script>
export default {
  data() {
    return {
      extension: '',
      fileList: [],
    }
  },
  methods: {
    upload() {
      this.$message.info('请上传后缀是kml、zip的文件')
    },
    action: function () {
      return ''
    },
    /**
     * 上传文件之前的钩子, 参数为上传的文件,若返回 false 或者返回 Promise 且被 reject，则停止上传
     */
    beforeUploadFile(file) {
      this.extension = ''
      this.fileList = []
      this.$refs.upload.clearFiles()
      this.extension = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (!['kml', 'shp'].includes(this.extension)) {
        this.$toastUtil.showMessage('只能上传后缀是kml、shp的文件', 'warning')
        return false
      }
      let fileSize = file.size / 1024 / 1024
      if (fileSize > 2) {
        this.$toastUtil.showWarningMessage('文件大小不得超过2M')
        return false
      }
      return true
    },
    /**
     * 文件状态改变时的钩子
     */
    async onFileChange(file) {
      if (file.status !== 'ready') return
      if (!this.beforeUploadFile(file)) return
      this.fileList.push(file.raw)
      await this.uploadFile(file.raw)
    },
    /**
     * 文件上传
     */
    async uploadFile(file) {
      console.log(file)
      if (this.extension === 'kml') {
        this.uploadKml(file)
      } else if (this.extension === 'shp') {
        this.uploadShp(file)
      }
      this.fileList = []
      this.$refs.upload.clearFiles()
    },
    /**
     * 上传kml
     */
    uploadKml(file) {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        fetch(reader.result)
          .then((res) => res.text())
          .then((kmltext) => {
            const parser = new DOMParser()
            const kml = parser.parseFromString(kmltext, 'text/xml')
            this.$emit('uploadFile', 'kml', kml)
          })
      }
    },
    /**
     * 上传shp
     */
    uploadShp(file) {
      const fileReader = new FileReader()
      fileReader.readAsArrayBuffer(file)
      const that = this
      fileReader.onload = function () {
        const shapefile = require('shapefile')
        shapefile.read(this.result).then((geojson) => {
          that.$emit('uploadFile', 'shp', geojson)
        })
      }
    },
    /**
     * 文件超出个数限制时的钩子
     * @param files
     */
    onFileExceed(files) {
      this.$message.warning(`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件`)
    },
    /**
     * 文件上传失败时的钩子
     */
    onUploadError(err) {
      this.$toastUtil.showErrorMessage(`文件上传失败，原因：${err}`)
      this.fileList = []
      this.$refs.upload.clearFiles()
    },
  },
}
</script>

<style lang="scss" scoped>
.upload-demo {
  height: 0;
  overflow: hidden;
  .el-upload {
    .el-button {
      padding: 2px;
      margin: 0;
    }
  }
  .el-upload__tip,
  .el-upload-list {
    display: none;
  }
}
</style>
