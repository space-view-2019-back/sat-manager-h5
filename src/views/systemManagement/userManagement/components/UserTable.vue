<template>
  <div class="user-list">
    <div class="user-list__toolbar">
      <div class="user-list__toolbar-left">
        <span>昵称：</span>
        <vxe-input
          v-model="filterValue"
          type="search"
          @keyup="searchEvent"
        ></vxe-input>
        <span>状态：</span>
        <vxe-select v-model="statusValue" @change="searchEvent">
          <vxe-option
            v-for="item in statusOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          ></vxe-option>
        </vxe-select>
      </div>
      <div class="user-list__toolbar-right">
        <el-button type="primary" @click="showCreateDialog('create')"
          >添加用户</el-button
        >
        <el-badge
          v-if="pendingApprovalList.length"
          :value="pendingApprovalList.length"
          class="el-badge-item"
        >
          <el-button type="primary" @click="showPermListDialog(true)"
            >权限审批</el-button
          >
        </el-badge>
        <el-button type="primary" @click="showPermListDialog(true)" v-else
          >权限审批</el-button
        >
      </div>
    </div>
    <vxe-table
      show-overflow
      ref="userListTableRef"
      stripe
      align="center"
      :row-class-name="getRowClassName"
      :height="getHeight"
      :row-config="{ isHover: true, height: 80 }"
      :data="list"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq" title="序号"></vxe-column>
      <vxe-column title="头像">
        <template #default="{ row }">
          <el-avatar
            class="user-management-user-table__avatar"
            shape="square"
            :size="60"
            v-text="row.nickname"
          />
        </template>
      </vxe-column>
      <vxe-column field="username" title="用户名"></vxe-column>
      <vxe-column field="nickname" title="昵称"></vxe-column>
      <vxe-column field="department" title="部门"></vxe-column>
      <vxe-column field="position" title="职位"></vxe-column>
      <vxe-column field="mobile" title="手机号"></vxe-column>
      <vxe-column field="telephone" title="座机号"></vxe-column>
      <vxe-column title="角色" min-width="90">
        <template #default="{ row }">
          <el-tag
            v-for="(roleName, index) in getRoleNames(row.roleNames)"
            v-text="roleName"
            :key="index"
            type="primary"
            style="margin-left: 3px"
          >
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="在线状态">
        <template #default="{ row }">
          <el-tag :type=" row.onLine ? '' : 'info'">{{ row.onLine? '在线' : '离线'}}</el-tag>
        </template>
      </vxe-column>
      <vxe-column title="管理" min-width="200">
        <template #default="{ row }">
          <el-button type="primary" @click="showModifyDialog('modify', row)"
            >修改</el-button
          >
          <el-dropdown @command="changeUserStatus($event, row)" trigger="click">
            <el-button :type="getType(row)">
              {{ getButtonStatus(row)
              }}<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="item in getStatusOptions(row.status)"
                :command="item.value"
                :key="item.value"
                >{{ item.label }}</el-dropdown-item
              >
            </el-dropdown-menu>
          </el-dropdown>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认注销此用户?"
            @confirm="userLogout(row.id)"
          >
            <el-button slot="reference" type="danger">注销</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import PermissionModel from 'api/sat-basic/PermissionModel'
import XEUtils from 'xe-utils'

