<template>
  <div class="permission-container scroll-main">
    <el-form
      :rules="rules"
      ref="permissionFormRef"
      :model="form"
      class="permission-form"
      label-width="80px"
    >
      <el-form-item label="申请类型" required>
        <el-select v-model="form.applyType" placeholder="请选择申请类型" @change="changeType">
          <el-option
            v-for="item in applyTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.disabled"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="申请详情" required>
        <!-- 角色申请 -->
        <div v-if="form.applyType === 1" :key="form.applyType">
          <CommonVxeTable ref="fatherRoleRef" v-bind="roleTableConfig" @sonEvent="sonEvent" />
        </div>
        <!-- 参数申请 -->
        <div v-if="form.applyType === 2" :key="form.applyType">
          <el-select
            v-model="satelliteCheckKeys"
            placeholder="请选择卫星"
            multiple
            collapse-tags
            v-loading="isSatelliteOptionsLoading"
            style="width: calc(100% - 90px)"
          >
            <el-option-group v-for="group in satelliteOptions" :key="group.id" :label="group.label">
              <el-option
                v-for="item in group.children"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              >
                <span style="float: left">{{ item.label }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{
                  resetLabel(item.id)
                }}</span>
              </el-option>
            </el-option-group>
          </el-select>
          <el-button
            type="primary"
            :disabled="satelliteCheckKeys.length === 0"
            @click="queryPkgInfo"
            style="margin-left: 20px"
            >确定</el-button
          >
          <CommonVxeTable ref="fatherParamRef" v-bind="paramTableConfig" @sonEvent="sonEvent" />
        </div>
        <!-- 资源申请 -->
        <div v-if="form.applyType === 3" :key="form.applyType">
          <CommonVxeTable
            ref="fatherResourceRef"
            v-bind="resourceTableConfig"
            @sonEvent="sonEvent"
          />
        </div>
      </el-form-item>
      <el-form-item label="申请说明" prop="applyDesc">
        <el-input type="textarea" :rows="4" placeholder="请输入内容" v-model="form.applyDesc">
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="personSubmit" :loading="isOperating" :disabled="getSubmitDisabled">发起申请</el-button>
      </el-form-item>
    </el-form>
    <!-- 申请成功对话框 -->
    <el-dialog
      class="permission-container__result"
      :visible.sync="applyResultVisible"
      :close-on-click-modal="false"
      :show-close="false"
      width="45%"
    >
      <i class="el-icon-success"></i>
      <span class="apply-status">申请成功</span>
      <el-button @click="toApplicationRecord" type="primary">查看申请记录</el-button>
      <el-button @click="applyAgain">关闭 / 继续申请</el-button>
    </el-dialog>
  </div>
</template>
<script>
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import systemManagementMixin from '@/mixins/systemManagementMixin'
import PermissionModel from 'api/sat-basic/PermissionModel'
import CommonVxeTable from 'components/CommonVxeTable'
import { mapState } from 'vuex'
import { paramTableConfig, resourceTableConfig, roleTableConfig } from './config/config'

