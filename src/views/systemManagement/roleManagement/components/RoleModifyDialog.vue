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
            <el-input type="textarea" :rows="6" v-model="roleInfo.description"></el-input>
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
            @visible-change="updateParamAssignInfo"
          >
            <el-option-group v-for="group in satelliteOptions" :key="group.id" :label="group.label">
              <el-option
                v-for="item in group.children"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              >
              </el-option>
            </el-option-group>
          </el-select>
          <CommonVxeTable ref="fatherParamRef" v-bind="paramTableConfig" @sonEvent="sonEvent" />
        </template>
      </el-tab-pane>
      <!-- 角色资源 -->
      <el-tab-pane label="角色资源" name="resource" :disabled="satelliteCheckKeys.length === 0">
        <CommonVxeTable ref="fatherResourceRef" v-bind="resourceTableConfig" @sonEvent="sonEvent" />
      </el-tab-pane>
    </el-tabs>
    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        :type="mode === 'create' ? 'success' : 'primary'"
        :loading="isOperating"
        :disabled="isOperating"
        @click="createOrModifyRole"
        >{{ mode === 'create' ? '创 建' : '修 改' }}
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import systemManagementMixin from '@/mixins/systemManagementMixin'
import CommonVxeTable from 'components/CommonVxeTable'
import { paramTableConfig, resourceTableConfig } from './config/config'

