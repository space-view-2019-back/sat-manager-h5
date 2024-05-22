<template>
  <div class="logo-management">
    <vxe-table
      align="center"
      :data="logoList"
      :max-height="getHeight"
      show-overflow
      :row-config="{ height: 90 }"
    >
      <vxe-column type="seq" title="序号" width="100"></vxe-column>
      <vxe-column field="source" title="来源"></vxe-column>
      <vxe-column field="home">
        <template #header>
          <div class="header-screen">
            <p>首页</p>
            <p>(支持*.png、*.jpg、*.jpeg格式，不超过2M)</p>
          </div>
        </template>
        <template #default="{ row }">
          <div class="img-container">
            <img :src="row.menuLogo" />
            <el-upload
              :auto-upload="false"
              :action="action()"
              class="upload-demo"
              :limit="1"
              accept=".png,.jpg,.jpeg"
              :multiple="false"
              :show-file-list="false"
              :before-upload="beforeUploadFile"
              :on-change="onFileChange"
              :on-exceed="onFileExceed"
              :on-error="onUploadError"
              :file-list="fileList"
            >
              <el-button
                size="small"
                type="text"
                @click="upload(row, false)"
                :loading="row.loading"
                >更换</el-button
              >
            </el-upload>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="screen">
        <template #header>
          <div class="header-screen">
            <p>大屏</p>
            <p>(支持*.png、*.jpg、*.jpeg格式，不超过2M)</p>
          </div>
        </template>
        <template #default="{ row }">
          <div class="img-container">
            <img :src="row.screenLogo" />
            <el-upload
              :auto-upload="false"
              :action="action()"
              class="upload-demo"
              :limit="1"
              accept=".png,.jpg,.jpeg"
              :multiple="false"
              :show-file-list="false"
              :before-upload="beforeUploadFile"
              :on-change="onFileChange"
              :on-exceed="onFileExceed"
              :on-error="onUploadError"
              :file-list="fileList"
              ref="upload"
            >
              <el-button
                size="small"
                type="text"
                @click="upload(row, true)"
                :loading="row.loading"
                >更换</el-button
              >
            </el-upload>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
export default {
  data() {
    return {
      logoList: [],
      fileList: [],
      currentRow: null,
      isScreen: false,
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 54 - 20 * 2
    },
  },
  created() {
    this.getLogoInfo()
  },
  methods: {
    upload(row, isScreen) {
      this.currentRow = row
      this.isScreen = isScreen
    },
    action: function () {
      return ''
    },
    /**
     * 上传文件之前的钩子, 参数为上传的文件,若返回 false 或者返回 Promise 且被 reject，则停止上传
     */
    beforeUploadFile(file) {
      let extension = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (!['png', 'jpg', 'jpeg'].includes(extension)) {
        this.$toastUtil.showMessage('只能上传后缀是png、jpg、jpeg的文件', 'warning')
      }
      let fileSize = file.size / 1024 / 1024
      if (fileSize > 2) {
        this.$toastUtil.showWarningMessage('文件大小不得超过2M')
      }
    },
    /**
     * 文件状态改变时的钩子
     */
    async onFileChange(file) {
      if (file.status !== 'ready') return
      this.fileList.push(file.raw)
      await this.uploadFile(file.raw)
    },
    /**
     * 文件上传
     */
    async uploadFile(file) {
      this.$set(this.currentRow, 'loading', true)
      let form = new FormData()
      const source = this.currentRow.source
      form.append('source', source)
      form.append('isScreen', this.isScreen)
      form.append('file', file)
      UserModel.updateLogoConfig(form)
        .then(async (res) => {
          if (res?.data?.status) {
            this.fileList = []
            this.$message.success('图片更换成功')
            await this.getLogoInfo()
            if (!this.isScreen) {
              this.$EventBus.$emit('changeLogoUrl')
            }
            this.$set(this.currentRow, 'loading', false)
          }
        })
        .catch(() => {
          this.$set(this.currentRow, 'loading', false)
          this.fileList = []
          this.$refs.upload.clearFiles()
        })
    },
    /**
     * 文件上传失败时的钩子
     */
    onUploadError(err) {
      this.$toastUtil.showErrorMessage(`图片上传失败，原因：${err}`)
      this.fileList = []
      this.$refs.upload.clearFiles()
      this.$set(this.currentRow, 'loading', false)
    },
    async getLogoInfo() {
      const promise = await UserModel.getLogoConfigInfo()
      if (promise.data.status) {
        this.logoList = promise.data.info
      }
    },
    onFileExceed(files) {
      this.$message.warning(`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件`)
    },
    // cellClassName({ column }) {
    //   if (column.field === 'home' || column.field === 'screen') {
    //     return 'img-column'
    //   } else {
    //     return null
    //   }
    // },
  },
}
</script>

<style lang="scss" scoped>
.logo-management {
  width: 100%;
  height: 100%;
  background-color: #fff;
  padding: 4px;
  .vxe-table {
    .img-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      img {
        width: auto;
        height: 56px;
        object-fit: contain;
      }

      .upload-demo {
        height: 18px;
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
    }

    // :deep(.img-column) {
    //   background: url('~@/assets/images/background/background.png') no-repeat 0;
    //   background-size: cover;
    // }
  }
}
</style>
<style lang="scss"></style>
