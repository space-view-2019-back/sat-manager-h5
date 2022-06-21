<template>
  <el-dialog
    :title="modeDescMap[mode]"
    :visible.sync="visible"
    :close-on-click-modal="false"
    class="role-modify-dialog__main-container"
  >
    <el-tabs v-model="activeTab" @tab-click="tabClick">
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
            <el-input
              type="textarea"
              :rows="6"
              v-model="roleInfo.description"
            ></el-input>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <!-- 角色参数 -->
      <el-tab-pane label="角色参数" name="param">
        <template>
          <span>卫星选择：</span>
          <el-select
            v-model="satelliteCheckKeys"
            placeholder="请选择卫星"
            multiple
            collapse-tags
            v-loading="isSatelliteOptionsLoading"
          >
            <el-option-group
              v-for="group in satelliteOptions"
              :key="group.id"
              :label="group.label"
            >
              <el-option
                v-for="item in group.children"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              >
              </el-option>
            </el-option-group>
          </el-select>
          <el-button
            type="primary"
            :disabled="satelliteCheckKeys.length === 0"
            @click="getParamAssignInfo"
            style="margin-left: 20px"
            >确定</el-button
          >
          <vxe-table
            ref="paramRef"
            class="vxe-table-param"
            resizable
            border="inner"
            height="450px"
            :scroll-y="{ gt: 20 }"
            :loading="paramTreeLoading"
            :row-config="{ keyField: 'id' }"
            :tree-config="{
              transform: true,
            }"
            :data="satelliteParamsTree"
            :checkbox-config="{
              labelField: 'name',
              highlight: true,
              showHeader: false,
            }"
            @checkbox-change="selectParamsEvent"
          >
            <vxe-column type="checkbox" title="参数名" tree-node></vxe-column>
            <vxe-column title="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getTagType(row.editStatus)">{{
                  getStatusLabel(row.editStatus)
                }}</el-tag>
              </template>
            </vxe-column>
          </vxe-table>
        </template>
      </el-tab-pane>
      <!-- 角色资源 -->
      <el-tab-pane
        label="角色资源"
        name="resource"
        :disabled="satelliteCheckKeys.length === 0"
      >
        <vxe-table
          ref="resourceRef"
          resizable
          border="inner"
          height="450px"
          :scroll-y="{ gt: 20 }"
          :loading="resourceTreeLoading"
          :row-config="{ keyField: 'id' }"
          :tree-config="{
            transform: true,
            rowField: 'id',
            parentField: 'parentId',
          }"
          :data="satelliteResourceTree"
          :checkbox-config="{
            labelField: 'name',
            highlight: true,
            showHeader: false,
          }"
          @checkbox-change="selectResourceEvent"
        >
          <vxe-column type="checkbox" title="参数名" tree-node></vxe-column>
          <vxe-column title="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getTagType(row.editStatus)">{{
                getStatusLabel(row.editStatus)
              }}</el-tag>
            </template>
          </vxe-column>
        </vxe-table>
      </el-tab-pane>
    </el-tabs>
    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        v-if="mode === 'create'"
        type="success"
        :disabled="isOperating"
        @click="createOrModifyRole"
        >创 建
      </el-button>
      <el-button
        v-else
        type="primary"
        :disabled="isOperating"
        @click="createOrModifyRole"
        >修 改
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'
import { cloneDeep } from 'lodash'
import systemManagement from '@/mixins/systemManagement'

