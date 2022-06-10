<template>
  <el-dialog :title="modeDescMap[mode]" :visible.sync="visible"
             class="user-management-user-modify-dialog__main-container">
    <el-tabs v-model="activeTab" @tab-click="onTabClick">
      <!-- 用户信息 -->
      <el-tab-pane label="用户信息" name="info">
        <el-form 
          :rules="rules"
          label-position="right"
          label-width="80px"
          :model="currentUser"
          ref="userInfoRef"
          class="user-info-form"
        >
          <el-form-item>
            <el-avatar v-show="currentUser.nickname" v-text="currentUser.nickname"
                       class="avatar" shape="square" :size="60"/>
          </el-form-item>
          <el-form-item label="用户名" prop="username">
            <el-input type="text" v-model="currentUser.username" :disabled="mode ==='modify'"/>
          </el-form-item>
          <el-form-item label="昵称" prop="nickname">
            <el-input type="text" v-model="currentUser.nickname"/>
          </el-form-item>
          <el-form-item label="手机号" prop="mobile">
            <el-input type="text" v-model="currentUser.mobile"/>
          </el-form-item>
          <el-form-item label="座机号">
            <el-input type="text" v-model="currentUser.telephone"/>
          </el-form-item>
          <el-form-item :label="mode === 'create'?'密码':'新密码'" :required="mode === 'create'">
            <el-input show-password v-model="currentUser.password" :placeholder="mode === 'create'?'':'不填则表示不修改'"/>
          </el-form-item>
          <el-form-item label="性别">
            <el-select v-model="currentUser.gender" placeholder="请选择用户性别">
              <el-option v-for="role in genderOptions" :key="role.id" :label="role.genderLabel" :value="role.id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select v-model="currentUser.source" placeholder="请选择用户来源">
              <el-option v-for="role in sourceOptions" :key="role.value" :label="role.label" :value="role.value"/>
            </el-select>
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input type="text" v-model="currentUser.email"/>
          </el-form-item>
          <el-form-item label="部门">
            <el-input type="text" v-model="currentUser.department"/>
          </el-form-item>
          <el-form-item label="职位">
            <el-input type="text" v-model="currentUser.position"/>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <!-- 用户角色 -->
      <el-tab-pane label="用户角色" name="role">
        <el-tree
          v-if="visible"
          v-loading="isRoleTreeLoading"
          :default-checked-keys="assignRoles"
          :data="allRoles"
          show-checkbox
          node-key="value"
          ref="roleSelectTree"
          highlight-current
          :props="{ children: 'children', label: 'label' }"
        />
      </el-tab-pane>
      <!-- 用户参数 -->
      <el-tab-pane label="用户参数" name="param">
        <template>
          <span>卫星选择：</span>
          <el-select v-model="satelliteValue" placeholder="请选择卫星" multiple collapse-tags  v-loading="isSatelliteOptionsLoading">
            <el-option-group
              v-for="group in satelliteOptions"
              :key="group.id"
              :label="group.label">
              <el-option
                v-for="item in group.children"
                :key="item.id"
                :label="item.label"
                :value="item.id">
              </el-option>
            </el-option-group>
          </el-select>
          <el-button type="primary" :disabled="satelliteValue.length === 0" @click="queryPkgInfo" style="margin-left:20px">确定</el-button>
        </template>
        <el-tree 
          v-if="visible"
          v-loading="isSatelliteOptionsLoading"
          :data="paramSelectTreeData"
          show-checkbox
          node-key="id"
          ref="paramSelectTree"
          highlight-current
          :props="{ children: 'children', label: 'label' }"
        />
      </el-tab-pane>
      <!-- 用户资源 -->
      <el-tab-pane label="用户资源" name="resource">
        <vxe-table
          resizable
          :tree-config="{transform: true, rowField: 'id', parentField: 'parentId'}"
          :data="satelliteResourceTable"
          :checkbox-config="{labelField: 'id', highlight: true}"
          @checkbox-change="selectResourceEvent">
          <vxe-column type="checkbox" title="参数ID" width="280" tree-node></vxe-column>
          <vxe-column field="name" title="参数名"></vxe-column>
        </vxe-table>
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

import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'
import { checkUsername, validateMobile, validateEmail } from "@/utils/validate"

