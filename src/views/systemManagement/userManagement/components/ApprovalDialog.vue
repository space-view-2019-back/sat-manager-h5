<template>
  <el-dialog
    title="权限审批详情"
    :close-on-click-modal="false"
    :visible.sync="visible"
    class="permission-approval-dialog__main-container"
  >
    <vxe-table
      show-header-overflow
      show-overflow
      max-height="450px"
      align="center"
      :row-config="{ isHover: true }"
      :data="applyList"
    >
      <vxe-column type="seq" title="序号" width="60"></vxe-column>
      <vxe-column field="username" title="用户" width="120"></vxe-column>
      <vxe-column title="类型" width="120">
        <template #default="{ row }">
          <span>{{ getApplyType(row.applyType) }}</span>
        </template>
      </vxe-column>
      <vxe-column field="applyTime" title="申请时间" width="160"></vxe-column>
      <vxe-column field="applyDesc" title="申请说明" min-width="160"></vxe-column>
      <vxe-column title="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="getHandleType(row.handleStatus)">{{
              getHandleStatus(row.handleStatus)
            }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="操作" min-width="80">
        <template #default="{ row }">
          <el-button type="text" @click="handleApply(row)">{{
              row.handleStatus === 0 ? '审批' : '查看'
            }}
          </el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 审批详情 -->
    <el-dialog
      width="50%"
      class="approval-details"
      :title="applyTypeDesc"
      :close-on-click-modal="false"
      :visible.sync="detailsVisible"
      append-to-body
    >
      <CommonVxeTable ref="fatherDetailsRef" v-bind="detailTableConfig" @sonEvent="sonEvent"/>
      <el-form class="approval-details-describe">
        <el-form-item label="申请理由">
          <el-input type="textarea" :rows="1" :value="applyInfo.applyDesc" readonly></el-input>
        </el-form-item>
        <el-form-item label="备注" required width="100%">
          <el-input type="textarea" :rows="1" placeholder="备注"
                    v-model="applyInfo.description" :readonly="handleStatus !== 0">
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer" v-if="handleStatus === 0">
        <div>
          <span style="color: #409eff">{{ getApprovedRatio }}</span>
          <el-checkbox v-model="checkedAll" style="margin-left: 10px" @change="changeAllCheck"
          >全选
          </el-checkbox
          >
        </div>
        <div>
          <el-button @click="handlePermission(false)" type="danger"
            :loading="isRejecting" :disabled="isRejecting">拒绝</el-button>
          <el-button @click="handlePermission(true)" type="primary"
                     :loading="isConfirming" :disabled="isConfirming">确定
          </el-button>
        </div>
      </div>
    </el-dialog>
  </el-dialog>
</template>
<script>
import systemManagementMixin from '@/mixins/systemManagementMixin'
import PermissionModel from 'api/sat-basic/PermissionModel'
import CommonVxeTable from 'components/CommonVxeTable'
import { detailTableConfig } from './config/config'
import store from 'store/store'

