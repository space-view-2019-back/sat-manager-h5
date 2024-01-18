<template>
  <div>
    <!-- 保存为快速序列Dialog   -->
    <el-dialog
      title="快速序列"
      :visible.sync="editDialog.isVisible"
      v-if="editDialog.isVisible"
    >
      <el-form label-width="80px">
        <el-form-item label="下载模板">
          <template #default>
            <div>
              <el-button size="mini" :loading="exportLoading" @click="exportFile">
                <img
                  src="@/assets/images/icon/download.svg"
                  alt=""
                  style="margin-right: 10px"
                />
                批量导入模板.xlsx
              </el-button>
            </div>
          </template>
        </el-form-item>

        <el-form-item label="文件上传">
          <el-upload
            class="upload"
            drag
            action="/"
            :on-change="changeUploadFile"
            v-if="!uploadList.length"
          >
            <div class="el-upload__text">
              <em>点击上传</em>
              / 拖拽到此区域
            </div>
          </el-upload>

          <div v-else class="upload-loading">
            <div class="name">
              {{ uploadList[0].name }}

              <span v-loading="uploadLoading" v-if="uploadLoading"></span>
              <i class="el-icon-success" v-else></i>
            </div>
            <div class="btns">
              <el-button type="text" v-if="!uploadLoading" @click="restUpload">
                重新上传
              </el-button>

              <el-button type="text" v-if="uploadLoading">取消上传</el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="" label-width="0">
          <div>序列内容</div>
          <el-tabs v-model="sequenceIndex" type="card">
            <el-tab-pane
              :label="item.groupName"
              :name="`${index}`"
              v-for="(item, index) in sequenceList.dataList"
              :key="index"
            ></el-tab-pane>
          </el-tabs>
          <u-table
            beautifyTable
            size="small"
            empty-text="暂无数据..."
            :data="seqList"
            :border="false"
            :row-height="40"
            :height="300"
            show-body-overflow="tooltip"
          >
            <u-table-column label="序号" type="index" align="center" width="50" />
            <u-table-column
              label="指令类型"
              prop="insType"
              align="center"
              width="80"
            ></u-table-column>
            <u-table-column
              label="星上代号"
              prop="fileCode"
              align="center"
              min-width="75"
            />
            <u-table-column
              label="指令代号"
              prop="insCode"
              align="center"
              min-width="75"
            />
            <u-table-column
              label="指令名称"
              prop="insName"
              align="center"
              min-width="100"
            />
            <u-table-column
              label="指令数据"
              prop="insContent"
              align="center"
              min-width="120"
            />
          </u-table>
        </el-form-item>
      </el-form>

      <div slot="footer">
        <el-button @click="editDialog.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveInsSequence" :loading="saveLoading">
          保存序列
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { Enum } from 'utils/enum'
import UserSequenceModel from 'api/sat-basic/UserSequenceModel'
import exportUtil from 'utils/exportUtil'

