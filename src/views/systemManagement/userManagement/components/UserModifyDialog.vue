<template>
  <el-dialog :title="modeDescMap[mode]" :visible.sync="visible"
             class="user-management-user-modify-dialog__main-container">
    <el-tabs v-model="activeTab" @tab-click="onTabClick">
      <el-tab-pane label="用户信息" name="info">
        <el-form label-position="right" label-width="80px" class="user-info-form">
          <el-form-item>
            <el-avatar v-show="currentUser.nickname" v-text="currentUser.nickname"
                       class="avatar" shape="square" :size="60"/>
          </el-form-item>
          <el-form-item label="用户名" required>
            <el-input type="text" v-model="currentUser.username" :disabled="mode ==='modify'"/>
          </el-form-item>
          <el-form-item label="昵称" required>
            <el-input type="text" v-model="currentUser.nickname"/>
          </el-form-item>
          <el-form-item label="手机号" required>
            <el-input type="text" v-model="currentUser.mobile"/>
          </el-form-item>
          <el-form-item :label="mode === 'create'?'密码':'新密码'" :required="mode === 'create'">
            <el-input show-password v-model="currentUser.password" :placeholder="mode === 'create'?'':'不填则表示不修改'"/>
          </el-form-item>
          <el-form-item label="角色" required>
            <el-select v-model="currentUser.roleIdList" placeholder="请选择用户角色" multiple clearable>
              <el-option v-for="role in roleOptions" :key="role.id" :label="role.roleName" :value="role.id"/>
            </el-select>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="用户参数" name="param">
        <el-tree v-if="visible" v-loading="isParamTreeLoading"
                 :data="paramSelectTreeData" show-checkbox
                 node-key="id" ref="paramSelectTree" highlight-current
                 :props="{ children: 'children', label: 'label' }"/>
      </el-tab-pane>
    </el-tabs>

    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button v-if="mode === 'create'" type="success" :disabled="isOperating" @click="createOrModifyUser">创 建
      </el-button>
      <el-button v-else type="primary" :disabled="isOperating" @click="createOrModifyUser">修 改
      </el-button>
    </div>
  </el-dialog>
</template>

<script>

import pakoUtil from 'utils/pakoUtil'
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'

export default {
  data () {
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '添加用户',
        modify: '编辑用户'
      },
      activeTab: 'info',
      currentUser: {}, // 当前编辑页的用户
      roleOptions: [], // 获取角色全部可选项
      paramSelectTreeData: [], // 用户参数选择树数据
      isOperating: false, // 是否正在执行操作
      isParamTreeLoading: false // 是否参数显示树正加载
    }
  },
  mounted () {
    this.$EventBus.$on('showModifyDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = userInfo
      this.getAllRoles()
      this.getParamSelectTreeData()
      this.getAuthedParams()
    })
    this.$EventBus.$on('showCreateDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = userInfo
      this.getAllRoles()
      this.getParamSelectTreeData()
    })
  },
  created () {
  },
  beforeDestroy () {
    this.$EventBus.$off('showModifyDialog')
    this.$EventBus.$off('showCreateDialog')
  },
  methods: {
    async getAllRoles () {
      let promise = await RoleModel.getAllRoles()
      this.roleOptions = promise.data.info
    },
    async getAuthedParams () {
      this.isParamTreeLoading = true
      let promise = await UserModel.queryAuthedParamIdByUserId(this.currentUser.id)
      this.$refs.paramSelectTree.setCheckedKeys(promise.data.info)
      this.isParamTreeLoading = false
    },
    async getParamSelectTreeData () {
      let promise = await SatelliteModel.queryConstellationParamGroup()
      let gzipData = promise.data.info
      let constellationParamGroup = JSON.parse(pakoUtil.unzip(gzipData))
      let paramSelectTreeData = []
      Object.keys(constellationParamGroup).forEach(constellationName => {
        let constellationNode = {
          id: constellationName,
          label: constellationName,
          children: []
        }
        let satelliteInfo = constellationParamGroup[constellationName]
        Object.keys(satelliteInfo).forEach(satelliteName => {
          let satelliteNode = {
            id: satelliteName,
            label: satelliteName,
            children: []
          }
          let pkgInfo = satelliteInfo[satelliteName]
          Object.keys(pkgInfo).forEach(pkgName => {
            let pkgNode = {
              id: pkgName,
              label: pkgName,
              children: []
            }
            let paramInfo = pkgInfo[pkgName]
            paramInfo.forEach(param => {
              let paramNode = {
                id: param.id,
                label: param.paraCode + '_' + param.paraName
              }
              pkgNode.children.push(paramNode)
            })
            satelliteNode.children.push(pkgNode)
          })
          constellationNode.children.push(satelliteNode)
        })
        paramSelectTreeData.push(constellationNode)
      })
      this.paramSelectTreeData = paramSelectTreeData
    },
    onTabClick (activeTab) {

    },
    async createOrModifyUser () {
      this.isOperating = true
      this.currentUser.paramIdList = this.$refs.paramSelectTree.getCheckedKeys(true)
      let promise = await UserModel.createOrUpdateUser(this.currentUser)
      if (promise.data.status) {
        this.$toastUtil.showMessage('用户信息修改成功!', 'success')
        this.visible = false
        this.$EventBus.$emit('refreshUserInfo')
      }
      this.isOperating = false
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.user-management-user-modify-dialog__main-container {
  .avatar {
    background-color: #3e7eff !important;
    font-size: 15px !important;
    border-radius: 20% !important;
  }

  .user-info-form {
    width: 60%;
    max-width: 400px;
    margin-top: 1%;
    margin-left: 5%;
    height: 55vh;
  }

  .el-dialog__body {
    height: 55vh;

    .el-tabs__content {
      height: 46vh;
      overflow: scroll;
    }
  }
}
</style>
