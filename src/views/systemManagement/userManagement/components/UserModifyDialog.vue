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
            <el-input
              type="text"
              v-model="currentUser.username"
              :disabled="mode === 'modify'"
            />
          </el-form-item>
          <el-form-item label="昵称" prop="nickname">
            <el-input type="text" v-model="currentUser.nickname" />
          </el-form-item>
          <el-form-item label="手机号" prop="mobile">
            <el-input type="text" v-model.trim="currentUser.mobile" />
          </el-form-item>
          <el-form-item label="座机号">
            <el-input type="text" v-model="currentUser.telephone" />
          </el-form-item>
          <el-form-item
            :label="mode === 'create' ? '密码' : '新密码'"
            :required="mode === 'create'"
          >
            <el-input
              show-password
              v-model="currentUser.password"
              :placeholder="mode === 'create' ? '' : '不填则表示不修改'"
            />
          </el-form-item>
          <el-form-item label="性别" prop="gender">
            <el-select
              v-model="currentUser.gender"
              placeholder="请选择用户性别"
            >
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
        <vxe-table
          ref="userRoleRef"
          resizable
          border="inner"
          height="450px"
          :loading="roleTreeLoading"
          :scroll-y="{ gt: 20 }"
          :row-config="{ keyField: 'id' }"
          :tree-config="{
            transform: true,
            rowField: 'id',
            parentField: 'parentId',
          }"
          :data="userRoleTree"
          :checkbox-config="{
            labelField: 'name',
            highlight: true,
            showHeader: false,
          }"
          @checkbox-change="selectRoleEvent"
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
      <!-- 用户参数 -->
      <el-tab-pane label="用户参数" name="param">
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
            :loading="paramTreeLoading"
            :scroll-y="{ gt: 20 }"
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
                <el-tag :type="getTagType(row.status)">{{
                  getRoleStatusLabel(row.status)
                }}</el-tag>
              </template>
            </vxe-column>
            <vxe-column title="编辑状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getTagType(row.editStatus)">{{
                  getStatusLabel(row.editStatus)
                }}</el-tag>
              </template>
            </vxe-column>
          </vxe-table>
        </template>
      </el-tab-pane>
      <!-- 用户资源 -->
      <el-tab-pane
        label="用户资源"
        name="resource"
        :disabled="satelliteCheckKeys.length === 0"
      >
        <vxe-table
          border="inner"
          resizable
          show-overflow
          ref="resourceRef"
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
          <vxe-column title="状态" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="getTagType(row.status)">{{
                getRoleStatusLabel(row.status)
              }}</el-tag>
            </template>
          </vxe-column>
          <vxe-column title="编辑状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getTagType(row.editStatus)">{{
                getStatusLabel(row.editStatus)
              }}</el-tag>
            </template>
          </vxe-column>
        </vxe-table>
      </el-tab-pane>
    </el-tabs>
    <!-- 底部按钮 -->
    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        :type="mode === 'create' ? 'success' : 'primary'"
        :disabled="isOperating"
        @click="createOrModifyUser"
        >{{ mode === 'create' ? '创建' : '修改' }}
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'
import { checkUsername, validateEmail } from '@/utils/validate'
import { cloneDeep } from 'lodash'
import systemManagement from '@/mixins/systemManagement'