export default {
  data() {
    return {
      editDialog: {
        isModify: false,
        id: null,
        isVisible: false,
        name: '',
        description: '',
        data: [],
      },
      exportLoading: false, // 导出loading
      uploadLoading: false, // 上传Loading
      saveLoading: false, // 保存loading
      uploadList: [], // 上传文件列表
      sequenceIndex: '0', // 数据索引
      // 上传解析后的数据
      sequenceList: {
        dataList: [],
      },
    }
  },
  mounted() {
    this.$EventBus.$on('openImportInstructionSequenceDialog', () => {
      /* 打开Dialog */
      this.editDialog.isVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openImportInstructionSequenceDialog')
  },
  methods: {
    /**
     * 导出Excel
     */
    async exportFile() {
      this.exportLoading = true
      const res = await UserSequenceModel.getInstructionSeqTemplate()
      exportUtil.exportExcel(res.data, res)
      this.exportLoading = false
    },
    /**
     * 文件选择|改动监听
     */
    changeUploadFile(uploadFile) {
      console.log(uploadFile, '--uploadFile--')
      if (uploadFile.size / 1024 / 1024 > 100) {
        this.$toastUtil.showMessage(`上次文件不能超过100MB`, 'error')
        return false
      }
      this.uploadList.push(uploadFile.raw)
      if (!this.uploadLoading) {
        this.upload()
      }
    },
    /**
     * 开始上传文件
     */
    async upload() {
      this.uploadLoading = true
      const formData = new FormData()
      //@ts-ignore
      formData.append('file', this.uploadList[0])
      formData.append('satelliteId', this.satellite.id)
      const res = await UserSequenceModel.instructionSeqAnalysis(formData)
      if (res.data.status) {
        this.$toastUtil.showMessage('文件上传成功', 'success')
        this.sequenceList = res.data.info
      }
      this.uploadLoading = false
    },
    /**
     * 重新上传
     */
    restUpload() {
      this.uploadList = []
      this.sequenceList = {
        dataList: [],
      }
    },
    /**
     * 保存快速序列事件
     */
    async saveInsSequence() {
      this.saveLoading = true
      let html = ''
      const pattern = /[\u4E00-\u9FFF\u3400-\u4DFF]+/
      this.sequenceList.dataList.forEach((item) => {
        item.seqList.forEach((i) => {
          if (pattern.test(i.insContent)) {
            html += `<b>${item.groupName} - ${i.insName}: </b> 指令数据不允许输入汉字 </br>`
          }

          if (i.insType == '间接指令' && i.insContent.length > 8) {
            html += `<b>${item.groupName} - ${i.insName}: </b> 指令数据长度超8位 </br>`
          }
        })
      })

      if (html) {
        this.$notify({
          customClass: 'saveInsSequenceWarning',
          title: '存在数据错误',
          type: 'warning',
          duration: 1000 * 10,
          dangerouslyUseHTMLString: true,
          message: html,
        })
        return
      }
      let promise = await UserSequenceModel.batchSave(this.sequenceList)
      if (promise.data.status) {
        this.$toastUtil.showMessage('保存成功!', 'success')
        this.$EventBus.$emit('batchSaveInsSequence')
        this.uploadList = []
        this.sequenceList = []
        this.sequenceIndex = 0
        this.editDialog.isVisible = false
      }
      this.saveLoading = false
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      seqList() {
        if (!this.sequenceIndex) {
          return []
        }
        console.log(this.sequenceList?.dataList, 'this.sequenceList[this.sequenceIndex]')
        return this.sequenceList?.dataList[this.sequenceIndex]?.seqList || []
      },
    }),
  },
  watch: {
    satellite: {
      immediate: true,
      handler(newSat, oldSat) {
        let satId = newSat.id
        if (!satId) {
          return
        }
      },
    },
    'editDialog.isVisible'() {
      if (!this.editDialog.isVisible) {
        this.restUpload()
      }
    },
  },
}
</script>

<style lang="scss">
.saveInsSequenceWarning {
  width: 400px !important;
  b {
    font-weight: bold;
  }
}
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
:deep(.el-upload-dragger) {
  height: 100px;
  line-height: 100px;
}

:deep(.el-dialog) {
  margin-top: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);

  .el-dialog__body {
    .el-form-item {
      margin-bottom: 10px;
    }
  }
}

.upload-loading {
  width: 335px;
  height: 110px;
  border: 1px dashed #dcdcdc;
  padding: 10px 20px;

  .name {
    display: flex;
    align-items: center;
    color: #000;
    margin-bottom: 10px;

    :deep(svg) {
      width: 16px;
      margin-left: 5px;
    }

    :deep(.success) {
      font-size: 20px;
      color: #16a34a;
    }
  }
}

$operateTipsML: 8px;
.modify-tips {
  color: #e91c1c;
  margin-left: $operateTipsML;
}

.create-tips {
  color: green;
  margin-left: $operateTipsML;
}
</style>
