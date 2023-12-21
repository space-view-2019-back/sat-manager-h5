<template>
  <div class="add-instruction-container">
    <el-dialog
      title="添加指令"
      :visible.sync="visible"
      :class="{
        'bigger-width': this.excelInfo.dataList.length && form.addType === 'batch',
      }"
      @close="closeDialog"
    >
      <el-form :model="form" :rules="rules" ref="form" label-width="100px">
        <el-form-item label="添加方式" prop="addType">
          <el-radio-group v-model="form.addType" size="small">
            <el-radio label="single" border>单个添加</el-radio>
            <el-radio label="batch" border>批量添加</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 单个添加 -->
        <el-form-item label="指令分组" prop="groupId" v-if="form.addType === 'single'">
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
        <el-form-item label="指令类型" prop="type" v-if="form.addType === 'single'">
          <el-select size="small" v-model="form.type" placeholder="请选择指令类型">
            <el-option label="间接指令" :value="2"></el-option>
            <el-option label="程控指令块" :value="3"></el-option>
            <el-option label="程控数据块" :value="4"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="指令代号" prop="code" v-if="form.addType === 'single'">
          <el-input
            size="small"
            v-model.trim="form.code"
            placeholder="请输入指令代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="星上代号" v-if="form.addType === 'single'">
          <el-input
            size="small"
            v-model.trim="form.fileCode"
            placeholder="请输入星上代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="指令名称" prop="name" v-if="form.addType === 'single'">
          <el-input
            size="small"
            v-model.trim="form.name"
            placeholder="请输入指令名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="指令内容" prop="content" v-if="form.addType === 'single'">
          <el-input v-model.trim="form.content" type="textarea" :rows="4"></el-input>
        </el-form-item>
        <el-form-item label="校对人" prop="verifyId" v-if="form.addType === 'single'">
          <el-select
            size="small"
            v-model="form.verifyId"
            placeholder="请选择校对人"
            filterable
          >
            <el-option
              v-for="item in userList"
              :label="item.label"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="主任设计师"
          prop="applyInfoMap"
          v-if="form.addType === 'single'"
        >
          <el-select
            size="small"
            :value="form.applyInfoMap"
            placeholder="请选择主任设计师"
            filterable
            multiple
          >
            <el-option
              v-for="item in userList"
              :label="item.label"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <!-- 批量添加 -->
        <el-form-item label="下载模板" v-if="form.addType === 'batch'">
          <el-button plain icon="el-icon-download" size="small" @click="getExcelTemplate">
            指令批量导入模板
          </el-button>
        </el-form-item>
        <el-form-item label="文件上传" v-if="form.addType === 'batch'" prop="fileList">
          <el-upload
            drag
            :limit="upload.limitNum"
            :auto-upload="false"
            accept=".xlsx"
            :action="UploadUrl()"
            :before-upload="beforeUploadFile"
            :on-change="onFileChange"
            :on-remove="onFileRemove"
            :on-exceed="onFileExceed"
            :on-error="onUploadError"
            :file-list="upload.fileList"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">
              将文件拖到此处，或
              <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <div class="import-data-title" v-if="form.addType === 'batch'">导入数据</div>
      <div v-if="showGroups" class="group-list">
        <el-button-group>
          <el-button
            plain
            size="small"
            v-for="(item, index) in Object.keys(groupMaps || {})"
            :key="index"
            class="group-list-item"
            :class="{ '--active-group': item === currentGroup }"
            @click="changeGroup(item)"
          >
            {{ item }}
          </el-button>
        </el-button-group>
      </div>
      <vxe-grid
        ref="xGridRef"
        v-show="form.addType === 'batch' && this.excelInfo.dataList.length"
        v-bind="gridOptions"
        max-height="400"
        :scroll-y="{ enabled: true, gt: 50 }"
      >
        <!-- 校对人 -->
        <template #verifyId="{ row }">
          <div class="apply-user">
            <el-tag
              v-for="item in getApplyUserList(row.verifyInfoList)"
              :key="item.id"
              type="info"
              size="small"
              style="margin: 0 3px 3px 0px"
            >
              <span>{{ item.user }}</span>
            </el-tag>
          </div>
        </template>
        <!-- 审批人 -->
        <template #applyInfoList="{ row }">
          <div class="apply-user">
            <el-tag
              v-for="item in getApplyUserList(row.applyInfoList)"
              :key="item.id"
              type="info"
              size="small"
              style="margin: 0 3px 3px 0px"
            >
              <span>{{ item.user }}</span>
            </el-tag>
          </div>
        </template>
      </vxe-grid>
      <div slot="footer" class="dialog-footer">
        <el-button @click="visible = false" size="small">取 消</el-button>
        <el-button type="primary" size="small" @click="confirmAddIns" :loading="loading">
          确 定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import { mapState } from 'vuex'
import exportUtil from 'utils/exportUtil'
import insMixins from '../mixins'
import { groupBy } from 'lodash'

