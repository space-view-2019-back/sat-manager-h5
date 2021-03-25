<template>
  <el-dialog class="role-edit-dialog__main-container"
             :title="dialog.textMap[dialog.status]"
             :visible="visible"
             :close-on-click-modal=false
             @close="$parent.onCloseEditDialog()">
    <el-tabs v-model="activeTabName">
      <el-tab-pane label="角色信息"
                   name="角色信息">
        <el-form label-position="left"
                 label-width="100px"
                 class="role-edit-dialog__edit-form">
          <el-form-item label="角色名称"
                        required>
            <el-input type="text"
                      v-model="modifyRole.roleName" />
          </el-form-item>
          <el-form-item label="角色描述"
                        required>
            <el-input type="textarea"
                      v-model="modifyRole.roleDesc"
                      :rows="13" />
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="角色菜单"
                   name="角色菜单">
        <el-form label-position="left"
                 label-width="100px"
                 class="role-edit-dialog__edit-form">
          <el-form-item label="菜单&权限"
                        required>
            <div style="display: inline-block;margin-left:20px;">
              <el-tree :data="menuTree.data"
                       :props="{id:'id',label:'name',children:'children'}"
                       node-key="id"
                       ref="menuTree"
                       highlight-current
                       show-checkbox
                       check-on-click-node
                       @check="onMenuTreeNodeCheck">
              </el-tree>
            </div>
            <p style="color:#848484;">说明:红色权限为对应菜单内的必选权限</p>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="角色参数"
                   name="角色参数">
        <el-form label-position="left"
                 label-width="100px"
                 class="role-edit-dialog__edit-form">
          <el-form-item label="参数权限"
                        required>
            <div style="display: inline-block;margin-left:20px;">
              <el-tree :data="paramTree.data"
                       :props="{id:'id',label:'label',children:'children'}"
                       node-key="id"
                       ref="paramTree"
                       highlight-current
                       show-checkbox
                       check-on-click-node>
              </el-tree>
            </div>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
    <div slot="footer">
      <el-button @click="$parent.onCloseEditDialog()">取 消</el-button>
      <el-button v-if="dialog.status==='create'"
                 type="success"
                 @click="createOrUpdateRole">创 建</el-button>
      <el-button v-else
                 type="primary"
                 @click="createOrUpdateRole">修 改</el-button>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/RoleModel'
import MenuModel from 'api/MenuModel'
import ParamModel from 'api/ParamModel'