export default {
  mixins: [systemManagement],
  data() {
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '角色添加',
        modify: '角色编辑',
      },
      activeTab: 'info',
      rules: {
        name: [{ required: true, message: '请输入角色名', trigger: 'blur' }],
        description: [
          { required: true, message: '请输入描述', trigger: 'blur' },
        ],
      },
      paramTreeLoading: false,
      resourceTreeLoading: false,
      roleInfo: {}, // 当前编辑的角色信息
      roleParamInfo: {}, // 当前角色参数分配信息
      isOperating: false, // 是否正在执行操作
      isRoleTreeLoading: false, //是否角色显示树正加载
      isSatelliteOptionsLoading: false, // 是否参数显示树正加载
      satelliteOptions: [], //卫星可选列表
      satelliteCheckKeys: [], //已选卫星
      assignParams: [], //默认选中的参数行id
      assignResource: [], //默认选中的资源行id
      satelliteParamsTree: [], //参数树
      satelliteResourceTree: [], //资源树
      satParamsCheckRecords: [], //当前选中的卫星参数节点
      satResourceCheckRecords: [], //勾选的卫星资源节点
    }
  },
  mounted() {
    this.$EventBus.$on('showModifyDialog', (mode, roleInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.roleInfo = cloneDeep(roleInfo)
      if (!!this.roleInfo.satIds) {
        this.satelliteCheckKeys = this.roleInfo.satIds.split(',')
      }
      this.getSatelliteTree()
      this.getParamAssignInfo()
      // this.getResourceAssignInfo()
    })
    this.$EventBus.$on('showCreateDialog', (mode) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.roleInfo = this.$options.data().roleInfo
      this.satelliteCheckKeys = []
      this.getSatelliteTree()
      this.getParamAssignInfo()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showModifyDialog')
    this.$EventBus.$off('showCreateDialog')
  },
  methods: {
    /**
     * 切换tab
     */
    tabClick() {
      if (this.activeTab === 'resource') {
        this.getResourceAssignInfo()
      }
    },
    /**
     * 获取卫星可选列表
     */
    async getSatelliteTree() {
      this.isSatelliteOptionsLoading = true
      let {
        status,
        data: { info },
      } = await SatelliteModel.querySatelliteGroup()
      if (status) {
        const satelliteSelectTreeData = []
        Object.keys(info).forEach((constellationName) => {
          const constellationNode = {
            id: constellationName,
            label: constellationName,
            children: [],
          }
          let satelliteInfo = info[constellationName]
          satelliteInfo.forEach((satellite) => {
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
    /**
     * 获取角色分配参数信息
     */
    async getParamAssignInfo() {
      this.assignParams = []
      this.satelliteParamsTree = []
      if (!this.satelliteCheckKeys.length) return
      const params = {
        satelliteIds: this.satelliteCheckKeys,
        roleId: this.roleInfo.id,
      }
      this.paramTreeLoading = true
      try {
        const {
          data: {
            info: { allParams, assignParams },
          },
        } = await UserModel.getParamAssignInfo(params)
        this.assignParams = assignParams
        this.satelliteParamsTree = allParams
        this.$nextTick(() => {
          this.mode === 'modify' && this.setParamsDefaultCheck('paramRef')
        })
      } finally {
        this.paramTreeLoading = false
      }
    },
    /**
     * 获取角色分配资源信息
     */
    async getResourceAssignInfo() {
      this.resourceTreeLoading = true
      this.assignResource = []
      this.satelliteResourceTree = []
      const params = {
        roleIds: this.roleInfo.id,
        satelliteIds: this.satelliteCheckKeys,
      }
      try {
        const {
          data: {
            info: { allResource, assignResource },
          },
        } = await UserModel.getResourceAssignInfo(params)
        this.assignResource = assignResource
        this.satelliteResourceTree = allResource
        this.$nextTick(() => {
          this.mode === 'modify' && this.setResourceDefaultCheck('resourceRef')
        })
      } finally {
        this.resourceTreeLoading = false
      }
    },
    /**
     * 新增或修改角色信息
     */
    async saveOrUpdate() {
      const {
        data: { status, info },
      } = await RoleModel.saveOrUpdate(this.roleInfo)
      if (status) {
        return { status, info }
      }
    },
    /**
     * 新增或修改角色参数分配
     */
    async saveOrUpdateParams(roleId) {
      this.roleParamInfo.roleId = roleId
      this.roleParamInfo.satList = this.satelliteCheckKeys
      const { addList, removeList } = this.getAddOrDelIds(
        'satelliteParamsTree',
        'editStatus'
      )
      this.roleParamInfo.addList = addList
      this.roleParamInfo.removeList = removeList
      await RoleModel.assignParams(this.roleParamInfo)
    },
    /**
     * 保存或修改角色资源
     */
    async saveOrUpdateResource(roleId) {
      this.roleParamInfo.roleId = roleId
      const { addList, removeList } = this.getAddOrDelIds(
        'satelliteResourceTree',
        'editStatus'
      )
      this.roleParamInfo.addList = addList
      this.roleParamInfo.removeList = removeList
      await RoleModel.assignResource(this.roleParamInfo)
    },
    /**
     * 获取新增和删除的参数或资源id
     * @param {'satelliteParamsTree'|'satelliteResourceTree'} tree
     * @param {'status'|'editStatus'} status
     */
    getAddOrDelIds(tree, status) {
      let addList = []
      let removeList = []
      this[tree].forEach((item) => {
        if (item[status] === 1) {
          addList.push(item.id)
        } else if (item[status] === 2) {
          removeList.push(item.id)
        }
      })
      return { addList, removeList }
    },
    /**
     * 保存或修改
     */
    createOrModifyRole() {
      this.$refs.roleFormRef.validate(async (valid) => {
        if (valid) {
          const { info: roleId, status } = await this.saveOrUpdate()
          if (status) {
            Promise.all([
              this.saveOrUpdateParams(roleId),
              this.saveOrUpdateResource(roleId),
            ]).then(() => {
              this.$toastUtil.showMessage(`角色信息设置成功`, 'success')
              this.visible = false
              this.$EventBus.$emit('updateRoleTable')
            })
          }
        } else {
          this.$message.warning('请补充完整角色信息')
          return false
        }
      })
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.role-modify-dialog__main-container {
  .role-info-form {
    width: 65%;
    max-width: 400px;
    margin-top: 1%;
    margin-left: 5%;
  }
  /deep/.el-dialog {
    max-width: 700px;
    margin-top: 10vh !important;
    .el-dialog__body {
      padding-bottom: 0px !important;
      .el-tabs__content {
        height: 520px;
        overflow: scroll;
        .vxe-table-param {
          margin-top: 15px;
        }
      }
    }
  }
}
</style>
