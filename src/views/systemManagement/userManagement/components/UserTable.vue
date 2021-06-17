<template>
  <u-table ref="userTable" :height="getTableHeight" show-body-overflow="tooltip"
           :border="false" fit stripe beautifyTable :data-changes-scroll-top="false">
    <u-table-column align="center" type="index" label="序号" width="70"/>
    <u-table-column align="center" label="头像" min-width="120">
      <template slot-scope="scope">
        <el-avatar class="user-management-user-table__avatar" shape="square" :size="60" v-text="scope.row.nickname"/>
      </template>
    </u-table-column>
    <u-table-column align="center" label="用户名" prop="username" min-width="160"/>
    <u-table-column align="center" label="昵称" prop="nickname" min-width="140"/>
    <u-table-column align="center" label="手机号" prop="mobile" min-width="160"/>
    <u-table-column align="center" label="角色" min-width="90">
      <template slot-scope="scope">
        <el-tag v-for="role in scope.row.roleList" v-text="role.roleName"
                :key="role.id" type="primary" style="margin-left: 3px">
        </el-tag>
      </template>
    </u-table-column>
    <u-table-column align="center" label="管理" min-width="220">
      <template slot-scope="{row}">
        <div class="user-management-user-table__operation-container">
          <el-button type="primary" @click="showModifyDialog('modify',row)">修改
          </el-button>

          <!-- 切换用户状态 -->
          <el-button v-if="row.status" type="warning" @click="toggleUserStatus(row.id)">禁用
          </el-button>
          <el-button v-else type="success" @click="toggleUserStatus(row.id)">启用
          </el-button>
        </div>
      </template>
    </u-table-column>
  </u-table>
</template>

<script>
import UserModel from 'api/sat-user/UserModel'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {},
  data () {
    return {
      table: {
        data: []
      }
    }
  },
  mounted () {
    this.getAllUserInfos()
    this.$EventBus.$on('refreshUserInfo', () => {
      this.getAllUserInfos()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshUserInfo')
  },
  methods: {
    /**
     * 获取所有的用户信息
     */
    async getAllUserInfos () {
      let promise = await UserModel.getAllUserInfos()
      this.$refs.userTable.reloadData(promise.data.info)
    },
    /**
     * 切换用户状态
     */
    async toggleUserStatus (userId) {
      let promise = await UserModel.toggleUserStatus(userId)
      if (promise.status) {
        this.$toastUtil.showMessage('用户状态切换成功！', 'success')
        await this.getAllUserInfos()
      }
    },
    /**
     * 显示用户编辑框
     */
    showModifyDialog (mode, userInfo) {
      this.$EventBus.$emit('showModifyDialog', mode, userInfo)
    }
  },
  computed: {
    getTableHeight () {
      let routerViewHeight = document.getElementsByClassName('el-main')[0].offsetHeight
      return routerViewHeight - 20
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.user-management-user-table {
  &__avatar {
    background-color: #3e7eff !important;
    font-size: 15px !important;
    border-radius: 20% !important;
  }

  &__operation-container {
    .el-button {
      margin-right: 8px;
    }
  }
}
</style>