export default {
  data () {
    return {
      list: [],
      //防抖计时器
      filterValue: '',
      statusValue: '5',
      roleFilters: [],
      timer: null,
      statusOptions: [
        {
          value: '5',
          label: '所有用户',
        },
        {
          value: '1',
          label: '正常',
        },
        {
          value: '0',
          label: '禁用',
        },
        {
          value: '2',
          label: '审核中',
        },
        {
          value: '3',
          label: '风险',
        },
      ],
      tableData: [],
      allUserApplyList: [], //所有用户权限申请列表
      pendingApprovalList: [], //待审批列表
    }
  },
  created() {
    this.queryUserApplyPermissionList()
  },
  mounted() {
    this.$nextTick(() => {
      this.getAllUserInfos()
      this.searchEvent()
    })
    this.$EventBus.$on('refreshUserInfo', () => {
      this.getAllUserInfos()
    })
    this.$EventBus.$on('refreshQueryAllUserList', (isVisible = true) => {
      this.showPermListDialog(isVisible)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('refreshUserInfo')
    this.$EventBus.$off('refreshQueryAllUserList')
  },
  methods: {
    /* 获取所有的角色信息 */
    // async getAllRoleInfos() {
    //   let promise = await RoleModel.getRoleListByPage()
    //   this.roleFilters = promise.data.info.records.map((item) => {
    //     return { label: item.name, value: item.name }
    //   })
    // },
    /**
     * 获取用户可选状态
     */
    getStatusOptions(status) {
      let statusOptions = this.statusOptions.slice(1)
      if (status !== 2) {
        statusOptions.splice(2, 1)
        return statusOptions
      } else {
        return statusOptions
      }
      
    },
    /**
     * roleNames转成数组
     * @param {String} roleNames
     */
    getRoleNames(roleNames) {
      return roleNames?.split(',')
    },
    /**
     * 表格筛选防抖
     */
    searchEvent() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.searchByNicknameOrStatus()
      }, 300)
    },
    /**
     * 表格筛选
     */
    searchByNicknameOrStatus() {
      const filterName = XEUtils.toValueString(this.filterValue)
        .trim()
        .toLowerCase()
      const status = XEUtils.toValueString(this.statusValue)
      if (filterName || status !== '5') {
        const rest = this.tableData.filter((item) => {
          if (status === '5') {
            return item['nickname'].toLowerCase().includes(filterName)
          } else {
            return (
              item['nickname'].toLowerCase().includes(filterName) &&
              item['status'] == status
            )
          }
        })
        this.list = rest
      } else {
        this.list = this.tableData
      }
    },
    /**
     * 获取行样式
     */
    getRowClassName({ row }) {
      switch (row.status) {
        case 0:
          return 'row-yellow'
        case 2:
          return 'row-green'
        case 3:
          return 'row-red'
        default:
          return ''
      }
    },
    /**
     * 获取按钮风格
     */
    getType(row) {
      switch (row.status) {
        case 0:
          return 'warning'
        case 1:
          return 'success'
        case 2:
          return 'info'
        case 3:
          return 'danger'
        default:
          return ''
      }
    },
    /**
     * 获取按钮状态
     */
    getButtonStatus(row) {
      switch (row.status) {
        case 0:
          return '禁用'
        case 1:
          return '正常'
        case 2:
          return '审核中'
        case 3:
          return '风险'
        default:
          return ''
      }
    },
    /**
     * 获取所有的用户信息
     */
    async getAllUserInfos() {
      let {
        data: {
          info: { records },
        },
      } = await UserModel.getAllUserInfos()
      this.tableData = records || []
      this.$refs.userListTableRef.loadData(records || [])
    },
    /**
     * 角色筛选
     */
    filterRoleMethod({ value, row }) {
      return row.roleNames?.split(',').indexOf(value) > -1
    },
    /**
     * 添加或修改用户
     * @param {'create'|'modify'} mode
     */
    /* 显示用户编辑框 */
    showModifyDialog(mode, userInfo) {
      this.$EventBus.$emit('showModifyDialog', mode, userInfo)
    },
    showCreateDialog(mode) {
      this.$EventBus.$emit('showCreateDialog', mode)
    },
    /**
     * 切换用户状态
     */
    async changeUserStatus(status, row) {
      if (status === row.status) return
      const promise = await UserModel.toggleUserStatus({
        userId: row.id,
        status,
      })
      if (promise.data.status) {
        this.$toastUtil.showMessage('状态修改成功!', 'success')
        this.getAllUserInfos()
      }
    },
    /**
     * 获取权限申请列表_管理员
     */
    async queryUserApplyPermissionList() {
      const promise = await PermissionModel.queryUserApplyPermissionList()
      this.allUserApplyList = promise.data.info?.records
      this.pendingApprovalList = this.allUserApplyList.filter((item) => {
        return item.handleStatus === 0
      })
    },
    /**
     * 展示权限申请列表对话框
     */
    async showPermListDialog(isVisible) {
      await this.queryUserApplyPermissionList()
      this.$EventBus.$emit('showPermListDialog', this.allUserApplyList, isVisible)
    },
    /**
     * 注销用户
     */
    async userLogout(userId) {
      let promise = await UserModel.userLogout(userId)
      if (promise.data.status) {
        this.$message.success('注销成功!')
      }
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 122
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.user-list {
  &__toolbar {
    display: flex;
    align-items: center;
    padding: 0 50px;
    height: 58px;
    margin-bottom: 3px;
    background-color: #fff;
    &-left {
      flex: 1;
      display: flex;
      align-items: center;
      span:nth-child(3) {
        margin-left: 20px;
      }
    }
    &-right {
      flex: 1;
      display: flex;
      justify-content: flex-end;
      .el-button {
        background-color: #169bd5;
        border: none;
        &:hover {
          background-color: #3dacdb;
        }
      }
      .el-badge {
        margin-left: 20px;
        .el-badge-item {
          margin-top: 10px;
          margin-right: 40px;
        }
      }
    }
  }
  .el-dropdown {
    margin: 0 4px;
  }
  .user-management-user-table__avatar {
    background-color: #3e7eff !important;
    font-size: 15px !important;
    border-radius: 20% !important;
  }
  /deep/.vxe-buttons--wrapper {
    display: flex;
    align-items: center;
    padding: 0 50px;
    .vxe-input {
      width: 230px;
      margin-right: 100px;
    }
  }

  /deep/.row-green {
    background-color: #00ff0024 !important;
  }

  /deep/.row-red {
    background-color: #ff000024 !important;
  }

  /deep/.row-yellow {
    background-color: #ffff0024 !important;
  }
}
</style>
