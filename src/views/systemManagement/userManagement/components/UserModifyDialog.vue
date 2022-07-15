<template>
  <el-dialog
    :title="modeDescMap[mode]"
    :close-on-click-modal="false"
    :visible.sync="visible"
    class="user-modify-dialog__main-container"
  >
    <el-tabs v-model="activeTab" @tab-click="tabClick">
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
            <el-avatar
              v-show="currentUser.nickname"
              v-text="currentUser.nickname"
              class="avatar"
              shape="square"
              :size="60"
            />
          </el-form-item>
          <el-form-item label="用户名" prop="username">
            <el-input type="text" v-model="currentUser.username" :disabled="mode === 'modify'" />
          </el-form-item>
          <el-form-item label="昵称" prop="nickname">
            <el-input type="text" v-model="currentUser.nickname" />
          </el-form-item>
          <el-form-item label="手机号" prop="mobile">
            <el-input type="text" v-model.trim="currentUser.mobile" />
          </el-form-item>
          <el-form-item label="座机号" prop="telephone">
            <el-input type="text" v-model="currentUser.telephone" />
          </el-form-item>
          <el-form-item
            v-if="mode === 'create'"
            key="create"
            label="密码"
            prop="password"
          >
            <el-input
              show-password
              v-model="currentUser.password"
              placeholder="请输入密码"
            />
          </el-form-item>
          <el-form-item
            v-else
            key="modify"
            label="新密码"
          >
            <el-input
              show-password
              v-model="currentUser.password"
              placeholder="不填则表示不修改"
            />
          </el-form-item>
          <el-form-item label="性别" prop="gender">
            <el-select v-model="currentUser.gender" placeholder="请选择用户性别">
              <el-option
                v-for="role in genderOptions"
                :key="role.id"
                :label="role.genderLabel"
                :value="role.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select
              v-model="currentUser.source"
              filterable
              allow-create
              default-first-option
              placeholder="请选择用户来源"
            >
              <el-option
                v-for="role in sourceOptions"
                :key="role.value"
                :label="role.label"
                :value="role.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input type="text" v-model.trim="currentUser.email" />
          </el-form-item>
          <el-form-item label="部门" prop="department">
            <el-input type="text" v-model="currentUser.department" />
          </el-form-item>
          <el-form-item label="职位" prop="position">
            <el-input type="text" v-model="currentUser.position" />
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <!-- 用户角色 -->
      <el-tab-pane label="用户角色" name="role">
        <CommonVxeTable ref="fatherRoleRef" v-bind="roleTableConfig" @sonEvent="sonEvent" />
      </el-tab-pane>
      <!-- 用户参数 -->
      <el-tab-pane label="用户参数" name="param">
        <span>卫星选择：</span>
        <el-select
          v-model="satelliteCheckKeys"
          placeholder="请选择卫星"
          multiple
          collapse-tags
          v-loading="isSatelliteOptionsLoading"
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
          @click="updateParamAssignInfo"
          style="margin-left: 20px"
          >确定</el-button
        >
        <CommonVxeTable ref="fatherParamRef" v-bind="paramTableConfig" @sonEvent="sonEvent" />
      </el-tab-pane>
      <!-- 用户资源 -->
      <el-tab-pane label="用户资源" name="resource" :disabled="satelliteCheckKeys.length === 0">
        <CommonVxeTable ref="fatherResourceRef" v-bind="resourceTableConfig" @sonEvent="sonEvent" />
      </el-tab-pane>
    </el-tabs>
    <!-- 底部按钮 -->
    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        :type="mode === 'create' ? 'success' : 'primary'"
        :loading="isOperating"
        :disabled="isOperating"
        @click="createOrModifyUser"
        >{{ mode === 'create' ? '创 建' : '修 改' }}
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'
import { checkUsername, checkNickname, validateEmail, validatePassword } from '@/utils/validate'
import _ from 'lodash'
import systemManagementMixin from '@/mixins/systemManagementMixin'
import CommonVxeTable from 'components/CommonVxeTable'
import { roleTableConfig, paramTableConfig, resourceTableConfig } from './config/config'

