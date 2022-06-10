<template>
  <el-dialog 
    :title="modeDescMap[mode]"
    :visible.sync="visible"
    :close-on-click-modal="false"
    class="role-modify-dialog__main-container"
  >
    <el-tabs v-model="activeTab">
      <!-- 角色信息 -->
      <el-tab-pane label="角色信息" name="info">
        <el-form
          ref="roleFormRef"
          :rules="rules"
          :model="roleInfo"
          label-position="left"
          label-width="80px"
          class="role-info-form"
        >
          <el-form-item label="角色名" prop="name">
            <el-input type="text" v-model="roleInfo.name" />
          </el-form-item>
          <el-form-item label="描述" prop="description">
            <el-input type="textarea" :rows="6" v-model="roleInfo.description"></el-input>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <!-- 角色参数 -->
      <el-tab-pane label="角色参数" name="param">
        <template>
          <span>卫星选择：</span>
          <el-select v-model="satelliteCheckKeys" placeholder="请选择卫星" multiple collapse-tags  v-loading="isSatelliteOptionsLoading">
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
          <el-button type="primary" :disabled="satelliteCheckKeys.length === 0" @click="queryPkgInfo" style="margin-left:20px">确定</el-button>
          <vxe-table
            class="vxe-table-param"
            resizable
            :tree-config="{transform: true, rowField: 'id', parentField: 'parentId'}"
            :data="satelliteParamsTable"
            :checkbox-config="{labelField: 'id', highlight: true}"
            @checkbox-change="selectParamsEvent">
            <vxe-column type="checkbox" title="参数ID" width="280" tree-node></vxe-column>
            <vxe-column field="name" title="参数名"></vxe-column>
          </vxe-table>
        </template>
      </el-tab-pane>
      <!-- 角色资源 -->
      <el-tab-pane label="角色资源" name="resource">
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
      <el-button v-if="mode === 'create'" type="success" :disabled="isOperating" @click="createOrModifyRole">创 建
      </el-button>
      <el-button v-else type="primary" :disabled="isOperating" @click="createOrModifyRole">修 改
      </el-button>
    </div>
  </el-dialog>
</template>
<script>

import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'

export default {
  data () {
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '角色添加',
        modify: '角色编辑'
      },
      activeTab: 'info',
      rules: {
        name: [
          { required: true, message: '请输入角色名', trigger: 'blur' },
        ],
        description: [
          { required: true, message: '请输入描述', trigger: 'blur' }
        ],
      },
      roleInfo: {}, // 当前编辑的角色信息
      roleOptions: [], // 获取角色全部可选项
      sourceOptions: [], //用户所有来源列表
      paramSelectTreeData: [], // 用户参数选择树数据
      isOperating: false, // 是否正在执行操作
      isRoleTreeLoading: false, //是否角色显示树正加载
      isSatelliteOptionsLoading: false, // 是否参数显示树正加载
      allRoles: [], //所有角色信息
      assignRoles: [], //已选角色
      satelliteOptions: [], //卫星可选列表
      satelliteCheckKeys: [], //已选卫星
      satelliteParamsTable: [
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
      satParamsCheckRecords: [], //当前选中的卫星参数节点
      satResourceCheckRecords: [] //勾选的卫星资源节点
    }
  },
  mounted () {
    this.$EventBus.$on('showModifyDialog', (mode, roleInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.roleInfo = roleInfo
      this.getSatelliteTree()
      // this.getAuthedParams()
      this.getRoleAssignInfo(this.roleInfo.id)
      this.getUserSourceList()
    })
    this.$EventBus.$on('showCreateDialog', (mode, roleInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.roleInfo = roleInfo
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
    /* 获取权限参数 */
    async getAuthedParams () {
      let promise = await UserModel.queryAuthedParamIdByUserId(this.roleInfo.id)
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
    /* 根据已选卫星，获取参数 */
    async queryPkgInfo(){
      console.log(this.satelliteCheckKeys);
      const params = {
        satelliteIds: this.satelliteCheckKeys
      }
      const res = await UserModel.getParamAssignInfo(params)
      console.log(res);
    },
    /* 勾选的卫星参数节点 */
    selectParamsEvent ({ $table }) {
      this.satParamsCheckRecords = $table.getCheckboxRecords(true)
      console.info(this.satParamsCheckRecords)
    },
    /* 勾选的资源节点 */
    selectResourceEvent ({ $table }) {
      this.satResourceCheckRecords = $table.getCheckboxRecords(true)
      console.info(this.satResourceCheckRecords)
    },
    createOrModifyRole () {
      this.$refs.roleFormRef.validate((valid) => {
        if (valid) {
          // this.isOperating = true
          // this.roleInfo.paramIdList = this.satParamsCheckRecords
          // this.roleInfo.resourceIdList = this.satResourceCheckRecords
          // console.log(this.roleInfo);
          // let promise = await UserModel.createOrUpdateUser(this.roleInfo)
          // if (promise.data.status) {
          //   this.$toastUtil.showMessage('用户信息修改成功!', 'success')
          //   this.visible = false
          //   this.$EventBus.$emit('refreshUserInfo')
          // }
          // this.isOperating = false
        } else {
          this.$message.warning('请补充完整角色信息')
          return false;
        }
      });
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.role-modify-dialog__main-container {
  .role-info-form {
    width: 60%;
    max-width: 400px;
    margin-top: 1%;
    margin-left: 5%;
    height: 46vh;
  }
  .el-dialog__body {
    height: 55vh;
    .el-tabs__content {
      height: 46vh;
      overflow: scroll;
      .vxe-table-param {
        margin-top: 15px;
      }
    }
  }
}
</style>
