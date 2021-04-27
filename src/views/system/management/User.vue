<template>
  <div>
    <!-- 全部用户信息显示 -->
    <u-table :data="tableData"
             element-loading-text="拼命加载中"
             v-loading.body="isTableLoading"
             :border="false"
             fit
             highlight-current-row
             stripe
             beautifyTable>
      <u-table-column align="center"
                      label="序号"
                      type="index"
                      width="70" />
      <u-table-column align="center"
                      label="头像"
                      prop="avatar"
                      width="130">
        <template slot-scope="scope">
          <el-avatar class="user__avatar"
                     shape="square"
                     :size="60"
                     v-text="scope.row.nickname" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="用户名"
                      prop="userCode"
                      width="160" />
      <u-table-column align="center"
                      label="昵称"
                      prop="nickname"
                      width="140" />
      <u-table-column align="center"
                      label="手机号"
                      prop="mobile"
                      width="160" />
      <u-table-column align="center"
                      label="角色">
        <template slot-scope="scope">
          <el-tag v-for="role in scope.row.roleList"
                  v-text="role.roleName"
                  :key="role.id"
                  type="primary"
                  style="margin-left: 3px">
          </el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="管理"
                      width="280">
        <template slot-scope="scope">
          <el-button type="primary"
                     @click="showUpdate(scope.$index)">修改</el-button>
          <el-popconfirm confirmButtonText='确认'
                         cancelButtonText='取消'
                         icon="el-icon-info"
                         iconColor="red"
                         title="是否确定删除该用户？"
                         @confirm="removeUser(scope.$index)">
            <el-button type="danger"
                       slot="reference"
                       style="margin-left: 8px">删除</el-button>
          </el-popconfirm>
          <el-button v-if="scope.row.status"
                     style="margin-left: 8px"
                     type="warning"
                     @click="toggleUserStatus(scope.$index)">禁用
          </el-button>
          <el-button v-else
                     style="margin-left: 8px"
                     type="success"
                     @click="toggleUserStatus(scope.$index)">启用
          </el-button>
        </template>
      </u-table-column>
    </u-table>

    <el-dialog class="user__edit-dialog"
               :title="textMap[dialogStatus]"
               :visible.sync="dialogFormVisible"
               :close-on-click-modal=false>
      <el-form label-position="right"
               label-width="80px"
               style='width: 300px; margin-left:50px;'>
        <el-form-item class="user__edit-avatar-item">
          <el-avatar v-show="tempUser.nickname"
                     v-text="tempUser.nickname"
                     class="user__avatar"
                     shape="square"
                     :size="60" />
        </el-form-item>
        <el-form-item label="用户名"
                      required>
          <el-input type="text"
                    v-model="tempUser.userCode"
                    :disabled="dialogStatus ==='update'">
          </el-input>
        </el-form-item>
        <el-form-item label="昵称"
                      required>
          <el-input type="text"
                    v-model="tempUser.nickname">
          </el-input>
        </el-form-item>
        <el-form-item label="手机号"
                      required>
          <el-input type="text"
                    v-model="tempUser.mobile">
          </el-input>
        </el-form-item>
        <el-form-item :label="dialogStatus === 'create'?'密码':'新密码'"
                      :required="dialogStatus === 'create'">
          <el-input show-password
                    v-model="tempUser.password"
                    :placeholder="dialogStatus === 'create'?'':'不填则表示不修改'">
          </el-input>
        </el-form-item>
        <el-form-item label="角色"
                      required>
          <el-select v-model="tempUser.roleIds"
                     placeholder="请选择用户角色"
                     multiple
                     clearable>
            <el-option v-for="role in roles"
                       :key="role.id"
                       :label="role.roleName"
                       :value="role.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button v-if="dialogStatus === 'create'"
                   type="success"
                   @click="createOrUpdateUser">创 建</el-button>
        <el-button v-else
                   type="primary"
                   @click="createOrUpdateUser">修 改</el-button>
      </div>
    </el-dialog>

    <CornerButton :icons="['/png/save.png']"
                  :click-event-names="['showCreate']" />
  </div>