export default {
  mixins: [systemManagementMixin],
  components: {
    CommonVxeTable,
  },
  data() {
    const validateMobile = (_, value, callback) => {
      if (!value) {
        return callback(new Error('手机号不能为空'))
      }
      const pattern = /^[1][3,4,5,7,8][0-9]{9}$/
      if (pattern.test(value)) {
        if (value !== this.originMobile) {
          this.getUserDepartmentInfo(value)
        }
        callback()
      } else {
        callback(new Error('请输入正确的手机号'))
      }
    }
    const validateTelephone = (_, value, callback) => {
      if (!value) {
        return callback()
      }
      const pattern =  /^[0-9]{0,10}$/
      if (pattern.test(value)) {
        callback()
      } else {
        callback(new Error('座机号只能为数字，不超过10位'))
      }
    }
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '用户添加',
        modify: '用户编辑',
      },
      activeTab: 'info',
      roleTreeLoading: false,
      paramTreeLoading: false,
      isSatelliteOptionsLoading: false,
      resourceTreeLoading: false,
      rules: {
        username: [{ required: true, validator: checkUsername, trigger: 'blur' }],
        nickname: [{ required: true, validator: checkNickname, trigger: 'blur' }],
        mobile: [{ required: true, validator: validateMobile, trigger: 'blur' }],
        telephone: [{ validator: validateTelephone, trigger: 'blur' }],
        password: [{ required: true, validator: validatePassword, trigger: 'blur' }],
        gender: [{ required: true, trigger: 'blur', message: '性别不能为空' }],
        email: [{ required: true, validator: validateEmail, trigger: 'blur' }],
        department: [{ required: true, trigger: 'blur', message: '部门不能为空' }],
        position: [{ required: true, trigger: 'blur', message: '职位不能为空' }],
      },
      currentUser: {}, // 当前编辑页的用户
      userRoleInfo: {}, // 用户角色信息
      userParamInfo: {}, //用户参数信息
      userResourceInfo: {}, //用户资源信息
      roleOptions: [], // 获取角色全部可选项
      userRoleTree: [], //用户角色树
      originMobile: '', //初始状态手机号
      originSatelliteIds: [], //初始状态卫星
      satelliteCheckKeys: [], //选中的卫星
      genderOptions: [
        {
          id: 0,
          genderLabel: '未知',
        },
        {
          id: 1,
          genderLabel: '男',
        },
        {
          id: 2,
          genderLabel: '女',
        },
      ], //性别可选
      sourceOptions: [], //用户所有来源列表
      paramSelectTreeData: [], // 用户参数选择树数据
      isOperating: false, // 是否正在执行操作
      isRoleTreeLoading: false, //是否角色显示树正加载
      isSatelliteOptionsLoading: false, // 是否参数显示树正加载
      assignRoles: [], //已选角色
      satelliteOptions: [], //卫星可选列表
      assignParams: [], //用户已分配参数信息
      assignResource: [],
      roleTableConfig,
      paramTableConfig,
      resourceTableConfig,
    }
  },
  mounted() {
    this.$EventBus.$on('showModifyDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.$refs.userInfoRef?.clearValidate()
      this.currentUser = _.cloneDeep(userInfo)
      this.paramTableConfig.tableData = []
      this.resourceTableConfig.tableData = []
      if (!!this.currentUser.satellites) {
        this.satelliteCheckKeys = this.currentUser.satellites.split(',')
      } else {
        this.satelliteCheckKeys = []
      }
      this.originSatelliteIds = _.cloneDeep(this.satelliteCheckKeys)
      this.originMobile = _.cloneDeep(this.currentUser.mobile)
      this.getRoleAssignInfo(this.currentUser.id)
      this.getSatelliteTree()
      this.getUserSourceList()
    })
    this.$EventBus.$on('showCreateDialog', (mode) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.$refs.userInfoRef?.clearValidate()
      this.currentUser = this.$options.data().currentUser
      this.satelliteCheckKeys = []
      this.originMobile = ''
      this.paramTableConfig.tableData = []
      this.resourceTableConfig.tableData = []
      this.getSatelliteTree()
      this.getRoleAssignInfo()
      this.getUserSourceList()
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
        case 'role':
          assignName = 'assignRoles'
          break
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
    /**
     * 
     */
    async updateParamAssignInfo() {
      await this.getParamAssignInfo()
      if(this.mode === 'create'){
        this.$refs.fatherParamRef.$refs.paramRef.setAllCheckboxRow(true)
        this.paramTableConfig.tableData.forEach(e => e.editStatus = 1)
      }
    },
    /**
     * 根据手机号获取部门信息
     */
    async getUserDepartmentInfo(mobile) {
      const res = await UserModel.getUserDepartmentInfo({ mobile })
      if (res.data.status) {
        this.$set(this.currentUser, 'department', res.data.info?.department)
        this.$set(this.currentUser, 'position', res.data.info?.position)
      }
    },
    /**
     * 切换tab
     */
    async tabClick() {
      this.paramTableConfig.tableData = []
      this.resourceTableConfig.tableData = []
      if (this.activeTab === 'param') {
        const satellites = this.$refs.fatherRoleRef.$refs.roleRef.getCheckboxRecords(true)
        this.getSatelliteIds(satellites)
        await this.getParamAssignInfo()
        if (this.mode === 'create') {
          this.$refs.fatherParamRef.$refs.paramRef.setAllCheckboxRow(true)
          this.paramTableConfig.tableData.forEach(e => e.editStatus = 1)
        }
      }
      if (this.activeTab === 'resource') {
        await this.getResourceAssignInfo()
        const { addSatellites, removeSatellites } = this.arrayDifference(this.originSatelliteIds, this.satelliteCheckKeys)
        if (this.mode === 'create') {
          this.$refs.fatherResourceRef.$refs.resourceRef.setAllCheckboxRow(true)
          this.resourceTableConfig.tableData.forEach(e => e.editStatus = 1)
        } else if(addSatellites.length || removeSatellites.length) {
          this.resourceTableConfig.tableData.forEach(e => {
            if (!this.assignResource.includes(e.id)) {
              if(addSatellites.includes(e.id.split('_')[1])) {
                e.editStatus = 1
                e.checked = true
              }
            } else if(removeSatellites.includes(e.id.split('_')[1])) {
              e.editStatus = 2
              e.checked = false
            }
          })
          this.handleCheckAction(this.resourceTableConfig.tableData, this.assignResource, 'fatherResourceRef', 'resourceRef')
        }
      }
    },
    sleep (time) {
      return new Promise((resolve) => setTimeout(resolve, time))
    },
    /* 判断力两个一维数组是否元素相同 */
    arrayDifference(arr1, arr2){
      const addSatellites = _.difference(arr2, arr1)
      const removeSatellites = _.difference(arr1, arr2)
      return { addSatellites, removeSatellites }
    },
    /* 获取勾选的卫星id */
    getCheckSatellites(satellites) {
      const satArr = satellites
        .filter((item) => {
          return item.parentId
        })
        .map((item) => {
          return item.id.split('_')[1]
        })
        //去重并去除undefined
        let arrDedup = [...new Set(satArr)].filter(e => e !== undefined)
      return arrDedup
    },
    /**
     * 获取所有卫星id并去重
     * @param {Array} satellites
     */
    getSatelliteIds(satellites) {
      let satArr = this.getCheckSatellites(satellites)
      this.satelliteCheckKeys = [...new Set([...satArr, ...this.satelliteCheckKeys])]
    },
    /* 获取用户来源列表 */
    async getUserSourceList() {
      let {
        data: { info },
      } = await RoleModel.getUserSourceList()
      this.sourceOptions = info?.filter((item) => {
        return item.value
      })
    },
    /**
     * 获取卫星自定义模板
     */
    resetLabel(id) {
      return this.mode === 'modify' && this.originSatelliteIds.includes(id) ? '已设' : ''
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
     * 新增或修改用户信息
     */
    async saveOrUpdate() {
      const {
        data: { status, info },
      } = await UserModel.saveOrUpdate(this.currentUser)
      if (status) {
        return { status, info }
      }
    },
    /**
     * 新增或修改角色
     */
    async saveOrUpdateRoles(userId) {
      this.userRoleInfo.userId = userId || this.currentUser.id
      const { addList, removeList } = this.getAddOrDelIds('roleTableConfig', 'editStatus')
      this.userRoleInfo.addList = addList
      this.userRoleInfo.removeList = removeList
      return await UserModel.assignRoles(this.userRoleInfo)
    },
    /**
     * 新增或修改参数
     */
    async saveOrUpdateParams(userId) {
      this.userParamInfo.userId = userId || this.currentUser.id
      this.userParamInfo.satList = this.satelliteCheckKeys
      const { addList, removeList } = this.getAddOrDelIds('paramTableConfig', 'editStatus')
      this.userParamInfo.addList = addList
      this.userParamInfo.removeList = removeList
      return await UserModel.assignParams(this.userParamInfo)
    },
    /**
     * 过滤掉新增或移除的id不在卫星列表中的
     */
    filterResourceBySat(addList, removeList) {
      const addListFilter = addList.filter((item) => {
        return this.satelliteCheckKeys.includes(item.split('_')[1])
      })
      const removeListFilter = removeList.filter((item) => {
        return this.satelliteCheckKeys.includes(item.split('_')[1])
      })
      return { addListFilter, removeListFilter }
    },
    /**
     * 新增或修改资源
     */
    async saveOrUpdateResource(userId) {
      this.userResourceInfo.userId = userId || this.currentUser.id
      const { addList, removeList } = this.getAddOrDelIds('resourceTableConfig', 'editStatus')
      const { addListFilter, removeListFilter } = this.filterResourceBySat(addList, removeList)
      this.userResourceInfo.addList = addListFilter
      this.userResourceInfo.removeList = removeListFilter
      return await UserModel.assignResource(this.userResourceInfo)
    },
    /**
     * 保存或修改
     */
    createOrModifyUser() {
      const satellites = this.$refs.fatherRoleRef.$refs.roleRef.getCheckboxRecords(true)
      if (!satellites.length) {
        this.$message.warning('至少选择一个角色')
        return
      }
      this.$refs.userInfoRef.validate(async (valid) => {
        if (valid) {
          this.isOperating = true
          const { info: userId, status } = await this.saveOrUpdate()
          if (status) {
            const promiseRole = await this.saveOrUpdateRoles(userId)
            const promiseParam = await this.saveOrUpdateParams(userId)
            const promiseResource = await this.saveOrUpdateResource(userId)
            if (promiseRole.data.status && promiseParam.data.status && promiseResource.data.status) {
              this.$toastUtil.showMessage('用户信息设置成功!', 'success')
            }
            this.visible = false
            this.$EventBus.$emit('refreshUserInfo')
          }
          this.isOperating = false
        } else {
          this.$message.warning('请补充完整用户信息')
          return false
        }
      })
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.user-modify-dialog__main-container {
  .avatar {
    background-color: #3e7eff !important;
    font-size: 15px !important;
    border-radius: 20% !important;
  }

  .user-info-form {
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
        height: 500px;
        overflow: scroll;
        .vxe-table-param {
          margin-top: 15px;
        }
      }
    }
  }
}
</style>
