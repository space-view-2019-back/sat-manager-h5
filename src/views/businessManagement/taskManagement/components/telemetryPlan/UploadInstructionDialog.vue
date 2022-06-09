<template>
  <el-dialog top="5vh" width="90%" title="上注管理" :visible.sync="visible">
    <div class="title">数据上传</div>
    <div class="content">
      <el-select
        v-model="upload.category"
        filterable
        allow-create
        default-first-option
        placeholder="请选择指令分组">
        <el-option
          v-for="item in options.categories"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
      <el-upload
        drag
        :limit=upload.limitNum
        :auto-upload="false"
        accept=".xlsx"
        :action="UploadUrl()"
        :before-upload="beforeUploadFile"
        :on-change="onFileChange"
        :on-remove="onFileRemove"
        :on-exceed="onFileExceed"
        :on-success="onUploadSuccess"
        :on-error="onUploadError"
        :file-list="upload.fileList">
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip" slot="tip">只能上传xlsx文件，且不超过20M</div>
      </el-upload>
      <br/>
      <el-button
        :loading="upload.loading"
        size="small"
        type="primary"
        @click="uploadFile">
        立即上传
      </el-button>
    </div>

    <div class="title">上注列表</div>
    <plan-instruction-table
      v-loading="planInstructions.loading"
      element-loading-text="拼命加载中..."
      :data="planInstructions.data"
      @refreshData="initPlanInstructions()"
    />
    <span class="add-task-ins" @click="instructionPicker.isVisible=true">
      ＋新增圈次指令
    </span>

    <el-dialog
      top="5vh"
      title="新增圈次指令"
      append-to-body
      :visible.sync="instructionPicker.isVisible">
      <instruction-picker
        v-if="satellite"
        :satelliteId="Number(satellite.id)"
        :isShowInsContent="true"
        :tableHeight="getInstructionPickerHeight"
        @onInsSelected="onInsSelected"/>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import InstructionModel from '@/api/sat-instruction/InstructionModel'
import TelemetryPlanModel from '@/api/sat-task/TelemetryPlanModel'
import PlanInstructionTable from './PlanInstructionTable'
import InstructionPicker from 'components/InstructionPicker'
import eventBusMinix from '@/mixins/eventBusMinix'
import pakoUtil from '@/utils/pakoUtil'

