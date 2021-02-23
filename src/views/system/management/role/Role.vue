<template>
  <div>
    <u-table :data="roleTable.data"
             v-loading.body="this.roleTable.isLoading" element-loading-text="拼命加载中"
             :border="false" fit highlight-current-row stripe beautifyTable>
      <!-- 序号 -->
      <u-table-column align="center" label="序号" type="index" width="70"/>
      <!-- 角色 -->
      <u-table-column align="center" label="角色" prop="roleName" width="260"/>
      <!-- 角色描述 -->
      <u-table-column label="角色描述" prop="roleDesc"/>
      <!-- 角色对应的用户 -->
      <u-table-column align="center" label="用户" width="160">
        <template slot-scope="scope">
          <div v-for="user in scope.row.userList" :key="user.id">
            <div v-text="user.nickname" class="role__role-user"/>
          </div>
        </template>
      </u-table-column>
      <!-- 权限&菜单管理 -->
      <u-table-column align="center" label="管理" width="260">
        <template slot-scope="scope">
          <div>
            <el-button type="primary" @click="showUpdate(scope.$index)">修改</el-button>
            <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info"
                           iconColor="red" title="是否确定删除该角色？" @confirm="removeRole(scope.$index)">
              <el-button type="danger" slot="reference" style="margin-left: 12px">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </u-table-column>
    </u-table>

    <!-- 修改/添加悬浮框,Dialog每次关闭即销毁，免去“折叠Tree”和“清除已选中项”操作(直接重新渲染Tree更快) -->
    <EditDialog v-if="editDialog.isVisible" :visible="editDialog.isVisible" ref="editDialog"/>

    <!-- 添加角色 -->
    <div class="role__operation-container animate__animated animate__wobble">
      <el-button type="primary" icon="el-icon-save-batch" circle @click="showCreate"/>
    </div>
  </div>
</template>
<script>
import RoleModel from 'api/RoleModel'
import EditDialog from './component/EditDialog'

export default {
  components: { EditDialog },
  data () {
    return {
      roleTable: {
        data: [], // 表格数据
        isLoading: true // 是否正在查询数据
      },
      editDialog: {
        isVisible: false
      }
    }
  },
  mounted () {
    this.getAllRoleInfos()
  },
  methods: {
    async getAllRoleInfos () {
      this.roleTable.isLoading = true
      this.roleTable.data = []
      let promise = await RoleModel.getAllRoleInfos()
      this.roleTable.data = promise.data.info
      this.roleTable.isLoading = false
    },
    async removeRole ($index) {
      debugger
      let role = this.roleTable.data[$index]
      let promise = await RoleModel.removeRole(role.id)
      if (promise.data.status) {
        this.$toastUtil.showMessage('已成功删除该角色', 'success', 5000)
        await this.getAllRoleInfos()
      }
    },
    showCreate () {
      this.editDialog.isVisible = true
      this.$nextTick(() => {
        this.$refs.editDialog.showCreate()
      })
    },
    showUpdate ($index) {
      this.editDialog.isVisible = true
      this.$nextTick(() => {
        let role = this.roleTable.data[$index]
        this.$refs.editDialog.showUpdate(role)
      })
    },
    onCloseEditDialog () {
      this.editDialog.isVisible = false
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.role {
  &__role-user {
    display: inline-block;
    vertical-align: middle;
  }

  /* 右下角操作按钮区 */
  &__operation-container {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 10px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: 6px !important;
      /* 批量添加按钮 */
      .el-icon-save-batch {
        background: url("../../../../icons/png/save.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: 26px;
          visibility: hidden;
        }
      }
    }
  }
}
</style>