export default {
  data () {
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '用户添加',
        modify: '用户编辑'
      },
      activeTab: 'info',
      rules: {
        username: [
          { required: true, validator: checkUsername, trigger: 'blur' }
        ],
        nickname: [
          { required: true, trigger: 'blur', message: '昵称不能为空' }
        ],
        mobile: [
          { required: true, validator: validateMobile, trigger: 'blur' }
        ],
        email: [
          { required: true, validator: validateEmail, trigger: 'blur' }
        ],
      },
      currentUser: {}, // 当前编辑页的用户
      roleOptions: [], // 获取角色全部可选项
      genderOptions: [
        {
          id: 0,
          genderLabel: '未知'
        },
        {
          id: 1,
          genderLabel: '男'
        },
        {
          id: 2,
          genderLabel: '女'
        }
      ], //性别可选
      sourceOptions: [], //用户所有来源列表
      paramSelectTreeData: [], // 用户参数选择树数据
      isOperating: false, // 是否正在执行操作
      isRoleTreeLoading: false, //是否角色显示树正加载
      isSatelliteOptionsLoading: false, // 是否参数显示树正加载
      allRoles: [], //所有角色信息
      assignRoles: [], //已选角色
      satelliteOptions: [], //卫星可选列表
      satelliteValue: [], //已选卫星
      satelliteResourceTable: [
        { id: 10000, parentId: null, name: 'test abc1' },
        { id: 10050, parentId: null, name: 'Test2' },
        { id: 24300, parentId: 10050, name: 'Test3' },
        { id: 20045, parentId: 24300, name: 'test abc4' },
        { id: 10053, parentId: 24300, name: 'test abc96' },
        { id: 24330, parentId: 10053, name: 'test abc5' },
        { id: 21011, parentId: 10053, name: 'Test6' },
        { id: 22200, parentId: 10053, name: 'Test7' },
        { id: 23666, parentId: null, name: 'Test8' },
        { id: 23677, parentId: 23666, name: 'Test7' },
        { id: 23671, parentId: 23677, name: 'Test7' },
        { id: 23672, parentId: 23677, name: 'Test7' },
        { id: 23688, parentId: 23666, name: 'Test7' },
        { id: 23681, parentId: 23688, name: 'Test7' },
        { id: 23682, parentId: 23688, name: 'Test7' },
        { id: 24555, parentId: null, name: 'test abc9' },
        { id: 24566, parentId: 24555, name: 'Test7' },
        { id: 24577, parentId: 24555, name: 'Test7' }
      ],
    }
  },
  mounted () {
    this.$EventBus.$on('showModifyDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = userInfo
      this.getAllRoles()
      this.getSatelliteTree()
      this.getAuthedParams()
      this.getRoleAssignInfo(this.currentUser.id)
      this.getUserSourceList()
    })
    this.$EventBus.$on('showCreateDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = userInfo
      this.getAllRoles()
      this.getSatelliteTree()
      this.getUserSourceList()
    })
  },
  created () {
  },
  beforeDestroy () {
    this.$EventBus.$off('showModifyDialog')
    this.$EventBus.$off('showCreateDialog')
  },
  methods: {
    /* 获取用户来源列表 */
    async getUserSourceList () {
      let { data: { info } } = await RoleModel.getUserSourceList()
      this.sourceOptions = info || []
    },
    /* 获取用户角色树 */
    async getRoleAssignInfo(id){
      this.isRoleTreeLoading = true
      let { data: { info: { allRoles, assignRoles } } } = await RoleModel.getRoleAssignInfo(id)
      this.assignRoles = assignRoles || []
      this.allRoles = allRoles || []
      this.isRoleTreeLoading = false
    },
    /* 获取所有角色 */
    async getAllRoles () {
      let promise = await RoleModel.getAllRoles()
      this.roleOptions = promise.data.info
    },
    /* 获取权限参数 */
    async getAuthedParams () {
      let promise = await UserModel.queryAuthedParamIdByUserId(this.currentUser.id)
      this.$refs.paramSelectTree.setCheckedKeys(promise.data.info)
    },
    /* 获取卫星可选列表 */
    async getSatelliteTree () {
      this.isSatelliteOptionsLoading = true
      let { status, data: { info } } = await SatelliteModel.querySatelliteGroup()
      if (status) {
        const satelliteSelectTreeData = []
        Object.keys(info).forEach(constellationName => {
          const constellationNode = {
            id: constellationName,
            label: constellationName,
            children: []
          }
          let satelliteInfo = info[constellationName]
          satelliteInfo.forEach(satellite => {
            const satelliteNode = {
              id: satellite.id,
              label: satellite.labelName,
            }
            constellationNode.children.push(satelliteNode)
          })
          satelliteSelectTreeData.push(constellationNode)
          this.satelliteOptions = satelliteSelectTreeData
        })
      }
      this.isSatelliteOptionsLoading = false
    },
    /* 根据卫星获取包信息 */
    queryPkgInfo(){
      console.log(this.satelliteValue);
    },
    onTabClick (activeTab) {

    },
    async createOrModifyUser () {
      this.isOperating = true
      // this.currentUser.paramIdList = this.$refs.paramSelectTree.getCheckedKeys(true)
      // let promise = await UserModel.createOrUpdateUser(this.currentUser)
      // if (promise.data.status) {
      //   this.$toastUtil.showMessage('用户信息修改成功!', 'success')
      //   this.visible = false
      //   this.$EventBus.$emit('refreshUserInfo')
      // }
      this.isOperating = false
    },
    /* 勾选的资源节点 */
    selectResourceEvent ({ $table }) {
      this.satResourceCheckRecords = $table.getCheckboxRecords(true)
      console.info(this.satResourceCheckRecords)
    },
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
