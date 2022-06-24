export default {
  data() {
    return {}
  },
  methods: {
    getRoleStatusLabel(status) {
      switch (status) {
        case 0:
          return '原始状态'
        case 1:
          return '自定义新增'
        case 2:
          return '自定义删除'
        default:
          console.log(status)
          return '未知'
      }
    },
    getTagType(status) {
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
    getStatusLabel(status) {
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
    getApplyTagType(status) {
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
    getApplyStatusLabel(status) {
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
    getApplyType(applyType) {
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
    getHandleType(handleStatus) {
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
    getHandleStatus(handleStatus) {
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
     * 勾选参数节点事件
     * @param { Boolean } noChange
     * @param { Boolean | undefined} noChange 为true时，不允许修改状态
     */
    selectRoleEvent({ checked, row }, noChange) {
      this.updateRowState(row, checked, 'assignRoles', noChange)
    },
    /**
     * 勾选参数节点事件
     * @param { Boolean | undefined} noChange 为true时，不允许修改状态
     */
    selectParamsEvent({ checked, row }, noChange) {
      this.updateRowState(row, checked, 'assignParams', noChange)
    },
    /**
     * 勾选资源节点事件
     * @param { Boolean | undefined} noChange 为true时，不允许修改状态
     */
    selectResourceEvent({ checked, row }, noChange) {
      this.updateRowState(row, checked, 'assignResource', noChange)
    },
    /**
     * 递归卫星参数行状态
     * @param { 'assignRoles' | 'assignParams' | 'assignResource' } type
     * @param { Boolean | undefined} noChange 为true时，不允许修改状态
     */
    updateRowState(row, checked, type, noChange) {
      if (this[type]?.includes(row.id)) {
        noChange || (row.editStatus = checked ? 0 : 2)
      } else {
        row.editStatus = checked ? 1 : 0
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
    setParamsDefaultCheck(refName) {
      let checkRows = []
      this.assignParams.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
    /**
     * 设置资源缺省勾选状态
     */
    setResourceDefaultCheck(refName) {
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
    setRoleDefaultCheck(refName) {
      let checkRows = []
      this.assignRoles.forEach((id) => {
        checkRows.push(this.$refs[refName].getRowById(id))
      })
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
    /**
     * 设置禁止勾选
     */
    canCheckOrNot({ row }) {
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
  },
}