</template>

<script>
import UserModel from 'api/UserModel'
import RoleModel from 'api/RoleModel'
import CornerButton from 'components/CornerButton'

export default {
  components: { CornerButton },
  data () {
    return {
      tableData: [], // 表格的数据
      roles: [], // 角色列表
      isTableLoading: false, // 数据加载等待动画
      dialogStatus: 'create',
      dialogFormVisible: false,
      textMap: {
        update: '编辑用户',
        create: '新建用户'
      },
      tempUser: {
        id: null,
        userCode: null,
        nickname: null,
        password: null,
        mobile: null,
        avatar: null,
        roleIds: [],
        status: null
      }
    }
  },
  mounted () {
    this.getAllUserInfos()
    this.getAllRoles()
  },
  methods: {
    async getAllUserInfos () {
      this.tableData = []
      let promise = await UserModel.getAllUserInfos()
      this.tableData = promise.data.info
    },
    async getAllRoles () {
      this.roles = []
      let promise = await RoleModel.getAllRoles()
      this.roles = promise.data.info
    },
    showCreate () {
      /* 清空temp信息 */
      this.resetTempUser()
      /* 显示新增对话框 */
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
    },
    showUpdate ($index) {
      let user = this.tableData[$index]
      let { id, userCode, nickname, mobile, avatar, roleIdList } = user
      this.setTempUser(id, userCode, nickname, null, mobile, avatar, roleIdList, null)
      this.dialogStatus = 'update'
      this.dialogFormVisible = true
    },
    async createOrUpdateUser () {
      let { id, userCode, nickname, mobile, password, avatar, roleIds } = this.tempUser
      let promise = await UserModel.createOrUpdateUser(id, userCode, nickname, password, mobile, avatar, roleIds)
      let data = promise.data
      let status = data.status
      this.dialogFormVisible = false
      this.$toastUtil.showMessage(`${this.textMap[this.dialogStatus]}${status ? '成功' : `失败,原因:${data.msg}`}`, status ? 'success' : 'error')
      await this.getAllUserInfos()
    },
    async removeUser ($index) {
      let user = this.tableData[$index]
      let promise = await UserModel.removeUser(user.id)
      if (promise.data.status) {
        this.$toastUtil.showMessage('删除用户成功', 'success')
        await this.getAllUserInfos()
      }
    },
    async toggleUserStatus ($index) {
      let user = this.tableData[$index]
      let { id, status } = user
      let promise = await UserModel.createOrUpdateUser(id, null, null, null, null, null, null, !status)
      if (promise.data.status) {
        this.$toastUtil.showMessage(`用户${status ? '禁用' : '启用'}成功`, 'success')
        await this.getAllUserInfos()
      }
    },
    setTempUser (id, userCode, nickname, password, mobile, avatar, roleIds, status) {
      if (!Array.isArray(roleIds)) {
        this.$toastUtil.showMessage('传入的roleIds必须要为数组!', 'error')
        return
      }
      this.tempUser.id = id
      this.tempUser.userCode = userCode
      this.tempUser.nickname = nickname
      this.tempUser.password = password
      this.tempUser.mobile = mobile
      this.tempUser.avatar = avatar
      this.tempUser.roleIds = roleIds
      this.tempUser.status = status
    },
    resetTempUser () {
      this.tempUser.id = null
      this.tempUser.userCode = null
      this.tempUser.nickname = null
      this.tempUser.password = null
      this.tempUser.mobile = null
      this.tempUser.avatar = null
      this.tempUser.roleIds = []
      this.tempUser.status = null
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.user {
  &__edit-dialog {
    /* item label样式 */
    .el-form-item__label {
      font-weight: bold;
    }

    /* 编辑页面的用户头像 */
    .user__edit-avatar-item {
      display: flex;
      justify-content: center;
      margin-left: -30px;
    }
  }

  &__avatar {
    background-color: #3e7eff !important;
    font-size: 15px;
    border-radius: 20%;
  }
}
</style>