export default {
  name: 'RoleEditDialog',
  props: {
    visible: {
      type: Boolean
    }
  },
  data () {
    return {
      activeTabName: '角色信息', // 当前激活的Tab
      dialog: {
        status: 'create', // create or update
        textMap: { // dialog label
          update: '编辑角色',
          create: '新建角色'
        }
      },
      modifyRole: {}, // 当前修改的role
      menuTree: {
        data: null // 菜单-权限树 数据
      },
      paramTree: {
        data: null // SatName-PkgName-ParamName树
      }
    }
  },
  async mounted () {
    await this.getMenuTree()
    await this.getSatPkgParamTree()
    this.$nextTick(() => {
      /* 初始化菜单&权限el-tree */
      this.initMenuPermissionTree()
      /* 勾选用户已拥有的参数权限 */
      this.checkedParams()
    })
  },
  methods: {
    /**
     * 初始化SatPkgParamTree
     */
    async getSatPkgParamTree () {
      let promise = await ParamModel.getSatPkgParamTree()
      let respData = promise.data
      let paramTransferData = []
      for (let satelliteInfo in respData) {
        let level1 = {}
        level1.id = satelliteInfo
        level1.pid = 0
        level1.label = satelliteInfo.split('_')[1]
        level1.children = []
        for (let pkgInfo in respData[satelliteInfo]) {
          let level2 = {}
          level2.id = satelliteInfo + '_' + pkgInfo
          level2.pid = satelliteInfo
          level2.label = pkgInfo
          level2.children = []
          respData[satelliteInfo][pkgInfo].forEach(item => {
            let level3 = {}
            level3.id = item.id
            level3.pid = satelliteInfo + '_' + pkgInfo
            level3.label = item.paraCode + '_' + item.paraName
            level3.children = []
            level2.children.push(level3)
          })
          level1.children.push(level2)
        }
        paramTransferData.push(level1)
      }
      this.paramTree.data = paramTransferData
    },
    async getMenuTree () {
      let promise = await MenuModel.getMenuTree()
      this.menuTree.data = promise.data.info
    },
    async initMenuPermissionTree () {
      // 初始化菜单权限
      let promise = await MenuModel.getMenuIdPermissionsMap()
      let menuIdPermissionsMap = promise.data.info
      for (let menuId in menuIdPermissionsMap) {
        let permissionList = menuIdPermissionsMap[menuId]
        // 获取menuId获取对应el-tree的node
        let node = this.$refs.menuTree.getNode({ id: menuId })
        permissionList.forEach(permission => {
          this.$refs.menuTree.append({
            id: `p${permission.id}`,
            name: permission.requiredPermission ? `${permission.permissionName}(必选)` : permission.permissionName
          }, node)
        })
      }

      this.$nextTick(() => {
        /* 选中该role拥有的权限 */
        this.checkedPermissions()
      })
    },
    checkedPermissions () {
      /* 根据角色拥有的权限，勾选el-tree中项目 */
      this.modifyRole.permissionList.forEach(permission => {
        let elTreeNodeId = `p${permission.id}`
        this.$refs.menuTree.setChecked(elTreeNodeId, true, false)
      })
    },
    checkedParams () {
      this.$nextTick(() => {
        /* 根据角色拥有的权限，勾选el-tree中项目 */
        this.modifyRole.paramList.forEach(param => {
          this.$refs.paramTree.setChecked(param.id, true, false)
        })
      })
    },
    async createOrUpdateRole () {
      /* 获取授权的菜单及其对应权限 */
      let permissionCheckedNodes = this.$refs.menuTree.getCheckedNodes(true, false)
      let checkedPermissionIds = permissionCheckedNodes.map(node => {
        return parseInt(node.id.substr(1))
      })
      /* 获取授权的参数 */
      let paramCheckedNodes = this.$refs.paramTree.getCheckedNodes(true, false)
      let checkedParamIds = paramCheckedNodes.map(node => {
        return node.id
      })

      this.modifyRole.permissionList = []
      this.modifyRole.paramList = []
      let promise = await RoleModel.saveOrUpdate(this.modifyRole, checkedPermissionIds, checkedParamIds)
      if (promise.data.status) {
        this.$toastUtil.showMessage(`${this.dialog.textMap[this.dialog.status]}成功`, 'success', 5000)
        this.$parent.onCloseEditDialog()
        this.$parent.getAllRoleInfos()
      }
    },
    onMenuTreeNodeCheck (currentNodeData, status) {
      let currentNodeName = currentNodeData.name
      let currentNodeId = currentNodeData.id
      let currentNode = this.$refs.menuTree.getNode(currentNodeId)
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
          this.$refs.menuTree.setChecked(currentNodeId, false, false)
          this.$toastUtil.showMessage('菜单必选项未选中!!!', 'error', 3000)
        }
      } else {
        /* 若所选项为非选项 则不判断 */
        if (currentNodeName.indexOf('必选') === -1) {
          return
        }
        this.$refs.menuTree.setChecked(currentNode.parent.key, false, true)
      }
    },
    showCreate () {
      /* 显示添加role框 */
      this.dialog.status = 'create'
      /* 清空tempRole信息 */
      this.modifyRole = {}
    },
    showUpdate (role) {
      /* 显示编辑role框 */
      this.dialog.status = 'update'
      /* 获取被编辑role信息 */
      this.modifyRole = {
        id: role.id,
        roleName: role.roleName,
        roleDesc: role.roleDesc,
        permissionList: role.permissionList,
        paramList: role.paramList
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.role-edit-dialog {
  /* 角色编辑弹框 */
  &__main-container {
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

  /* 编辑框中form样式 */
  &__edit-form {
    margin: 0 50px;
  }
}
</style>
