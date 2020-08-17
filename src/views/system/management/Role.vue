<template>
  <div>
    <div>
      <el-form>
        <el-form-item>
          <el-button type="primary" @click="showCreate">添加角色</el-button>
        </el-form-item>
      </el-form>
    </div>

    <pl-table :data="roleInfo" v-loading.body="isTableLoading" element-loading-text="拼命加载中"
              border fit highlight-current-row stripe>
      <!-- 序号 -->
      <pl-table-column align="center" label="序号" type="index" width="70"></pl-table-column>
      <!-- 角色 -->
      <pl-table-column align="center" label="角色" prop="roleName" width="150"></pl-table-column>
      <!-- 角色描述 -->
      <pl-table-column label="角色描述" prop="roleDesc"></pl-table-column>
      <!-- 角色对应的用户 -->
      <pl-table-column align="center" label="用户" width="160">
        <template slot-scope="scope">
          <div v-for="user in scope.row.userList" :key="user.id">
            <div v-text="user.nickname" style="display: inline-block;vertical-align: middle;"></div>
          </div>
        </template>
      </pl-table-column>
      <!-- 权限&菜单管理 -->
      <pl-table-column align="center" label="管理" width="260">
        <template slot-scope="scope">
          <div>
            <el-button type="primary" @click="showUpdate(scope.$index)">修改</el-button>
            <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                           title="是否确定删除该角色？" @onConfirm="removeRole(scope.$index)">
              <el-button type="danger" slot="reference" style="margin-left: 12px">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </pl-table-column>
    </pl-table>

    <!-- 修改/添加悬浮框 -->
    <el-dialog class="role__edit-dialog" :title="textMap[dialogStatus]" :visible.sync="dialogFormVisible"
               @opened="onShowEditDialog">
      <el-form :model="tempRole" label-position="left" label-width="100px"
               style='margin:0 50px;'>
        <el-form-item label="角色名称" required>
          <el-input type="text" v-model="tempRole.roleName"></el-input>
        </el-form-item>
        <el-form-item label="角色描述" required>
          <el-input type="textarea" v-model="tempRole.roleDesc"></el-input>
        </el-form-item>
        <el-form-item label="菜单&权限" required>
          <div style="display: inline-block;margin-left:20px;">
            <el-tree :data="menuTree" :props="{id:'id',label:'name',children:'children'}" node-key="id"
                     ref="elTree" highlight-current show-checkbox check-on-click-node @check="onNodeCheck">
            </el-tree>
          </div>
          <p style="color:#848484;">说明:红色权限为对应菜单内的必选权限</p>
        </el-form-item>
      </el-form>

      <div slot="footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button v-if="dialogStatus=='create'" type="success" @click="createOrUpdateRole">创 建</el-button>
        <el-button v-else type="primary" @click="createOrUpdateRole">修 改</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
  import RoleModel from 'api/RoleModel'
  import MenuModel from 'api/MenuModel'

  export default {
    data () {
      return {
        tableData: [], // 表格的数据
        isTableLoading: true, // 数据加载等待动画
        dialogStatus: 'create',
        dialogFormVisible: false,
        textMap: {
          update: '编辑角色',
          create: '新建角色'
        },
        tempRole: {
          roleId: '',
          roleName: '',
          roleDesc: '',
          permissionList: []
        },
        roleInfo: [],
        menuTree: null,
        isInitialized: false
      }
    },
    mounted () {
      this.getAllRoleInfos()
      this.getMenuTree()
    },
    methods: {
      async getAllRoleInfos () {
        this.isTableLoading = true
        this.roleInfo = []
        let promise = await RoleModel.getAllRoleInfos()
        this.roleInfo = promise.data.info
        this.isTableLoading = false
      },
      async getMenuTree () {
        let promise = await MenuModel.getMenuTree()
        this.menuTree = promise.data.info
      },
      async initMenuPermissionTree () {
        /* 先根据menuTree清空所有所选项 */
        this.$refs.elTree.setCheckedKeys([])
        if (!this.isInitialized) {
          /* 初始化菜单权限 */
          let promise = await MenuModel.getMenuIdPermissionsMap()
          let menuIdPermissionsMap = promise.data.info
          for (let menuId in menuIdPermissionsMap) {
            let permissionList = menuIdPermissionsMap[menuId]
            /* 获取menuId获取对应el-tree的node */
            let node = this.$refs.elTree.getNode({ id: menuId })
            permissionList.forEach(permission => {
              this.$refs.elTree.append({
                id: `p${permission.id}`,
                name: permission.requiredPermission ? `${permission.permissionName}(必选)` : permission.permissionName
              }, node)
            })
          }
          this.isInitialized = true
        }
        this.$nextTick(() => {
          /* 选中该role拥有的权限 */
          this.checkedPermissions()
        })
      },
      checkedPermissions () {
        /* 根据角色拥有的权限，勾选el-tree中项目 */
        this.tempRole.permissionList.forEach(permission => {
          let elTreeNodeId = `p${permission.id}`
          this.$refs.elTree.setChecked(elTreeNodeId, true, false)
        })
      },
      showCreate () {
        /* 显示添加role框 */
        this.dialogStatus = 'create'
        this.dialogFormVisible = true
        /* 清空tempRole信息 */
        this.tempRole.roleId = null
        this.tempRole.roleName = ''
        this.tempRole.roleDesc = ''
        this.tempRole.permissionList = []
      },
      showUpdate ($index) {
        /* 显示编辑role框 */
        this.dialogStatus = 'update'
        this.dialogFormVisible = true
        /* 获取被编辑role信息 */
        let role = this.roleInfo[$index]
        this.tempRole.roleId = role.id
        this.tempRole.roleName = role.roleName
        this.tempRole.roleDesc = role.roleDesc
        this.tempRole.permissionList = role.permissionList
      },
      async createOrUpdateRole () {
        /* 获取授权的菜单及其对应权限 */
        let checkedChildNodes = this.$refs.elTree.getCheckedNodes(true, false)
        let checkedPermissionIds = []
        checkedChildNodes.forEach(node => {
          const id = parseInt(node.id.substr(1))
          checkedPermissionIds.push(id)
        })
        let { roleId, roleName, roleDesc } = this.tempRole
        let promise = await RoleModel.createOrUpdateRole(roleId, roleName, roleDesc, checkedPermissionIds)
        if (promise.data.status) {
          this.$prompt.showMessage(`${this.textMap[this.dialogStatus]}成功`, 'success', 5000)
          this.dialogFormVisible = false
          this.getAllRoleInfos()
        }
      },
      async removeRole ($index) {
        let role = this.roleInfo[$index]
        let promise = await RoleModel.removeRole(role.id)
        if (promise.data.status) {
          this.$prompt.showMessage('已成功删除该角色', 'success', 5000)
          this.getAllRoleInfos()
        }
      },
      onNodeCheck (currentNodeData, status) {
        let currentNodeName = currentNodeData.name
        let currentNodeId = currentNodeData.id
        let currentNode = this.$refs.elTree.getNode(currentNodeId)
        let currentNodeChecked = currentNode.checked
        if (currentNodeChecked) {
          /* 若所选项为必选项 则不判断 */
          if (currentNodeName.indexOf('必选') !== -1) {
            return
          }
          /* 判断先要选中了必选项才能选非必选项 */
          let isRequestedAllSelected = true
          let siblingNodes = currentNode.parent.childNodes
          for (let i = 0, size = siblingNodes.length; i < size; i++) {
            let sibling = siblingNodes[i]
            let nodeKey = sibling.key
            /* 跳过非权限项 */
            if (nodeKey.toString().indexOf('p') === -1) {
              continue
            }
            /* 跳过非必选项 */
            let siblingName = sibling.label
            if (siblingName.indexOf('必选') === -1) {
              continue
            }
            /* 判断兄弟节点中必选项是否选择完毕 */
            if (!sibling.checked) {
              isRequestedAllSelected = false
              break
            }
          }
          if (!isRequestedAllSelected) {
            this.$refs.elTree.setChecked(currentNodeId, false, false)
            this.$prompt.showMessage('菜单必选项未选中!!!', 'error', 3000)
          }
        } else {
          /* 若所选项为非选项 则不判断 */
          if (currentNodeName.indexOf('必选') === -1) {
            return
          }
          this.$refs.elTree.setChecked(currentNode.parent.key, false, true)
        }
      },
      onShowEditDialog () {
        /* 初始化菜单&权限el-tree */
        this.initMenuPermissionTree()
      }
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss">
  .role {
    /* 角色编辑弹框 */
    &__edit-dialog {
      /* checkbox样式 */
      .el-checkbox__input.is-checked .el-checkbox__inner {
        background-color: rgb(24, 144, 255) !important;
        border-color: rgb(24, 144, 255) !important;
      }

      /* node label样式 */
      .el-tree-node__label {
        font-size: 13px !important;
        letter-spacing: 1px;
      }

      /* item label样式 */
      .el-form-item__label {
        font-weight: bold;
      }
    }
  }
</style>
