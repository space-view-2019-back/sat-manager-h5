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
              class="avatar"
              shape="square"
              :size="60"
            >{{ currentUser.nickname }}</el-avatar>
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
            <el-input type="text" v-model="currentUser.telephone" auto-complete="new-password" />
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
              auto-complete="new-password"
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
              auto-complete="new-password"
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
        <div style="text-align: left; margin: 5px 10px 0">
          <el-button type="primary" plain @click="getRoleIdsAndSatelliteIds">应用</el-button>
        </div>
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
          @visible-change="updateParamAssignInfo"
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
        <CommonVxeTable ref="fatherParamRef" v-bind="paramTableConfig" @sonEvent="sonEvent" />
      </el-tab-pane>
      <!-- 用户资源 -->
      <el-tab-pane label="用户资源" name="resource"
                   :disabled="satelliteCheckKeys.length === 0">
        <CommonVxeTable ref="fatherResourceRef" v-bind="resourceTableConfig" @sonEvent="sonEvent"/>
      </el-tab-pane>
    </el-tabs>
    <!-- 底部按钮 -->
    <div slot="footer" :class="{'footer-btns': mode === 'modify'}">
      <el-popconfirm
        cancel-button-text="取消"
        confirm-button-text="确定"
        icon="el-icon-info"
        icon-color="red"
        title="是否确认删除此用户?"
        v-if="mode === 'modify'"
        @confirm="removeUser(currentUser.id)"
      >
        <el-button slot="reference" type="danger">删除</el-button>
      </el-popconfirm>
      <div>
        <el-button @click="visible = false">取 消</el-button>
        <el-button
          :type="mode === 'create' ? 'success' : 'primary'"
          :loading="isOperating"
          :disabled="isOperating || (mode ==='create' && activeTab !== 'resource')"
          @click="createOrModifyUser"
          >{{ mode === 'create' ? '创 建' : '修 改' }}
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/sat-basic/RoleModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import UserModel from 'api/sat-basic/UserModel'
import store from 'store/store'
import { checkNickname, validateEmail, validateTelephone } from '@/utils/validate'
import _ from 'lodash'
import systemManagementMixin from '@/mixins/systemManagementMixin'
import CommonVxeTable from 'components/CommonVxeTable'
import { paramTableConfig, resourceTableConfig, roleTableConfig } from './config/config'