export default {
  mixins: [eventBusMinix],
  components: {
    PlanInstructionTable,
    InstructionPicker
  },
  data () {
    return {
      visible: false,
      upload: {
        loading: false,
        limitNum: 1, // 上传excel时，同时允许上传的最大数
        fileList: [], // excel文件列表
        category: '' // 指令上传到的指令分组
      },
      /* 数据上注指令 */
      planInstructions: {
        loading: false,
        data: []
      },
      /* 下拉框选项 */
      options: {
        categories: []
      },
      /* 指令选择 */
      instructionPicker: {
        isVisible: false
      },
      eventBusEvents: [{
        name: 'openUploadInstructionDialog',
        callback: () => {
          this.showDialog()
        }
      }]
    }
  },
  methods: {
    async showDialog () {
      Object.assign(this.$data, this.$options.data())
      this.visible = true
      /* 初始化上注数据指令 */
      this.planInstructions.loading = true
      await this.initCategoryOptions()
      this.planInstructions.loading = false

      /* 自动更新上注数据指令 */
      while (true) {
        if (!this.visible) {
          break
        }
        await this.$threadUtil.sleep(1300)
        await this.initPlanInstructions()
      }
    },
    /**
     * 文件超出个数限制时的钩子
     */
    onFileExceed (files, fileList) {
      this.$toastUtil.showWarningMessage(`只能选择 ${this.upload.limitNum} 个文件，当前共选择了 ${files.length + fileList.length} 个`)
    },
    /**
     * 文件状态改变时的钩子
     */
    onFileChange (file, fileList) {
      this.upload.fileList.push(file.raw)
    },
    /**
     * 文件删除时触发
     */
    onFileRemove (file, fileList) {
      this.upload.fileList = []
    },
    /**
     * 上传文件之前的钩子, 参数为上传的文件,若返回 false 或者返回 Promise 且被 reject，则停止上传
     */
    beforeUploadFile (file) {
      let extension = file.name.substring(file.name.lastIndexOf('.') + 1)
      let fileSize = file.size / 1024 / 1024
      if (extension !== 'xlsx') {
        this.$toastUtil.showMessage('只能上传后缀是.xlsx的文件', 'warning')
      }
      if (fileSize > 20) {
        this.$toastUtil.showWarningMessage('文件大小不得超过20M')
      }
    },
    /**
     * 文件上传成功时的钩子
     */
    onUploadSuccess (res, file, fileList) {
      this.$toastUtil.showSuccessMessage('文件上传成功')
    },
    /**
     * 文件上传失败时的钩子
     */
    onUploadError (err, file, fileList) {
      this.$toastUtil.showErrorMessage(`文件上传失败，原因：${err}`)
    },
    /**
     * 因为action参数是必填项，我们使用二次确认进行文件上传时，直接填上传文件的url会因为没有参数导致api报404
     * 所以这里将action设置为一个返回为空的方法就行，避免抛错
     */
    UploadUrl: function () {
      return ''
    },
    /**
     * 文件上传
     */
    async uploadFile () {
      const category = this.upload.category
      const fileList = this.upload.fileList
      if (!category) {
        this.$toastUtil.showErrorMessage('未选择指令分组')
        return
      }

      if (!fileList.length) {
        this.$toastUtil.showErrorMessage('上传文件为空！')
        return
      }

      this.upload.loading = true
      await this.$threadUtil.sleep(100)
      let form = new FormData()
      form.append('file', fileList[0])
      form.append('satelliteId', this.satellite.id)
      form.append('category', this.upload.category)
      let promise = await InstructionModel.handleUploadInstructionExcel(form)
      if (promise.data.status) {
        await this.initCategoryOptions()
        this.$toastUtil.showSuccessMessage('上注数据指令上传成功！')
      }
      this.upload.loading = false
    },
    /**
     * 初始化指令分类
     */
    async initCategoryOptions () {
      let promise = await InstructionModel.queryInstructionGroupBySatelliteId(this.satellite.id)
      if (!promise.data.status) {
        return
      }
      let insTypes = Object.keys(promise.data.info)
      let categories = []
      insTypes.forEach(insType => {
        categories.push({
          label: insType,
          value: insType
        })
      })
      this.options.categories = categories
    },
    /**
     * 初始化圈次指令表数据
     */
    async initPlanInstructions () {
      let promise = await TelemetryPlanModel.getUploadInstructions(this.satellite.id)
      if (!promise.data.status) {
        return
      }
      this.planInstructions.data = JSON.parse(pakoUtil.unzip(promise.data.info))
    },
    /**
     * 圈次指令添加回调函数
     */
    async onInsSelected (ins) {
      let promise = await TelemetryPlanModel.saveUploadInstruction(this.satellite.id, ins.id)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('数据上注指令添加成功！')
        this.instructionPicker.isVisible = false
        await this.initPlanInstructions()
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    }),
    getInstructionPickerHeight () {
      return document.body.offsetHeight * 0.8 - 90
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .el-dialog__body {
  height: 80vh;
  padding: 20px 20px;
  overflow-y: scroll;
}

.title {
  font-size: 16px;
  font-weight: 700;
  color: #303133;

  &:not(:first-child) {
    margin-top: 20px;
  }
}

.content {
  margin-top: 20px;
  width: 450px;
}

.add-task-ins {
  margin: 20px 0;
  display: block;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  box-shadow: 0 0 1px 1px #D9D9D9;
  border: 1px dashed #D9D9D9;
  border-radius: 5px;
}
</style>
