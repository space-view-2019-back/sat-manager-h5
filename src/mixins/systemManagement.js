export default {
  data() {
    return {}
  },
  methods: {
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
    /**
     * 勾选参数节点事件
     */
    selectParamsEvent({ checked, row }) {
      this.updateRowState(row, checked, 'assignParams')
    },
    /**
     * 勾选资源节点事件
     */
    selectResourceEvent({ checked, row }) {
      this.updateRowState(row, checked, 'assignResource')
    },
    /**
     * 递归卫星参数行状态
     * @param {'assignRoles'|'assignParams'} type
     */
    updateRowState(row, checked, type) {
      if (this[type]?.includes(row.id)) {
        row.editStatus = checked ? 0 : 2
      } else {
        row.editStatus = checked ? 1 : 0
      }
      if (row.children?.length) {
        row.children?.forEach((item) => {
          this.updateRowState(item, checked, type)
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
      this.$refs[refName].setCheckboxRow(checkRows, true)
    },
  },
}