export default {
  mixins: [systemManagement],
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
        username: [
          { required: true, validator: checkUsername, trigger: 'blur' },
        ],
        nickname: [
          { required: true, trigger: 'blur', message: '昵称不能为空' },
        ],
        mobile: [
          { required: true, validator: validateMobile, trigger: 'blur' },
        ],
        gender: [{ required: true, trigger: 'blur', message: '性别不能为空' }],
        email: [{ required: true, validator: validateEmail, trigger: 'blur' }],
        department: [
          { required: true, trigger: 'blur', message: '部门不能为空' },
        ],
        position: [
          { required: true, trigger: 'blur', message: '职位不能为空' },
        ],
      },
      currentUser: {}, // 当前编辑页的用户
      userRoleInfo: {}, // 用户角色信息
      userParamInfo: {}, //用户参数信息
      userResourceInfo: {}, //用户资源信息
      roleOptions: [], // 获取角色全部可选项
      userRoleTree: [], //用户角色树
      satelliteParamsTree: [], //用户参数树
      satelliteResourceTree: [], //用户资源树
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
    }
  },
  mounted() {
    this.$EventBus.$on('showModifyDialog', (mode, userInfo) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = cloneDeep(userInfo)
      this.satelliteParamsTree = []
      if (!!this.currentUser.satellites) {
        this.satelliteCheckKeys = this.currentUser.satellites.split(',')
      } else {
        this.satelliteCheckKeys = []
      }
      this.originSatelliteIds = cloneDeep(this.satelliteCheckKeys)
      this.originMobile = cloneDeep(this.currentUser.mobile)
      this.getRoleAssignInfo(this.currentUser.id)
      this.getSatelliteTree()
      this.getUserSourceList()
    })
    this.$EventBus.$on('showCreateDialog', (mode) => {
      this.activeTab = 'info'
      this.mode = mode
      this.visible = true
      this.currentUser = this.$options.data().currentUser
      this.satelliteCheckKeys = []
      this.originMobile = ''
      this.satelliteResourceTree = []
      this.getSatelliteTree()
      this.getRoleAssignInfo()
      this.getUserSourceList()
    })
    ///////////////
  },
  beforeDestroy() {
    this.$EventBus.$off('showModifyDialog')
    this.$EventBus.$off('showCreateDialog')
  },
  methods: {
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
    tabClick() {
      if (this.activeTab === 'param') {
        const satellites = this.$refs.userRoleRef.getCheckboxRecords(true)
        this.getSatelliteIds(satellites)
        this.getParamAssignInfo()
      }
      if (this.activeTab === 'resource') {
        this.getResourceAssignInfo()
      }
    },
    /**
     * 获取所有卫星id并去重
     * @param {Array} satellites
     */
    getSatelliteIds(satellites) {
      const satArr = satellites
        .filter((item) => {
          return item.parentId
        })
        .map((item) => {
          return item.id.split('_')[1]
        })
      this.satelliteCheckKeys = [
        ...new Set([...satArr, ...this.satelliteCheckKeys]),
      ]
    },
    /**
     * 勾选参数节点事件
     */
    selectRoleEvent({ checked, row }) {
      this.updateRowState(row, checked, 'assignRoles')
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
     * 获取用户角角色分配信息
     * @param {String|Undefined} id
     */
    async getRoleAssignInfo(id) {
      this.userRoleTree = []
      this.assignRoles = []
      this.roleTreeLoading = true
      try {
        const {
          data: {
            info: { allRoles, assignRoles },
          },
        } = await RoleModel.getRoleAssignInfo(id)
        this.assignRoles = assignRoles
        this.userRoleTree = allRoles
        this.$nextTick(() => {
          this.mode === 'modify' && this.setRoleDefaultCheck('userRoleRef')
        })
      } finally {
        this.roleTreeLoading = false
      }
    },
    /**
     * 设置角色缺省勾选状态
     */
    setRoleDefaultCheck(refName) {
      let checkRows = []
      this.assignRoles.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
    /**
     * 获取卫星自定义模板
     */
    resetLabel(id) {
      return this.mode === 'modify' && this.originSatelliteIds.includes(id)
        ? '已设'
        : ''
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
     * 获取用户分配参数信息
     */
    async getParamAssignInfo() {
      this.assignParams = []
      this.satelliteParamsTree = []
      if (!this.satelliteCheckKeys.length) return
      const params = {
        satelliteIds: this.satelliteCheckKeys,
        userId: this.currentUser.id,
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
        // this.$refs.paramRef.reloadData(this.satelliteParamsTree).then(() => {
        //   this.mode === 'modify' && this.setParamsDefaultCheck('paramRef')
        // })
      } finally {
        this.paramTreeLoading = false
      }
    },
    /**
     * 获取用户分配资源信息
     */
    async getResourceAssignInfo() {
      this.assignResource = []
      this.satelliteResourceTree = []
      this.resourceTreeLoading = true
      const params = {
        userId: this.currentUser.id,
        satelliteIds: this.satelliteCheckKeys,
      }
      if (!this.satelliteCheckKeys.length) return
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
     * 获取新增和删除的参数或资源id
     * @param {'userRoleTree'|'satelliteParamsTree'} tree
     */
    getAddOrDelIds(tree) {
      let addList = []
      let removeList = []
      this[tree].forEach((item) => {
        if (item.editStatus === 1) {
          addList.push(item.id)
        } else if (item.editStatus === 2) {
          removeList.push(item.id)
        }
      })
      return { addList, removeList }
    },
    /**
     * 是否勾选了角色ID
     */
    // hasRoleOrNot(satellites) {
    //   return satellites.some((item) => {
    //     return item.parentId === undefined
    //   })
    // },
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
      const { addList, removeList } = this.getAddOrDelIds('userRoleTree')
      this.userRoleInfo.addList = addList
      this.userRoleInfo.removeList = removeList
      await UserModel.assignRoles(this.userRoleInfo)
    },
    /**
     * 新增或修改参数
     */
    async saveOrUpdateParams(userId) {
      this.userParamInfo.userId = userId || this.currentUser.id
      this.userParamInfo.satList = this.satelliteCheckKeys
      const { addList, removeList } = this.getAddOrDelIds('satelliteParamsTree')
      this.userParamInfo.addList = addList
      this.userParamInfo.removeList = removeList
      await UserModel.assignParams(this.userParamInfo)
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
      const { addList, removeList } = this.getAddOrDelIds(
        'satelliteResourceTree'
      )
      const { addListFilter, removeListFilter } = this.filterResourceBySat(
        addList,
        removeList
      )
      this.userResourceInfo.addList = addListFilter
      this.userResourceInfo.removeList = removeListFilter
      await UserModel.assignResource(this.userResourceInfo)
    },
    /**
     * 保存或修改
     */
    createOrModifyUser() {
      const satellites = this.$refs.userRoleRef.getCheckboxRecords(true)
      if (!satellites.length) {
        this.$message.warning('至少选择一个角色')
        return
      }
      this.$refs.userInfoRef.validate(async (valid) => {
        if (valid) {
          this.isOperating = false
          const { info: userId, status } = await this.saveOrUpdate()
          if (status) {
            Promise.all([
              this.saveOrUpdateRoles(userId),
              this.saveOrUpdateParams(userId),
              this.saveOrUpdateResource(userId),
            ]).then(() => {
              this.$toastUtil.showMessage('用户信息设置成功!', 'success')
              this.visible = false
              this.$EventBus.$emit('refreshUserInfo')
              this.isOperating = false
            })
          }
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
