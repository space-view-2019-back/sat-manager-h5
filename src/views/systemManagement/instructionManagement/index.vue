<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header
      class="constellation-container"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />
    <div class="page-body">
      <instruction-group :defaultPageHeight="defaultPageHeight" />
      <div class="page-body-right">
        <condition-bar />
        <instruction-table :defaultPageHeight="defaultPageHeight" />
      </div>
    </div>
    <!-- 添加/编辑分组 -->
    <add-edit-group-dialog />
    <add-instruction-dialog :userList="userList" />
    <edit-instruction-dialog :userList="userList" />
    <check-or-approve-ins-dialog />
    <export-instruction-dialog />
    <instruction-details-dialog />
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import InstructionGroup from './components/InstructionGroup'
import ConditionBar from './components/ConditionBar.vue'
import InstructionTable from './components/InstructionTable.vue'
import AddEditGroupDialog from './components/AddEditGroupDialog.vue'
import AddInstructionDialog from './components/AddInstructionDialog.vue'
import EditInstructionDialog from './components/EditInstructionDialog.vue'
import CheckOrApproveInsDialog from './components/CheckOrApproveInsDialog.vue'
import ExportInstructionDialog from './components/ExportInstructionDialog.vue'
import InstructionDetailsDialog from './components/InstructionDetailsDialog.vue'
import UserModel from 'api/sat-basic/UserModel'
import store from 'store/store'

export default {
  components: {
    PageHeader,
    InstructionGroup,
    ConditionBar,
    InstructionTable,
    AddEditGroupDialog,
    AddInstructionDialog,
    EditInstructionDialog,
    CheckOrApproveInsDialog,
    ExportInstructionDialog,
    InstructionDetailsDialog,
  },
  data() {
    return {
      defaultPageHeight: 162,
      userList: [],
    }
  },
  async created() {
    /**
     * 获取所有用户信息
     */
    const res = await UserModel.getAllUser()
    if (res.data.status) {
      let idUserMaps = Object.freeze(res.data.info) || {}
      store.commit('instructionManagement/SET_ID_USER_MAPS', idUserMaps)
      let userList = []
      Object.keys(idUserMaps).forEach((key) => {
        userList.push({
          label: res.data.info[key],
          value: key,
        })
      })
      this.userList = userList
    }
  },
  methods: {
    // 获取pager-header的高度
    onPageHeaderHeightChange(height) {
      this.defaultPageHeight = height + 182
    },
  },
  computed: {
    checkStyle() {
      return {
        '--page-header-height': this.pageHeight + 'px',
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss">
.constellation-container {
  width: 100%;
}

.display-container {
  width: 100%;
  height: calc(92vh - 100px);
  margin-top: 3px;
  border: 1px solid #ebeef5;
  background-color: #fff;
}

::v-deep .beautifyTableClass ::-webkit-scrollbar {
  height: 1px !important;
}
</style>

<style lang="scss" scoped>
.page-body {
  display: flex;
  .page-body-right {
    width: calc(100% - 230px);
  }
}
</style>