let that
export default {
  mixins: [systemManagementMixin],
  name: 'permissionApplyPane',
  components: {
    CommonVxeTable,
  },
  computed: {
    ...mapState({
      userId: (state) => state.user.id,
      satelliteIds: (state) => state.user.satellites,
    }),
    /* 当前类型下是否可以有权发起申请 */
    getSubmitDisabled() {
      return this.applyTypeOptions[this.form.applyType-1]['disabled']
    }
  },
  mounted() {
    /**
     * 切换到权限申请tab触发事件
     */
    this.$EventBus.$on('initPermissionApplication', async () => {
      await this.updateApplyTypeDisable()
      /* 当前申请类型禁用时，不请求表格数据 */
      if (this.getSubmitDisabled) return
      /* 撤回申请后，再切换到权限申请tab时，如果当前表格中值已存在，不再次请求 */
      switch (this.form.applyType) {
        case 1:
          this.roleTableConfig.tableData.length || this.getRoleAssignInfo(this.userId)
          break
        case 2:
          this.paramTableConfig.tableData.length || this.getParamAssignInfo()
          break
        case 3:
          this.resourceTableConfig.tableData.length || this.getResourceAssignInfo()
          break
        default:
          break
      }
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('initPermissionApplication')
  },
  data() {
    function canCheckOrNot({ row }) {
      switch (that.form.applyType) {
        case 1:
          return !that.assignRoles.includes(row.id)
        case 2:
          return !that.assignParams.includes(row.id)
        case 3:
          return !that.assignResource.includes(row.id)
        default:
          break
      }
    }
    return {
      isOperating: false,
      rules: {
        applyDesc: [
          {
            required: true,
            trigger: 'blur',
            message: '申请说明不能为空',
          },
        ],
      },
      form: {
        applyType: 1,
        applyDesc: '',
        applyParamList: [],
      },
      applyTypeOptions: [
        {
          value: 1,
          label: '角色申请',
          disabled: false
        },
        {
          value: 2,
          label: '卫星/参数申请',
          disabled: false
        },
        {
          value: 3,
          label: '资源申请',
          disabled: false
        },
      ],
      roleTreeLoading: false,
      resourceTreeLoading: false,
      satelliteCheckKeys: [], //已选卫星
      isSatelliteOptionsLoading: false, //卫星可选列表加载状态
      satelliteOptions: [], //卫星可选列表
      paramTreeLoading: false,
      originSatelliteIds: [],
      assignRoles: [],
      assignParams: [],
      assignResource: [],
      applyResultVisible: false,
      roleTableConfig: {
        ...roleTableConfig,
        checkboxConfig: {
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
          checkMethod: canCheckOrNot,
        },
      },
      paramTableConfig: {
        ...paramTableConfig,
        checkboxConfig: {
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
          checkMethod: canCheckOrNot,
        },
      },
      resourceTableConfig: {
        ...resourceTableConfig,
        checkboxConfig: {
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
          checkMethod: canCheckOrNot,
        },
      },
    }
  },
  created() {
    that = this
    this.getSatelliteTree()
    this.getRoleAssignInfo(this.userId).then(() => {
      this.updateApplyTypeDisable()
    })
    this.satelliteCheckKeys = this.satelliteIds?.split(',') || []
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
      switch (this.form.applyType) {
        case 1:
          assignName = 'assignRoles'
          break
        case 2:
          assignName = 'assignParams'
          break
        case 3:
          assignName = 'assignResource'
          break
        default:
          break
      }
      this.selectEventAction(params, assignName, true)
    },
    getRoleStatusLabel(status) {
      switch (status) {
        case 0:
          return '角色参数'
        case 1:
          return '自定义新增'
        case 2:
          return '自定义删除'
        default:
          break
      }
    },
    async updateApplyTypeDisable() {
      this.applyTypeOptions.forEach(e => {
        e.disabled = false
      })
      const promise = await PermissionModel.queryUserList()
      let applicationRecords = promise.data.info?.records
      applicationRecords?.forEach(e => {
        if(e.handleStatus === 0) {
          this.applyTypeOptions[e.applyType - 1]['disabled'] = true
          switch (e.applyType) {
            case 1:
              this.roleTableConfig.tableData = []
              break;
            case 2:
              this.paramTableConfig.tableData = []
              break;
            case 3:
              this.resourceTableConfig.tableData = []
              break;
            default:
              break;
          }
        }
      })
    },
    /**
     * 改变类型时触发
     * @param { 1 | 2 | 3 } type
     */
    changeType(type) {
      this.$refs.permissionFormRef.clearValidate()
      switch (type) {
        case 1:
          this.getRoleAssignInfo(this.userId)
          break
        case 2:
          this.getParamAssignInfo()
          break
        case 3:
          this.getResourceAssignInfo()
          break
        default:
          break
      }
    },
    /**
     * 设置禁止勾选
     */
    canCheckOrNot({ row }) {
      switch (this.form.applyType) {
        case 1:
          return !this.assignRoles.includes(row.id)
        case 2:
          return !this.assignParams.includes(row.id)
        case 3:
          return !this.assignResource.includes(row.id)
        default:
          break
      }
    },
    /**
     * 获取卫星自定义模板
     */
    resetLabel(id) {
      return this.satelliteIds?.includes(id) ? '已设' : ''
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
     * 根据卫星获取包信息
     */
    queryPkgInfo() {
      this.getParamAssignInfo()
    },
    /**
     * 获取新增的applyParamList
     * @param {'roleTableConfig' | 'paramTableConfig' | 'resourceTableConfig'} tree
     */
    getAddedApplyParamList(tree) {
      let applyParamList = []
      this[tree].tableData.forEach((item) => {
        if (item.editStatus === 1 && item.id.includes('P_')) {
          applyParamList.push(item.id)
        }
      })
      return applyParamList
    },
    /**
     * 用户发起申请
     */
    personSubmit() {
      this.$refs.permissionFormRef.validate(async (valid) => {
        if (valid) {
          let tree = ''
          switch (this.form.applyType) {
            case 1:
              tree = 'roleTableConfig'
              break
            case 2:
              tree = 'paramTableConfig'
              break
            case 3:
              tree = 'resourceTableConfig'
              break
            default:
              break
          }
          this.form.applyParamList = this.getAddedApplyParamList(tree)
          if (!this.form.applyParamList.length) {
            this.$message.warning('无新增或修改内容，请求中断')
            return
          }
          try {
            this.isOperating = true
            const promise = await PermissionModel.addApplyPermission(this.form)
            if (promise.data.status) {
              this.$EventBus.$emit('refreshUserList') // 刷新申请记录列表
              this.updateApplyTypeDisable() // 更新申请类型的可选状态
              this.form.applyDesc = '' //清空申请说明
              this.applyResultVisible = true
            }
          } finally {
            this.isOperating = false
          }
        }
      })
    },
    /**
     * 查看申请记录
     */
    toApplicationRecord() {
      this.applyResultVisible = false
      this.$EventBus.$emit('changeTab', 'application-record')
    },
    /**
     * 关闭/继续申请
     */
    applyAgain() {
      this.applyResultVisible = false
    }
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.permission-container {
  text-align: center;
  width: 100%;
  max-width: 660px;
  margin: 0 auto;

  .permission-form {
    margin-top: 20px;
    .permission-form-item {
      border-bottom: 1px solid #e8e8e8;
      margin-bottom: 20px;
      position: relative;
      padding: 20px 80px;

      &:hover {
        .img-hover-btn {
          display: block;
        }
      }

      .img-hover-btn {
        position: absolute;
        bottom: 50px;
        right: 0;
        display: none;
        z-index: 9999;
      }
    }

    .add-person-apply {
      width: 100%;
      background-color: white;
      border-style: dashed;
      border-color: #dcdfe6;
      color: #333;
    }

    .add-person-apply:active,
    .add-person-apply:focus {
      background-color: white;
      border-color: #dcdfe6;
      color: #333;
    }
  }

  .el-select {
    width: 100%;
  }
  &__result {
    margin-left: 620px;
    /deep/.el-dialog__body {
      height: 240px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 60px;
      .el-icon-success {
        color: #55d187;
        font-size: 70px;
      }
      .apply-status {
        font-size: 24px;
      }
      .el-button {
        width: 160px;
        margin: 0;
      }
    }
  }
}
.scroll-main {
  height: calc(100vh - 130px);
  overflow: scroll;
}
</style>