export default {
  mixins: [insMixins],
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
      form: {
        addType: 'single',
        groupId: '',
        type: '',
        code: '',
        fileCode: '',
        name: '',
        content: '',
        fileList: [],
        verifyId: '',
        applyInfoMap: [],
      },
      upload: {
        limitNum: 1, // 上传excel时，同时允许上传的最大数
        fileList: [], // excel文件列表
      },
      rules: {
        addType: [{ required: true, message: '请选择添加方式', trigger: 'change' }],
        groupId: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
        type: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
        code: [{ required: true, message: '请输入指令代号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入指令名称', trigger: 'blur' }],
        content: [
          { required: true, validator: checkInsContent, trigger: ['blur', 'change'] },
        ],
        fileList: [{ required: true, message: '文件不能为空', trigger: 'change' }],
        verifyId: [{ required: true, message: '请选择校对人', trigger: 'change' }],
        applyInfoMap: [{ required: true, message: '请选择审批人', trigger: 'change' }],
      },
      loading: false,
      gridOptions: {
        loading: false,
        stripe: true,
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, useKey: true, height: 40 },
        checkboxConfig: {
          labelField: 'index',
        },
        columns: [
          { type: 'seq', width: 80, title: '序号' },
          { field: 'insCode', title: '指令代号' },
          { field: 'fileCode', title: '星上代号', showHeaderOverflow: true },
          {
            field: 'insType',
            title: '指令类型',
            showOverflow: true,
          },
          { field: 'insName', title: '指令名称', showOverflow: true },
          { field: 'insContent', title: '指令数据', showOverflow: true },
          {
            field: 'verifyId',
            title: '校对人',
            sortable: true,
            slots: {
              default: 'verifyId',
            },
          },
          {
            field: 'applyInfoList',
            width: 220,
            title: '审批人',
            sortable: true,
            slots: {
              default: 'applyInfoList',
            },
          },
        ],
      },
      activeGroupId: '',
      excelInfo: {
        dataList: [],
        satelliteId: '',
        signKey: '',
      },
      groupMaps: null,
      currentGroup: '',
      userList: [],
    }
  },
  mounted() {
    this.$EventBus.$on('addInstruction', (list) => {
      this.userList = list['1'] || []
      this.form.applyInfoMap = (list['3'] || []).map((e) => e.id)
      this.form.groupId = this.activeGroupId
      this.visible = true
    })
    this.$EventBus.$on('updateInsTable', (groupId) => {
      this.activeGroupId = groupId
    })
  },
  methods: {
    /**
     * 指令添加
     */
    confirmAddIns() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        if (this.form.addType === 'single') {
          this.loading = true
          this.form.satelliteId = this.satellite.id
          const applyInfoList = this.form.applyInfoMap.map((id) => {
            const currentUser = this.userList.find((user) => user.id === id)
            return {
              id,
              user: currentUser.label,
            }
          })
          const promise = await InstructionGroupModel.saveOrUpdateIns({
            ...this.form,
            applyInfoList,
          })
          if (promise.data.status) {
            this.$message.success('添加成功')
            this.visible = false
            // 操作完成之后，刷新校对审批消息数目
            this.$EventBus.$emit('updateCheckOrApproveCount')
            // 更新表格
            this.$EventBus.$emit('updateGroupByAddIns', this.form.groupId)
            this.form = this.$options.data().form
            this.$nextTick(() => {
              this.$refs.form.clearValidate()
            })
          }
          this.loading = false
        } else {
          await this.handleAddBatchIns()
        }
      })
    },
    /**
     * 添加已勾选的指令
     */
    async handleAddBatchIns() {
      const isEmptyTable = this.excelInfo.dataList.every((e) => {
        return e.insList.length === 0
      })
      if (isEmptyTable) {
        this.$message.error('所有组均为空，请填写指令后继续')
        return
      }
      this.loading = true
      const promise = await InstructionGroupModel.excelBatchImport(this.excelInfo)
      if (promise.data.status) {
        this.$message.success('批量添加成功')
        this.visible = false
        this.onFileRemove()
        // 操作完成之后，刷新校对审批消息数目
        this.$EventBus.$emit('updateCheckOrApproveCount')
        // 更新分组
        this.$EventBus.$emit('updateGroupList', {
          mode: 'batchAddIns',
          groupId: null,
        })
      }
      this.loading = false
    },
    /**
     * 获取Excel导出模板
     */
    async getExcelTemplate() {
      const satId = this.satellite.id
      const promise = await InstructionGroupModel.getExcelTemplate(satId)
      exportUtil.exportExcel(promise.data, promise)
    },
    /**
     * 文件超出个数限制时的钩子
     */
    onFileExceed(files, fileList) {
      this.$toastUtil.showWarningMessage(
        `只能选择 ${this.upload.limitNum} 个文件，当前共选择了 ${
          files.length + fileList.length
        } 个`
      )
    },
    /**
     * 文件状态改变时的钩子
     */
    async onFileChange(file, fileList) {
      this.$refs.form.clearValidate()
      this.upload.fileList.push(file.raw)
      this.form.fileList.push(file.raw)
      await this.uploadFile()
    },
    /**
     * 文件删除时触发
     */
    onFileRemove(file, fileList) {
      this.upload.fileList = []
      this.form.fileList = []
      this.excelInfo = {
        dataList: [],
        satelliteId: '',
        signKey: '',
      }
      this.groupMaps = null
      this.currentGroup = ''
      this.$refs.xGridRef.reloadData([])
    },
    /**
     * 上传文件之前的钩子, 参数为上传的文件,若返回 false 或者返回 Promise 且被 reject，则停止上传
     */
    beforeUploadFile(file) {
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
     * 文件上传失败时的钩子
     */
    onUploadError(err, file, fileList) {
      this.$toastUtil.showErrorMessage(`文件上传失败，原因：${err}`)
    },
    /**
     * 文件上传, 回显数据
     */
    async uploadFile() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        const fileList = this.upload.fileList
        if (!fileList.length) {
          this.$toastUtil.showErrorMessage('上传文件为空！')
          return
        }
        let form = new FormData()
        form.append('file', fileList[0])
        form.append('satelliteId', this.satellite.id)
        let promise = await InstructionGroupModel.handleExportExcel(form)
        if (promise.data.status) {
          this.excelInfo = promise.data.info
          this.groupMaps = Object.freeze(groupBy(this.excelInfo.dataList, 'groupName'))
          const firstGroup = Object.keys(this.groupMaps)[0]
          this.changeGroup(firstGroup)
        }
      })
    },
    /**
     * 切换分组
     */
    changeGroup(groupName) {
      this.currentGroup = groupName
      if (!groupName) return
      const list = this.groupMaps[groupName][0].insList
      this.$refs.xGridRef.reloadData(list)
    },
    /**
     * 因为action参数是必填项，我们使用二次确认进行文件上传时，直接填上传文件的url会因为没有参数导致api报404
     * 所以这里将action设置为一个返回为空的方法就行，避免抛错
     */
    UploadUrl: function () {
      return ''
    },
    getApplyUserList(applyInfoList) {
      if (!applyInfoList) return
      applyInfoList.forEach((e) => {
        if (e.userId && this.idUserMaps[e.userId]) {
          e.user = this.idUserMaps[e.userId]
        }
      })
      return applyInfoList.filter((e) => e.userId && e.user)
    },
    closeDialog() {
      this.loading = false
      this.onFileRemove()
    },
  },
  computed: {
    ...mapState({
      idUserMaps: (state) => state.instructionManagement.idUserMaps,
      groupList: (state) => state.instructionManagement.groupList,
      satellite: (state) => state.commonState.satellite,
    }),
    showGroups() {
      return this.form.addType === 'batch' && Object.keys(this.groupMaps || {}).length > 0
    },
  },
  beforeDestroy() {
    this.$EventBus.$off('addInstruction')
  },
}
</script>

