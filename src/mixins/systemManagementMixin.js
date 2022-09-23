import _ from 'lodash'
import threadUtil from '@/utils/threadUtil'
import UserModel from 'api/sat-basic/UserModel'
import RoleModel from 'api/sat-basic/RoleModel'

export default {
  data () {
    return {
      treeIndeterminates: [], //处于半选状态的行集合
    }
  },
  methods: {
    getRoleStatusLabel (status) {
      switch (status) {
        case 0:
          return '原始状态'
        case 1:
          return '自定义新增'
        case 2:
          return '自定义删除'
        default:
          return '未知'
      }
    },
    getTagType (status) {
      switch (status) {
        case 0:
          return 'info'
        case 1:
          return 'success'
        case 2:
          return 'danger'
        default:
          break
      }
    },
    getStatusLabel (status) {
      switch (status) {
        case 0:
          return '正常'
        case 1:
          return '新增'
        case 2:
          return '删除'
        default:
          break
      }
    },
    getApplyTagType (status) {
      switch (status) {
        case 0:
          return 'info'
        case 1:
          return ''
        case 2:
          return 'success'
        case 3:
          return 'danger'
        default:
          return ''
      }
    },
    getApplyStatusLabel (status) {
      switch (status) {
        case 0:
          return '默认'
        case 1:
          return '未审批'
        case 2:
          return '通过'
        case 3:
          return '拒绝'
        default:
          return '未知'
      }
    },
    /**
     * 获取申请种类
     * @param {1|2|3} applyType
     */
    getApplyType (applyType) {
      switch (applyType) {
        case 1:
          return '角色申请'
        case 2:
          return '卫星/参数申请'
        case 3:
          return '资源申请'
        default:
          return '未知类型'
      }
    },
    getHandleType (handleStatus) {
      switch (handleStatus) {
        case 0:
          return ''
        case 1:
          return 'warning'
        case 2:
          return 'success'
        case 3:
          return 'danger'
        case 4:
          return 'info'
        default:
          return '-'
      }
    },
    /**
     * 获取审批结果
     * @param {0|1|2|3|4} handleStatus
     */
    getHandleStatus (handleStatus) {
      switch (handleStatus) {
        case 0:
          return '审批中'
        case 1:
          return '部分同意'
        case 2:
          return '同意'
        case 3:
          return '拒绝'
        case 4:
          return '撤销'
        default:
          return '-'
      }
    },
    /**
     * 复选框勾选更新状态
     */
    selectEventAction ({checked, row}, assignName, noChange) {
      this.updateRowState(row, checked, assignName, noChange)
    },
    /**
     * 递归卫星参数行状态
     * @param { 'assignRoles' | 'assignParams' | 'assignResource' } type
     * @param { Boolean | undefined} noChange 为true时，已经存在的不允许修改状态
     */
    updateRowState (row, checked, type, noChange) {
      if (this[type]?.includes(row.id)) {
        /* assignxx数组中包含id */
        if(this.mode === 'create') {
          //新建状态时
          noChange || (row.editStatus = checked ? 1 : 2) // 新增 ： 删除
        } else {
          //编辑状态时
          noChange || (row.editStatus = checked ? 0 : 2) // 正常 ： 删除
        }
      } else {
        /* assignxx数组中不包含id */
        row.editStatus = checked ? 1 : 0 // 新增 ：正常
      }
      if (row.children?.length) {
        row.children?.forEach((item) => {
          this.updateRowState(item, checked, type, noChange)
        })
      }
    },
    /**
     * 设置参数缺省勾选状态
     */
    setParamsDefaultCheck (refName) {
      let checkRows = []
      this.assignParams.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      const startTime = new Date()
      this.$refs[refName].setCheckboxRow(checkRows, true)
      console.log(`勾选耗时${new Date() - startTime}ms`)
      console.log(checkRows)
    },
    /**
     * 设置资源缺省勾选状态
     */
    setResourceDefaultCheck (refName) {
      let checkRows = []
      this.assignResource.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      console.log(checkRows)
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
    /**
     * 设置角色缺省勾选状态
     */
    setRoleDefaultCheck (refName) {
      let checkRows = []
      this.assignRoles.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
    /**
     * 设置禁止勾选
     */
    canCheckOrNot ({ row }) {
      switch (this.applyType) {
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
     * 处理勾选状态
     */
    async handleCheckAction (tree, assignIds, fatherRefName, refName) {
      let group = _.groupBy(tree, 'parentId') // 分组
      let treeData = group[undefined] || group[null] //没有parentId的拿出来
      await threadUtil.sleep(20)
      this.handleChildCheck(treeData, null, assignIds) // 处理选中状态
      this.$refs[fatherRefName].$refs[refName].treeIndeterminates = this.treeIndeterminates
    },
    /**
     * 处理选中和半选
     */
    handleChildCheck (treeData, parent, assignData) {
      _.forEach(treeData, (item) => {
        if (item.children && item.children.length > 0) {
          //  处理选中的值
          if (this.mode === 'create' && item.required) {
            item.checked = true
            item.editStatus = 1
            item.children?.forEach(e => {
              e.checked = true
              e.editStatus = 1
            })
          } else {
            item.checked = this.handleChildCheck(item.children, item, assignData)
          }
        } else {
          // 判断叶子接点是否为选中状态
          if ((assignData.includes(item.id) && item.editStatus !== 2)) {
            //满足条件的全部为叶子结点
            item.checked = true
            if(this.mode === 'create') {
              //创建用户时，标记为新增
              item.editStatus = 1
            }
          }
        }
        // 处理半选中的状态
        if (
          (!item.checked && _.some(item.children, { checked: true })) ||
          _.some(item.children, { indeterminate: true })
        ) {
          item.indeterminate = true //半选中
          this.treeIndeterminates.push(item)
        } else {
          item.indeterminate = false //不选中
        }
      })
      return parent && _.every(parent.children, { checked: true })
    },
    /**
     * 获取新增和删除的参数或资源id
     * @param {'roleTableConfig'|'paramTableConfig'|'resourceTableConfig'} tree
     * @param {'editStatus'} status
     */
    getAddOrDelIds (tree, status) {
      let addList = []
      let removeList = []
      this[tree].tableData.forEach((item) => {
        /* 满足新增(1)或移除(2)且为叶子结点(P_开头)的数据，作为请求参数 */
        if (item[status] === 1 && item.id.includes('P_')) {
          addList.push(item.id)
        } else if (item[status] === 2 && item.id.includes('P_')) {
          removeList.push(item.id)
        }
      })
      return {
        addList,
        removeList
      }
    },
    /**
     * 获取用户角角色分配信息
     * @param {String | Undefined} id
     */
    async getRoleAssignInfo (id) {
      this.roleTableConfig.tableData = []
      this.assignRoles = []
      this.roleTableConfig.loading = true
      try {
        const {
          data: {
            info: {
              allRoles,
              assignRoles
            },
          },
        } = await RoleModel.getRoleAssignInfo(id)
        this.assignRoles = assignRoles
        allRoles?.forEach((item) => {
          item.checked = false
        })
        this.roleTableConfig.tableData = allRoles
        if (this.mode === 'create') return
        await this.handleCheckAction(allRoles, this.assignRoles, 'fatherRoleRef', 'roleRef')
      } finally {
        this.roleTableConfig.loading = false
      }
    },
    /**
     * 获取用户或角色参数分配信息
     * @param { Array } roleIds
     */
    async getParamAssignInfo (roleIds) {
      this.assignParams = []
      this.paramTableConfig.tableData = []
      if (!this.satelliteCheckKeys.length) return
      const params = {
        satelliteIds: this.satelliteCheckKeys,
        roleIds: roleIds || [this.roleInfo?.id], //角色管理
        userId: this.currentUser?.id || this.userId, //用户管理 || 权限申请
      }
      this.paramTableConfig.loading = true
      try {
        const {
          data: {
            info,
            status
          },
        } = await UserModel.getParamAssignInfo(params)
        if (!status) return
        let result = info
        let {
          assignParams,
          allParams
        } = result
        this.assignParams = assignParams
        allParams?.forEach((item) => {
          item.checked = false
        })
        this.paramTableConfig.tableData = allParams
        await this.handleCheckAction(allParams, this.assignParams, 'fatherParamRef', 'paramRef')
      } finally {
        this.paramTableConfig.loading = false
      }
    },
    /**
     * 获取用户或角色资源分配信息
     * @param { Boolean } cancelCheckAction
     */
    async getResourceAssignInfo (roleIds, cancelCheckAction = false) {
      this.resourceTableConfig.loading = true
      this.assignResource = []
      this.resourceTableConfig.tableData = []
      const params = {
        roleIds: roleIds || [this.roleInfo?.id], //角色管理
        userId: this.currentUser?.id || this.userId, //用户管理
        satelliteIds: this.satelliteCheckKeys,
      }
      try {
        const {
          data: {
            info,
            status
          },
        } = await UserModel.getResourceAssignInfo(params)
        if (!status) return
        let result = info
        let {
          assignResource,
          allResource
        } = result
        this.assignResource = assignResource
        allResource?.forEach((item) => {
          item.checked = false
        })
        this.resourceTableConfig.tableData = allResource
        if (cancelCheckAction) return
        await this.handleCheckAction(allResource, this.assignResource, 'fatherResourceRef', 'resourceRef')
      } finally {
        this.resourceTableConfig.loading = false
      }
    },
  },
}