export default {
  mixins: [systemManagementMixin],
  components: {
    CommonVxeTable,
  },
  data() {
    return {
      paramTableConfig,
      resourceTableConfig,
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '角色添加',
        modify: '角色编辑',
      },
      activeTab: 'info',
      rules: {
        name: [{ required: true, message: '请输入角色名', trigger: 'blur' }],
        description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
      },
      paramTreeLoading: false,
      resourceTreeLoading: false,
      roleInfo: {}, // 当前编辑的角色信息
      roleParamInfo: {}, // 当前角色参数分配信息
      roleResourceInfo: {}, // 当前角色参数分配信息
      isOperating: false, // 是否正在执行操作
      isRoleTreeLoading: false, //是否角色显示树正加载
      isSatelliteOptionsLoading: false, // 是否参数显示树正加载
      satelliteOptions: [], //卫星可选列表
      preSatelliteCheckKeys: [], //前一次请求时选中的卫星
      satelliteCheckKeys: [], //已选卫星
      paramUpdateAble: false,
      resourceUpdateAble: false,
      assignParams: [], //默认选中的参数行id
      assignResource: [], //默认选中的资源行id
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
      this.resourceTableConfig.tableData = []
      this.paramUpdateAble = true
      this.resourceUpdateAble = true
      this.originSatelliteIds = cloneDeep(this.satelliteCheckKeys)
      this.getSatelliteTree()
      this.getParamAssignInfo()
    })
    this.$EventBus.$on('showCreateDialog', (mode) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.roleInfo = this.$options.data().roleInfo
      this.satelliteCheckKeys = []
      this.resourceTableConfig.tableData = []
      this.paramUpdateAble = true
      this.resourceUpdateAble = true
       this.originSatelliteIds = []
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
     * 子传父事件
     */
    sonEvent(event, params) {
      try {
        this[event](params)
      } catch (err) {
        console.error(event + '该事件不存在')
      }
    },
    selectEvent(params) {
      let assignName
      switch (this.activeTab) {
        case 'param':
          assignName = 'assignParams'
          break
        case 'resource':
          assignName = 'assignResource'
          break
        default:
          break
      }
      this.selectEventAction(params, assignName, false)
    },
    satellitesChangeOrNot() {
      let satellitesChange = this.$arrayUtil.getArrayByComplement(this.satelliteCheckKeys, this.preSatelliteCheckKeys)
      if (satellitesChange.length) {
        this.paramUpdateAble = true
        this.resourceUpdateAble = true
        return { paramUpdateAble: true, resourceUpdateAble: true }
      } else {
        return { paramUpdateAble: this.paramUpdateAble, resourceUpdateAble: this.resourceUpdateAble }
      }
    },
    /**
     * 卫星发生变化，且下拉框消失时(e为false)，请求参数分配信息
     * @param { Boolean } e 下拉框消失(false)
     */
    async updateParamAssignInfo(e) {
      if (!e) {
        let { paramUpdateAble } = this.satellitesChangeOrNot()
        if (paramUpdateAble) {
          await this.getParamAssignInfo()
          this.paramUpdateAble = false
          this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
        }
      }
    },
    /**
     * 切换tab
     */
    async tabClick() {
      if (this.activeTab === 'resource') {
        /* 创建时，默认选中required为true的选项 */
        if (this.mode === 'create') {
          let { resourceUpdateAble } = this.satellitesChangeOrNot()
          if (!resourceUpdateAble) return
          await this.getResourceAssignInfo(null, true)
          this.resourceUpdateAble = false
          this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
          let checkedRowsIds = []
          let checkedRows = this.resourceTableConfig.tableData.filter(e => {
            if (e.required) {
              e.editStatus = 1
              checkedRowsIds.push(e.id)
              return true
            }
          })
          /* 设置required为true的条目的子级状态为新增 */
          this.resourceTableConfig.tableData.forEach(e => {
            if (checkedRowsIds.includes(e.parentId)) {
              e.editStatus = 1
            }
          })
          this.$refs.fatherResourceRef.$refs.resourceRef.setCheckboxRow(checkedRows, true)
        } else {
          let { resourceUpdateAble } = this.satellitesChangeOrNot()
          if (!resourceUpdateAble) return
          await this.getResourceAssignInfo()
          this.resourceUpdateAble = false
          this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
        }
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
      const { addList, removeList } = this.getAddOrDelIds('paramTableConfig', 'editStatus')
      this.roleParamInfo.addList = addList
      this.roleParamInfo.removeList = removeList
      let satellitesChange = this.$arrayUtil.getArrayByComplement(this.satelliteCheckKeys, this.originSatelliteIds)
      // 没有卫星变化或参数新增或参数删除时，不调用接口
      if (satellitesChange.length || addList.length || removeList.length) {
        let res = await RoleModel.assignParams(this.roleParamInfo)
        return res.data.status
      } else {
        return true
      }
    },
    /**
     * 保存或修改角色资源
     */
    async saveOrUpdateResource(roleId) {
      this.roleResourceInfo.roleId = roleId
      const { addList, removeList } = this.getAddOrDelIds('resourceTableConfig', 'editStatus')
      this.roleResourceInfo.addList = addList
      this.roleResourceInfo.removeList = removeList
      // 没有资源新增或资源删除时，不调用接口
      if (addList.length || removeList.length) {
        let res = await RoleModel.assignResource(this.roleResourceInfo)
        store.dispatch('user/GetInfo')
        return res.data.status
      } else {
        return true
      }
    },
    /**
     * 保存或修改
     */
    createOrModifyRole() {
      this.$refs.roleFormRef.validate(async (valid) => {
        if (!valid) {
          this.$message.warning('请补充完整角色信息')
          return
        }
        try {
          this.isOperating = true
          const { info: roleId, status } = await this.saveOrUpdate()
          if (status) {
            const promiseParam = await this.saveOrUpdateParams(roleId)
            const promiseResource = await this.saveOrUpdateResource(roleId)
            if (promiseParam && promiseResource) {
              this.$toastUtil.showMessage(`角色信息设置成功`, 'success')
            }
            this.visible = false
          }
        } catch (e) {
          this.$message.error(e)
        } finally {
          this.$EventBus.$emit('updateRoleTable')
          this.isOperating = false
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
        height: 490px;
        overflow: scroll;
        .vxe-table-param {
          margin-top: 15px;
        }
      }
    }
  }
}
</style>
