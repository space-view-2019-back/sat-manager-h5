<template>
  <div class="application-record-pane">
    <vxe-table
      border
      show-header-overflow
      show-overflow
      align="center"
      height="100%"
      :row-config="{ isHover: true }"
      :data="tableData"
    >
      <vxe-column type="seq" title="序号" width="60"></vxe-column>
      <vxe-column title="类型">
        <template #default="{ row }">
          <span>{{ getApplyType(row.applyType) }}</span>
        </template>
      </vxe-column>
      <vxe-column field="applyTime" title="申请时间"></vxe-column>
      <vxe-column field="applyDesc" title="申请说明"></vxe-column>
      <vxe-column title="申请详情">
        <template #default="{ row }">
          <el-button type="text" @click="showDetails(row)">查看详情</el-button>
        </template>
      </vxe-column>
      <vxe-column field="handleDesc" title="审批意见"></vxe-column>
      <vxe-column field="handleTime" title="审批时间"></vxe-column>
      <vxe-column title="当前状态">
        <template #default="{ row }">
          <el-tag :type="getHandleType(row.handleStatus)">{{
              getHandleStatus(row.handleStatus)
            }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="操作">
        <template #default="{ row }">
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认撤回?"
            @confirm="revokeApply(row)"
            style="margin-left: 6px"
          >
            <el-button slot="reference" type="text" :disabled="row.handleStatus !== 0"
            >撤回
            </el-button
            >
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 查看详情对话框 -->
    <el-dialog
      width="50%"
      class="approval-details"
      :title="applyTypeDesc"
      :close-on-click-modal="false"
      :visible.sync="detailsVisible"
    >
      <CommonVxeTable ref="fatherDetailsRef" v-bind="detailTableConfig" @sonEvent="sonEvent"/>
    </el-dialog>
  </div>
</template>

<script>
import PermissionModel from 'api/sat-basic/PermissionModel'
import systemManagementMixin from '@/mixins/systemManagementMixin'
import CommonVxeTable from 'components/CommonVxeTable'
import { detailTableConfig } from './config/config'

export default {
  mixins: [systemManagementMixin],
  components: {
    CommonVxeTable,
  },
  data () {
    return {
      showTip: false,
      tableData: [],
      applyTypeDesc: '',
      detailsVisible: false, //审批详情dialog
      treeLoading: false,
      detailsTree: [],
      handleStatus: 0, //0-审批中，1-部分同意，2-同意，3-拒绝，4-撤销
      applyType: null,
      detailTableConfig,
    }
  },
  created () {
    this.queryUserList()
  },
  mounted () {
    this.$EventBus.$on('refreshUserList', this.queryUserList)
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshUserList')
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
        case '1':
          assignName = 'assignRoles'
          break
        case '2':
          assignName = 'assignParams'
          break
        case '3':
          assignName = 'assignResource'
          break
        default:
          break
      }
      this.selectEventAction(params, assignName, false)
    },
    /**
     * 查看申请详情
     */
    async showDetails (row) {
      this.detailsVisible = true
      this.detailTableConfig.loading = true
      this.detailTableConfig.tableData = []
      this.handleStatus = row.handleStatus
      this.applyType = row.applyType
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
          this.detailsTree = result.allRoles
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
          this.detailsTree = result.allParams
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
          this.detailsTree = result.allResource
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
      this.detailTableConfig.loading = false
    },
    /**
     * 获取表格数据
     */
    async queryUserList () {
      const promise = await PermissionModel.queryUserList()
      this.tableData = promise.data.info?.records
    },
    /**
     * 处理申请
     */
    async revokeApply (row) {
      if (row.handleStatus !== 0) return
      const promise = await PermissionModel.cancelApply(row.id)
      if (promise.data.status) {
        this.$message.success('撤销成功')
        await this.queryUserList()
        /* 更新权限申请中的禁用状态 */
        this.$EventBus.$emit('handleRevoke', row.applyType)
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.application-record-pane {
  height: calc(100vh - 122px);
  background-color: pink;

  .approval-details {
    ::v-deep .el-dialog {
      max-width: 700px;
    }
    .dialog-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 20px;
    }

    ::v-deep .el-dialog__body {
      height: 500px;
      padding: 10px 30px 20px !important;
    }

    ::v-deep .el-textarea__inner {
      margin-top: 20px;
      max-height: 52px;
    }
  }
}
</style>
