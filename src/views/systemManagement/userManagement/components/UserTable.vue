<template>
  <div class="user-list">
    <div class="user-list__toolbar">
      <div class="user-list__toolbar-left">
        <span>昵称：</span>
        <el-input
          placeholder="昵称查询"
          prefix-icon="el-icon-search"
          @input="getAllUserByConditions"
          v-model="filterValue"
          clearable
          >
        </el-input>
        <span>状态：</span>
         <el-select v-model="statusValue" @change="selectChangeAction">
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
        <span>角色：</span>
        <el-cascader
          v-model="roleValue"
          placeholder="角色过滤"
          :options="roleOptions"
          collapse-tags
          :props="{ multiple: true }"
          clearable
          @change="selectChangeAction"
        >
        </el-cascader>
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
      :loading="loading"
      :row-class-name="getRowClassName"
      :height="getHeight"
      :row-config="{ isHover: true, useKey: true, height: 80 }"
      :data="userList"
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
      <vxe-column title="角色" width="200">
        <template #default="{ row }">
          <div class="role-tag">
            <el-tag
              v-for="(roleName, index) in getRoleNames(row.roleNames,row.id)"
              :key="index"
              type="primary"
              style="margin: 0 3px 3px 0px"
            ><span>{{ roleName }}</span>
            </el-tag>
          </div>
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
            @confirm="userLogout(row)"
          >
            <el-button slot="reference" type="danger">注销</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import RoleModel from 'api/sat-basic/RoleModel'
import UserModel from 'api/sat-basic/UserModel'
import PermissionModel from 'api/sat-basic/PermissionModel'

export default {
  data () {
    return {
      loading: false,
      /* 昵称过滤值 */
      filterValue: '',
      /* 状态过滤值 */
      statusValue: '',
      /* 角色过滤值 */
      roleValue: [],
      timer: null,
      /* 状态可选 */
      statusOptions: [
        {
          value: '',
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
      /* 角色可选 */
      roleOptions: [],
      /* 用户列表 */
      userList: [],
      /* 所有用户权限申请列表 */
      allUserApplyList: [],
      /* 待审批列表 */
      pendingApprovalList: [],
    }
  },
  created() {
    this.queryUserApplyPermissionList()
    this.getAllUserInfos()
    this.getRoleSatelliteList()
  },
  mounted() {
    this.$EventBus.$on('refreshUserInfo', () => {
      this.getAllUserByConditions()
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
    /**
     * 获取角色卫星列表
     */
    async getRoleSatelliteList() {
      let promise = await RoleModel.getRoleSatelliteList()
      if (promise.data.status) {
        this.roleOptions = this.$arrayUtil.filterEmptyChildren(promise.data.info)
      }
    },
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
     * 昵称过滤防抖
     */
    getAllUserByConditions() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        const leafRoleIds = this.roleValue.map(e => {
          return e[e.length -1]
        })
        const filterParams = {
          nickname: this.filterValue,
          status: this.statusValue,
          roleIds: leafRoleIds,
        }
        this.getAllUserInfos(filterParams)
      }, 300)
    },
    /**
     * 选择框事件，角色或状态发生变化时，查询用户
     */
    async selectChangeAction() {
      const leafRoleIds = this.roleValue.map(e => {
        return e[e.length -1]
      })
      const filterParams = {
        nickname: this.filterValue,
        status: this.statusValue,
        roleIds: leafRoleIds,
      }
      await this.getAllUserInfos(filterParams)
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
    async getAllUserInfos(filterParams = {}) {
      this.loading = true
      let params = Object.assign({
        size: 5000,
        current: 1
      }, filterParams)
      let promise = await UserModel.getAllUserInfos(params)
      this.loading = false
      if (!promise.data.status) return
      this.userList = promise.data.info.records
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
    async userLogout(row) {
      let promise = await UserModel.userLogout(row.id)
      if (promise.data.status) {
        row.onLine = false
        this.$message.success('注销成功!')
      }
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 131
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
    height: 68px;
    margin-bottom: 3px;
    background-color: #fff;
    &-left {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      color: #555;
      span:nth-child(n+2) {
        margin-left: 20px;
      }
      ::v-deep .el-input {
        width: 207px;
      }
      ::v-deep .el-cascader {
        .el-input {
          width: 237px;
        }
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
  .role-tag {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    height: 80px;
    overflow-y: auto;
  }
  ::v-deep .vxe-buttons--wrapper {
    display: flex;
    align-items: center;
    padding: 0 50px;
    .vxe-input {
      width: 230px;
      margin-right: 100px;
    }
  }

  ::v-deep .row-green {
    background-color: #00ff0024 !important;
  }

  ::v-deep .row-red {
    background-color: #ff000024 !important;
  }

  ::v-deep .row-yellow {
    background-color: #ffff0024 !important;
  }
}
</style>