export default {
  mixins: [systemManagementMixin],
  components: {
    CommonVxeTable,
  },
  data() {
    const checkUsername = async (_, value, callback) => {
      if (!value) {
        return callback(new Error('用户名不能为空'));
      }
      const pattern =  /^[a-zA-Z0-9_-]{4,16}$/
      if (pattern.test(value)) {
        if (this.mode === 'modify') {
          callback()
          return
        }
        const { status, info } = await this.usernameExistOrNot(value)
        if (status && info) {
          callback(new Error('用户名已存在'))
        } else {
          callback()
        }
      } else {
        callback(new Error('4到16位 (字母, 数字, 下划线, 减号)'))
      }
    }
    const validateMobile = (_, value, callback) => {
      if (!value) {
        return callback(new Error('手机号不能为空'))
      }
      const pattern = /^[1][3,4,5,6,7,8,9][0-9]{9}$/
      if (pattern.test(value)) {
        if (value !== this.originMobile) {
          this.getUserDepartmentInfo(value)
        }
        callback()
      } else {
        callback(new Error('请输入正确的手机号'))
      }
    }
    const validatePassword = (_, value, callback) => {
      if (!value) {
        return callback()
      }
      const pattern =  /^(?![\d]+$)(?![a-zA-Z]+$)(?![^\da-zA-Z]+$).{6,}$/
      if (pattern.test(value)) {
        callback()
      } else {
        callback(new Error('密需数字、字母、特殊字符任意两种组合，且至少6位'))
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
        password: [{ validator: validatePassword, trigger: 'blur' }],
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
      preSatelliteCheckKeys: [], //前一次选中的卫星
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
      checkedRoleIds: [], // 勾选的角色id
      preCheckedRoleIds: [],// 前一次请求的角色id
      paramUpdateAble: false,
      resourceUpdateAble: false,
      roleTableConfig,
      paramTableConfig,
      resourceTableConfig,
    }
  },
  mounted() {
    this.$EventBus.$on('showModifyDialog', async (mode, userInfo) => {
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
      this.checkedRoleIds = []
      this.preSatelliteCheckKeys = []
      this.preCheckedRoleIds = []
      this.paramUpdateAble = true
      this.resourceUpdateAble = true
      this.originSatelliteIds = _.cloneDeep(this.satelliteCheckKeys)
      this.originMobile = _.cloneDeep(this.currentUser.mobile)
      await this.getRoleAssignInfo(this.currentUser.id)
      await this.getSatelliteTree()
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
      this.originSatelliteIds = []
      this.checkedRoleIds = []
      this.preSatelliteCheckKeys = []
      this.preCheckedRoleIds = []
      this.paramTableConfig.tableData = []
      this.resourceTableConfig.tableData = []
      this.paramUpdateAble = true
      this.resourceUpdateAble = true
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
    /**
     * 手动点击复选框事件
     * @param { Event } params
     */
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
     * 用户名是否存在
     */
    async usernameExistOrNot(username) {
      const { data: { status, info } } = await UserModel.checkUser(username)
      return { status, info }
    },
    /**
     * 监听卫星或角色是否变化, 如变化之后，设置参数和资源的可刷新状态为true
     */
    satellitesOrRolesChangeOrNot() {
      let satellitesChange = this.$arrayUtil.getArrayByComplement(this.satelliteCheckKeys, this.preSatelliteCheckKeys)
      let rolesChange = this.$arrayUtil.getArrayByComplement(this.checkedRoleIds, this.preCheckedRoleIds)
      let changeStatus = Boolean(satellitesChange.length || rolesChange.length)
      if (changeStatus) {
        this.paramUpdateAble = true
        this.resourceUpdateAble = true
        return { paramUpdateAble: true, resourceUpdateAble: true }
      } else {
        return { paramUpdateAble: this.paramUpdateAble, resourceUpdateAble: this.resourceUpdateAble }
      }
    },
    /**
     * 卫星发生变化，且下拉框消失时(e为false)，请求参数分配信息
     * @param { Boolean } e
     */
    async updateParamAssignInfo(e) {
      if (!e) {
        let { paramUpdateAble } = this.satellitesOrRolesChangeOrNot()
        if (paramUpdateAble) {
          await this.getParamAssignInfo(this.checkedRoleIds)
          this.paramUpdateAble = false
          this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
          this.preCheckedRoleIds = _.cloneDeep(this.checkedRoleIds)
        }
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
     * 切换tab时
     */
    async tabClick() {
      if (this.activeTab === 'param') {
        let { paramUpdateAble } = this.satellitesOrRolesChangeOrNot()
        if (!paramUpdateAble) return
        await this.getParamAssignInfo(this.checkedRoleIds)
        this.paramUpdateAble = false
        this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
        this.preCheckedRoleIds = _.cloneDeep(this.checkedRoleIds)
      } else if (this.activeTab === 'resource') {
        let { resourceUpdateAble } = this.satellitesOrRolesChangeOrNot()
        if (!resourceUpdateAble) return
        await this.getResourceAssignInfo(this.checkedRoleIds, false)
        this.resourceUpdateAble = false
        this.preSatelliteCheckKeys = _.cloneDeep(this.satelliteCheckKeys)
        this.preCheckedRoleIds = _.cloneDeep(this.checkedRoleIds)
      }
    },
    /**
     * 获取用户角色tab所选的角色id和卫星id
     */
    async getRoleIdsAndSatelliteIds() {
      if (!this.$refs.fatherRoleRef?.$refs.roleRef) {
        return
      }
      let allChecked = this.$refs.fatherRoleRef?.$refs.roleRef?.getCheckboxRecords(true)
      let roleIds = []
      let satelliteIds = []
      allChecked.forEach(e => {
        if(e.parentId && e.id){
          satelliteIds.push(e.id.split('_')[1])
          roleIds.push(e.parentId)
        }
      })
      this.satelliteCheckKeys = [...new Set(satelliteIds)]
      //只记录首次卫星id列表
      if (!this.originSatelliteIds.length) {
        this.originSatelliteIds =  _.cloneDeep(this.satelliteCheckKeys)
      }
      //记录角色id
      this.checkedRoleIds = [...new Set(roleIds)]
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
              label: satellite.cnName,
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
      // 没有新增或删除时，不调用接口
      if (addList.length || removeList.length) {
        let res = await UserModel.assignRoles(this.userRoleInfo)
        return res.data.status
      } else {
        return true
      }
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
      let satellitesChange = this.$arrayUtil.getArrayByComplement(this.satelliteCheckKeys, this.originSatelliteIds)
      // 没有卫星变化或参数新增或参数删除时，不调用接口
      if (satellitesChange.length || addList.length || removeList.length) {
        let res = await UserModel.assignParams(this.userParamInfo)
        return res.data.status
      } else {
        return true
      }
    },
    /**
     * 新增或修改资源
     */
    async saveOrUpdateResource(userId) {
      this.userResourceInfo.userId = userId || this.currentUser.id
      const { addList, removeList } = this.getAddOrDelIds('resourceTableConfig', 'editStatus')
      this.userResourceInfo.addList = addList
      this.userResourceInfo.removeList = removeList
      // 没有资源新增或资源删除时，不调用接口
      if (addList.length || removeList.length) {
        let res = await UserModel.assignResource(this.userResourceInfo)
        return res.data.status
      } else {
        return true
      }
    },
    /**
     * 保存或修改
     */
    createOrModifyUser() {
      this.$refs.userInfoRef.validate(async (valid) => {
        if (!valid) {
          this.$message.warning('请补充完整用户信息')
          return
        }
        try {
          this.isOperating = true
          const { info: userId, status } = await this.saveOrUpdate()
          if (status) {
            const promiseRole = await this.saveOrUpdateRoles(userId)
            const promiseParam = await this.saveOrUpdateParams(userId)
            const promiseResource = await this.saveOrUpdateResource(userId)
            store.dispatch('user/GetInfo')
            if (promiseRole && promiseParam && promiseResource) {
              this.$toastUtil.showMessage('用户信息设置成功!', 'success')
            }
            this.visible = false
          }
        } catch (e) {
          this.$message.error(e)
        } finally {
          this.$EventBus.$emit('refreshUserInfo')
          this.isOperating = false
        }
      })
    },
    /**
     * 删除当前用户
     */
    async removeUser(id) {
      let promise = await UserModel.removeUser(id)
      if (promise.data.status) {
        this.visible = false
        this.$message.success('用户删除成功!')
        this.$EventBus.$emit('refreshUserInfo')
        this.$EventBus.$emit('refreshQueryAllUserList', false)
      }
    }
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
  ::v-deep .el-dialog {
    max-width: 700px;
    margin-top: 10vh !important;
    .el-dialog__body {
      padding-bottom: 0px !important;
      .el-tabs__content {
        height: 480px;
        overflow: scroll;
        .vxe-table-param {
          margin-top: 15px;
        }
      }
    }
  }
  .footer-btns {
    display: flex;
    justify-content: space-between;
    &:first-child {
      margin-left: 10px;
    }
  }
}
</style>
