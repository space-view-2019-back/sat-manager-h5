<template>
  <div class="permission-container scroll-main">
    <el-form
      :rules="rules"
      ref="permissionForm"
      :model="form"
      class="permission-form"
      label-width="80px"
    >
      <el-form-item label="申请类型" required>
        <el-select
          v-model="form.applyType"
          placeholder="请选择申请类型"
          @change="changeType"
        >
          <el-option
            v-for="item in applyTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="申请详情" required>
        <!-- 角色申请 -->
        <div v-if="form.applyType === 1" :key="form.applyType">
          <vxe-table
            ref="userRoleRef"
            resizable
            height="400px"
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
              checkMethod: canCheckOrNot,
            }"
            @checkbox-change="selectRoleEvent($event, true)"
          >
            <vxe-column type="checkbox" title="角色名" tree-node></vxe-column>
            <vxe-column title="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getTagType(row.editStatus)">{{
                  getStatusLabel(row.editStatus)
                }}</el-tag>
              </template>
            </vxe-column>
          </vxe-table>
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
            @click="queryPkgInfo"
            style="margin-left: 20px"
            >确定</el-button
          >
          <vxe-table
            ref="paramRef"
            style="margin-top: 10px"
            resizable
            height="400px"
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
              checkMethod: canCheckOrNot,
            }"
            @checkbox-change="selectParamsEvent($event, true)"
          >
            <vxe-column type="checkbox" title="参数名" tree-node></vxe-column>
            <vxe-column title="状态" width="100" align="center" field="status">
              <template #default="{ row }">
                <el-tag :type="getTagType(row.status)">{{
                  getRoleStatusLabel(row.status)
                }}</el-tag>
              </template>
            </vxe-column>
            <vxe-column
              title="编辑状态"
              :key="2"
              width="100"
              align="center"
              field="editStatus"
            >
              <template #default="{ row }">
                <el-tag :type="getTagType(row.editStatus)">{{
                  getStatusLabel(row.editStatus)
                }}</el-tag>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
        <!-- 资源申请 -->
        <div v-if="form.applyType === 3" :key="form.applyType">
          <vxe-table
            resizable
            show-overflow
            ref="resourceRef"
            height="400px"
            :scroll-y="{ gt: 20 }"
            :loading="resourceTreeLoading"
            :row-config="{ keyField: 'id' }"
            :tree-config="{
              transform: true,
            }"
            :data="satelliteResourceTree"
            :checkbox-config="{
              labelField: 'name',
              highlight: true,
              showHeader: false,
              checkMethod: canCheckOrNot,
            }"
            @checkbox-change="selectResourceEvent($event, true)"
          >
            <vxe-column type="checkbox" title="资源名" tree-node></vxe-column>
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
        </div>
      </el-form-item>
      <el-form-item label="申请说明" prop="applyDesc">
        <el-input
          type="textarea"
          :rows="4"
          placeholder="请输入内容"
          v-model="form.applyDesc"
        >
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="personSubmit">发起申请</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import RoleModel from 'api/sat-user/RoleModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import UserModel from 'api/sat-user/UserModel'
import systemManagement from '@/mixins/systemManagement'
import PermissionModel from 'api/sat-user/PermissionModel'
import { mapState } from 'vuex'

export default {
  mixins: [systemManagement],
  name: 'permissionApplyPane',
  computed: {
    ...mapState({
      userId: (state) => state.user.id,
      satelliteIds: (state) => state.user.satellites,
    }),
  },
  data() {
    return {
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
        },
        {
          value: 2,
          label: '卫星/参数申请',
        },
        {
          value: 3,
          label: '资源申请',
        },
      ],
      roleTreeLoading: false,
      userRoleTree: [],
      resourceTreeLoading: false,
      satelliteResourceTree: [], //所有资源树信息
      satelliteCheckKeys: [], //已选卫星
      isSatelliteOptionsLoading: false, //卫星可选列表加载状态
      satelliteOptions: [], //卫星可选列表
      paramTreeLoading: false,
      satelliteParamsTree: [], //所有参数树信息
      originSatelliteIds: [],
      assignRoles: [],
      assignParams: [],
      assignResource: [],
    }
  },
  created() {
    this.getSatelliteTree()
    this.getRoleAssignInfo(this.userId)
    this.satelliteCheckKeys = this.satelliteIds?.split(',') || []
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
     * 改变类型时触发
     * @param { 1 | 2 | 3 } type
     */
    changeType(type) {
      switch (type) {
        case 1:
          this.getRoleAssignInfo(this.userId)
          break
        case 2:
          this.satelliteParamsTree = []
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
      console.log(this.satelliteCheckKeys)
      this.getParamAssignInfo()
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
          this.setRoleDefaultCheck('userRoleRef')
        })
      } finally {
        this.roleTreeLoading = false
      }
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
        userId: this.userId,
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
          this.setParamsDefaultCheck('paramRef')
        })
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
      const params = {
        userId: this.userId,
        satelliteIds: this.satelliteCheckKeys,
      }
      if (!this.satelliteCheckKeys.length) {
        this.$message.warning('请在"卫星/参数申请中选择卫星后继续...')
        return
      }
      this.resourceTreeLoading = true
      try {
        const {
          data: {
            info: { allResource, assignResource },
          },
        } = await UserModel.getResourceAssignInfo(params)
        this.assignResource = assignResource
        this.satelliteResourceTree = allResource
        this.$nextTick(() => {
          this.setResourceDefaultCheck('resourceRef')
        })
      } finally {
        this.resourceTreeLoading = false
      }
    },
    /**
     * 获取新增的applyParamList
     * @param {'userRoleTree'|'satelliteParamsTree'|'satelliteResourceTree'} tree
     */
    getAddedApplyParamList(tree) {
      let applyParamList = []
      this[tree].forEach((item) => {
        if (item.editStatus === 1) {
          applyParamList.push(item.id)
        }
      })
      return applyParamList
    },
    /**
     * 用户发起申请
     */
    personSubmit() {
      this.$refs.permissionForm.validate(async (valid) => {
        if (valid) {
          let rows = []
          let tree = ''
          switch (this.form.applyType) {
            case 1:
              rows = this.$refs.userRoleRef.getCheckboxRecords()
              tree = 'userRoleTree'
              break
            case 2:
              rows = this.$refs.paramRef.getCheckboxRecords()
              tree = 'satelliteParamsTree'
              break
            case 3:
              rows = this.$refs.resourceRef.getCheckboxRecords()
              tree = 'satelliteResourceTree'
              break
            default:
              break
          }
          if (!rows.length) {
            this.$message.warning('申请参数不能为空')
            return
          }
          this.$EventBus.$emit('refreshUserList')
          this.form.applyParamList = this.getAddedApplyParamList(tree)
          const promise = await PermissionModel.addApplyPermission(this.form)
          if (promise.data.status) {
            this.$EventBus.$emit('refreshUserList')
            this.$message.success('申请成功')
          }
        }
      })
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.permission-container {
  text-align: center;
  width: 75%;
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
}
.scroll-main {
  height: calc(100vh - 130px);
  overflow: scroll;
}
</style>
