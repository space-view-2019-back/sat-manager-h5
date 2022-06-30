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
          }}</el-tag>
        </template>
      </vxe-column>
      <vxe-column title="操作" min-width="80">
        <template #default="{ row }">
          <el-button type="text" @click="handleApply(row)">{{
            row.handleStatus === 0 ? '审批' : '查看'
          }}</el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 审批详情 -->
    <el-dialog
      width="50%"
      class="approval-details"
      :title="applyTypeDesc"
      :close-on-click-modal="false"
      :visible.sync="innerVisible"
      append-to-body
    >
      <vxe-table
        ref="detailsRef"
        class="vxe-table-param"
        show-overflow
        resizable
        border="inner"
        height="400px"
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
          checkMethod: canCheckOrNot,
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
      <el-form>
        <el-form-item label="备注" required>
          <el-input type="textarea" :rows="1" placeholder="备注" v-model="applyInfo.description">
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer" v-if="handleStatus === 0">
        <div>
          <span style="color: #409eff">{{ getApprovedRatio }}</span>
          <el-checkbox v-model="checkedAll" style="margin-left: 10px">全选</el-checkbox>
        </div>
        <div>
          <el-button @click="handlePermission(false)" type="danger" :disabled="handleStatus !== 0"
            >拒绝</el-button
          >
          <el-button @click="handlePermission(true)" type="primary" :disabled="handleStatus !== 0"
            >确定</el-button
          >
        </div>
      </div>
    </el-dialog>
  </el-dialog>
</template>
<script>
import systemManagement from '@/mixins/systemManagement'
import PermissionModel from 'api/sat-user/PermissionModel'

export default {
  mixins: [systemManagement],
  data() {
    return {
      visible: false,
      applyList: [],
      innerVisible: false, //审批详情dialog
      allRoles: [],
      assignRoles: [],
      allParams: [],
      assignParams: [],
      allResource: [],
      assignResource: [],
      treeLoading: false,
      detailsTree: [],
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
    }
  },
  mounted() {
    this.$EventBus.$on('showPermListDialog', (allUserApplyList) => {
      this.visible = true
      this.applyList = allUserApplyList
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showPermListDialog')
  },
  computed: {
    getApprovedRatio() {
      return this.approved + ' / ' + this.allApprove
    },
  },
  watch: {
    checkedAll(isAll) {
      if (isAll) {
        let list = this.getAllApprove(isAll)
        this.approved = this.allApprove
        this.$refs.detailsRef.setCheckboxRow(list, true)
      } else {
        let list = this.getAllApprove(isAll)
        this.approved = 0
        this.$refs.detailsRef.setCheckboxRow(list, false)
      }
    },
  },
  methods: {
    /**
     * 获取所有待批准
     */
    getAllApprove(isAll) {
      let list = []
      this.detailsTree.forEach((item) => {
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
    getApproved() {
      let list = []
      this.detailsTree.forEach((item) => {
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
    setApplyAndRejectList() {
      let applyList = []
      let rejectList = []
      this.detailsTree.forEach((item) => {
        if (item.status === 1 && item.id.includes('_')) {
          if (item.editStatus === 1) {
            applyList.push(item.aliasId)
          } else {
            rejectList.push(item.aliasId)
          }
        }
      })
      this.applyInfo.applyList = applyList
      this.applyInfo.rejectList = rejectList
    },
    /**
     * 处理申请, 查看申请详情
     */
    async handleApply(row) {
      this.innerVisible = true
      this.treeLoading = true
      this.detailsTree = []
      this.handleStatus = row.handleStatus
      this.applyType = row.applyType
      this.applyInfo.description = row.handleDesc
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
      this.applyInfo.applyId = row.id
      this.getAllApprove()
      this.getApproved()
      this.treeLoading = false
    },

    /**
     * 通过审批
     * status:2全部通过; 1部分通过; 3拒绝
     */
    async handlePermission(isApproval) {
      if (!this.applyInfo.description) {
        this.$message.warning('请填写备注信息')
        return
      }
      if (isApproval) {
        this.setApplyAndRejectList()
        if (this.approved === this.allApprove && this.approved) {
          this.applyInfo.status = 2
        } else if (this.approved < this.allApprove && this.approved) {
          this.applyInfo.status = 1
        } else {
          this.applyInfo.status = 3
        }
        console.log(this.applyInfo)

        const promise = await PermissionModel.applyPermission(this.applyInfo)
        if (promise.data.status) {
          this.$message.success('状态更新成功')
          this.innerVisible = false
          this.$EventBus.$emit('refreshQueryAllUserList')
        }
      } else {
        this.applyInfo.status = 3
        const promise = await PermissionModel.applyPermission(this.applyInfo)
        if (promise.data.status) {
          this.$message.success('状态更新成功')
          this.innerVisible = false
          this.$EventBus.$emit('refreshQueryAllUserList')
        }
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
      this.getApproved()
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.permission-approval-dialog__main-container {
  /deep/.el-dialog {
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
  /deep/.el-dialog__body {
    height: 500px;
    padding: 10px 30px 20px !important;
  }
  /deep/.el-textarea__inner {
    margin-top: 20px;
    max-height: 52px;
  }
}
</style>