<style lang="scss" scoped>
.bigger-width {
  ::v-deep .el-dialog {
    width: 55% !important;
    min-width: 732px;
    max-width: 1032px;
  }
}
::v-deep .el-dialog {
  width: 35% !important;
  min-width: 632px;
  max-width: 732px;
  .el-dialog__body {
    max-height: calc(80vh - 56px - 62px - 20px); // 56-top 62-footer 20-padding
    padding: 10px 20px;
    overflow-y: auto;
    .el-form {
      .el-form-item {
        margin-bottom: 12px !important;
        .el-textarea {
          padding: 4px 0;
        }
        .el-form-item__error {
          padding-top: 0;
          font-size: 12px;
        }
      }
    }
    .apply-user {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      height: 48px;
      overflow-y: auto;
    }
  }
  .el-radio {
    margin-right: 10px;
  }
  .el-tag--info {
    color: #979797;
    background-color: #d8d8d8;
  }
  .el-select {
    width: 320px;
    .el-input {
      width: 100%;
    }
  }
  .el-input {
    width: 320px;
  }
  .el-textarea {
    width: 60%;
  }
  .dialog-footer {
    position: relative;
    .del-button {
      position: absolute;
      left: 0;
    }
  }
  .import-data-title {
    margin-left: 30px;
  }
  .group-list {
    width: calc(100% - 48px);
    margin-top: 12px;
    overflow-x: auto;
    display: flex;
    flex-wrap: nowrap;
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: #f5f5f5;
      display: unset !important;
    }
    &::-webkit-scrollbar-track {
      border-radius: 5px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      background: rgba(0, 0, 0, 0.1);
    }
    .group-list-item {
      margin-bottom: 12px;
    }
    .--active-group {
      color: #fff;
      background-color: #409eff;
      border-color: #409eff;
    }
  }
}
</style>