let that
export default {
  mixins: [systemManagementMixin],
  components: {
    CommonVxeTable,
  },
  data () {
    function canCheckOrNot ({ row }) {
      switch (that.applyType) {
        case 1:
          return !that.assignRoles.includes(row.id)
        case 2:
          return !that.assignParams.includes(row.id)
        case 3:
          return !that.assignResource.includes(row.id)
        default:
          break
      }
    }
    return {
      detailTableConfig: {
        ...detailTableConfig,
        checkboxConfig: {
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
          checkMethod: canCheckOrNot,
        },
      },
      visible: false,
      applyList: [],
      detailsVisible: false, //审批详情dialog
      allRoles: [],
      assignRoles: [],
      allParams: [],
      assignParams: [],
      allResource: [],
      assignResource: [],
      treeLoading: false,
      applyType: null,
      applyTypeDesc: '',
      allApprove: 0,
      approved: 0,
      checkedAll: false,
      applyInfo: {
        applyId: '',
        description: '',
        applyList: [],
        rejectList: [],
      },
      handleStatus: 0, //0-审批中，1-部分同意，2-同意，3-拒绝，4-撤销
      isRejecting: false,
      isConfirming: false
    }
  },
  mounted () {
    that = this
    this.$EventBus.$on('showPermListDialog', (allUserApplyList, isVisible) => {
      this.visible = isVisible
      this.applyList = allUserApplyList
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('showPermListDialog')
  },
  computed: {
    getApprovedRatio () {
      return this.approved + ' / ' + this.allApprove
    },
  },
  methods: {
    /**
     * 子传父事件
     */
    sonEvent (event, params) {
      try {
        this[event](params)
      } catch (err) {
        console.error(event + '该事件不存在')
      }
    },
    selectEvent (params) {
      let assignName
      switch (this.applyType) {
        case 1:
          assignName = 'assignRoles'
          break
        case 2:
          assignName = 'assignParams'
          break
        case 3:
          assignName = 'assignResource'
          break
        default:
          break
      }
      this.selectEventAction(params, assignName, true)
      this.getApproved()
    },
    /**
     * 全选按钮点击事件
     */
    changeAllCheck (isAll) {
      if (isAll) {
        let list = this.getAllApprove(isAll)
        this.approved = this.allApprove
        this.$refs.fatherDetailsRef.$refs.detailsRef.setCheckboxRow(list, true)
      } else {
        let list = this.getAllApprove(isAll)
        this.approved = 0
        this.$refs.fatherDetailsRef.$refs.detailsRef.setCheckboxRow(list, false)
      }
    },
    /**
     * 获取所有待批准
     */
    getAllApprove (isAll) {
      let list = []
      this.detailTableConfig.tableData.forEach((item) => {
        if (item.status === 1 && item.id.includes('_')) {
          item.editStatus = isAll ? 1 : 0
          list.push(item)
        }
      })
      this.allApprove = list.length
      return list
    },
    /**
     * 根据批准条数判断是否全选
     */
    getApproved () {
      let list = []
      this.detailTableConfig.tableData.forEach((item) => {
        if (item.editStatus === 1 && item.id.includes('_')) {
          list.push(item.id)
        }
      })
      this.approved = list.length
      if (this.approved === this.allApprove) {
        this.checkedAll = true
      } else {
        this.checkedAll = false
      }
    },
    /**
     * 获取批准和拒绝列表
     */
    setApplyAndRejectList () {
      let applyList = []
      let rejectList = []
      this.detailTableConfig.tableData.forEach((item) => {
        if (item.status === 1 && item.id.includes('_')) {
          if (item.editStatus === 1) {
            item.aliasId && applyList.push(item.aliasId)
          } else {
            item.aliasId && rejectList.push(item.aliasId)
          }
        }
      })
      this.applyInfo.applyList = applyList
      this.applyInfo.rejectList = rejectList
    },
    /**
     * 处理申请, 查看申请详情
     */
    async handleApply (row) {
      this.detailsVisible = true
      this.detailTableConfig.loading = true
      this.detailTableConfig.tableData = []
      this.handleStatus = row.handleStatus
      this.applyType = row.applyType
      this.applyInfo.description = row.handleDesc
      this.applyInfo.applyDesc = row.applyDesc
      const {
        data: {
          info,
          status
        },
      } = await PermissionModel.showApplyInfo({
        applyType: row.applyType,
        applyId: row.id,
      })
      if (!status) return
      let result = info
      switch (row.applyType) {
        case 1:
          result.allRoles?.forEach((item) => {
            item.checked = false
          })
          this.detailTableConfig.tableData = result.allRoles
          this.assignRoles = result.assignRoles
          this.applyTypeDesc = '角色申请'
          this.handleCheckAction(
            result.allRoles,
            this.assignRoles,
            'fatherDetailsRef',
            'detailsRef'
          )
          break
        case 2:
          result.allParams?.forEach((item) => {
            item.checked = false
          })
          this.detailTableConfig.tableData = result.allParams
          this.assignParams = result.assignParams
          this.applyTypeDesc = '卫星/参数申请'
          this.handleCheckAction(
            result.allParams,
            this.assignParams,
            'fatherDetailsRef',
            'detailsRef'
          )
          break
        case 3:
          result.allResource?.forEach((item) => {
            item.checked = false
          })
          this.detailTableConfig.tableData = result.allResource
          this.assignResource = result.assignResource
          this.applyTypeDesc = '资源申请'
          this.handleCheckAction(
            result.allResource,
            this.assignResource,
            'fatherDetailsRef',
            'detailsRef'
          )
          break
        default:
          break
      }
      this.applyInfo.applyId = row.id
      // this.getAllApprove()
       this.changeAllCheck(true) // 默认全选
      this.getApproved()
      this.detailTableConfig.loading = false
    },

    /**
     * 通过审批
     * status:2全部通过; 1部分通过; 3拒绝
     */
    async handlePermission (isApproval) {
      if (!this.applyInfo.description) {
        this.$message.warning('请填写备注信息')
        return
      }
      if (isApproval) {
        this.isConfirming =  true
        this.setApplyAndRejectList()
        if (this.approved === this.allApprove && this.approved) {
          this.applyInfo.status = 2
        } else if (this.approved < this.allApprove && this.approved) {
          this.applyInfo.status = 1
        } else {
          this.applyInfo.status = 3
        }
        const promise = await PermissionModel.applyPermission(this.applyInfo)
        if (promise.data.status) {
          this.$message.success('状态更新成功')
          store.dispatch('user/GetInfo')
          this.detailsVisible = false
          this.$EventBus.$emit('refreshQueryAllUserList', true)
          this.$EventBus.$emit('refreshUserInfo')
        }
        this.isConfirming =  false
      } else {
        this.isRejecting = true
        this.applyInfo.status = 3
        const promise = await PermissionModel.applyPermission(this.applyInfo)
        if (promise.data.status) {
          this.$message.success('状态更新成功')
          store.dispatch('user/GetInfo')
          this.detailsVisible = false
          this.$EventBus.$emit('refreshQueryAllUserList', true)
          this.$EventBus.$emit('refreshUserInfo')
        }
        this.isRejecting = false
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.permission-approval-dialog__main-container {
  ::v-deep .el-dialog {
    max-width: 1000px;
    width: 70vw;
    margin-top: 20vh !important;

    .el-dialog__body {
      padding: 10px 30px 30px !important;
    }
  }
}

.approval-details {
  .dialog-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
  }

  &-describe {
    display: flex;
    justify-content: space-between;

    .el-form-item {
      flex: 1;
      padding: 0 10px;
    }
  }

  ::v-deep .el-dialog__body {
    height: 500px;
    padding: 10px 30px 10px !important;
  }

  ::v-deep .el-textarea__inner {
    margin-top: 0px;
    max-height: 52px;
  }
}
</style>
