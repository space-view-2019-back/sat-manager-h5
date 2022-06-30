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
          }}</el-tag>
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
              >撤回</el-button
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
      :visible.sync="visible"
    >
      <vxe-table
        ref="detailsRef"
        class="vxe-table-param"
        show-overflow
        resizable
        border="inner"
        max-height="450px"
        :loading="treeLoading"
        :scroll-y="{ gt: 20 }"
        :tree-config="{
          transform: true,
          keyField: 'id',
        }"
        :data="detailsTree"
        :checkbox-config="{
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
          checkMethod: () => {
            return false
          },
        }"
        @checkbox-change="selectEvent"
      >
        <vxe-column type="checkbox" title="参数名" tree-node></vxe-column>
        <vxe-column title="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getApplyTagType(row.status)">{{
              getApplyStatusLabel(row.status)
            }}</el-tag>
          </template>
        </vxe-column>
        <vxe-column title="编辑状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.editStatus)">{{ getStatusLabel(row.editStatus) }}</el-tag>
          </template>
        </vxe-column>
      </vxe-table>
    </el-dialog>
  </div>
</template>

<script>
import PermissionModel from 'api/sat-user/PermissionModel'
import systemManagement from '@/mixins/systemManagement'

export default {
  mixins: [systemManagement],
  data() {
    return {
      showTip: false,
      tableData: [],
      applyTypeDesc: '',
      visible: false, //审批详情dialog
      treeLoading: false,
      detailsTree: [],
      handleStatus: 0, //0-审批中，1-部分同意，2-同意，3-拒绝，4-撤销
      applyType: null,
    }
  },
  created() {
    this.queryUserList()
  },
  mounted() {
    this.$EventBus.$on('refreshUserList', this.queryUserList)
  },
  beforeDestroy() {
    this.$EventBus.$off('refreshUserList')
  },
  methods: {
    /**
     * 查看申请详情
     */
    async showDetails(row) {
      this.visible = true
      this.treeLoading = true
      this.detailsTree = []
      this.handleStatus = row.handleStatus
      this.applyType = row.applyType
      const {
        data: { gzipped, info, status },
      } = await PermissionModel.showApplyInfo({
        applyType: row.applyType,
        applyId: row.id,
      })
      let result = null
      if (!status) return
      if (!gzipped) {
        result = info
      } else if (gzipped) {
        result = JSON.parse(pakoUtil.unzip(info))
      }
      switch (row.applyType) {
        case 1:
          this.allRoles = result.allRoles
          this.assignRoles = result.assignRoles
          this.detailsTree = this.allRoles
          this.applyTypeDesc = '角色申请'
          this.$nextTick(() => {
            this.setRoleDefaultCheck('detailsRef')
          })
          break
        case 2:
          result.allParams?.forEach((item) => {
            item.checked = false
          })
          this.allParams = result.allParams
          this.assignParams = result.assignParams
          this.detailsTree = this.allParams
          this.applyTypeDesc = '卫星/参数申请'
          this.handleCheckAction(this.detailsTree, this.assignParams, 'detailsRef')
          break
        case 3:
          result.allResource?.forEach((item) => {
            item.checked = false
          })
          this.allResource = result.allResource
          this.assignResource = result.assignResource
          this.detailsTree = this.allResource
          this.applyTypeDesc = '资源申请'
          this.handleCheckAction(this.detailsTree, this.assignResource, 'detailsRef')
          break
        default:
          break
      }
      this.treeLoading = false
    },
    /**
     * 获取表格数据
     */
    async queryUserList() {
      const promise = await PermissionModel.queryUserList()
      this.tableData = promise.data.info?.records
    },
    /**
     * 处理申请
     */
    async revokeApply(row) {
      if (row.handleStatus !== 0) return
      const promise = await PermissionModel.cancelApply(row.id)
      if (promise.data.status) {
        this.$message.success('撤销成功')
        this.queryUserList()
      }
    },
    /**
     * checkbox框勾选事件
     */
    selectEvent({ checked, row }) {
      switch (this.applyType) {
        case 1:
          this.selectRoleEvent({ checked, row }, true)
          break
        case 2:
          this.selectParamsEvent({ checked, row }, true)
          break
        case 3:
          this.selectResourceEvent({ checked, row }, true)
          break
        default:
          break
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
    .dialog-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 20px;
    }
    /deep/.el-dialog__body {
      height: 500px;
      padding: 10px 30px 20px !important;
    }
    /deep/.el-textarea__inner {
      margin-top: 20px;
      max-height: 52px;
    }
  }
}
</style>
