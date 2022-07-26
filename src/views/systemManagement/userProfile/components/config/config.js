function getStatusType(status) {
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
}
function getStatusLabel(status) {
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
}
export const roleTableConfig = {
  height: 400,
  refs: 'roleRef',
  loading: false,
  tableData: [],
  isShowEditStatus: false,
  getStatusType,
  getStatusLabel,
}
export const paramTableConfig = {
  height: 400,
  refs: 'paramRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: false,
  getStatusType,
  getStatusLabel,
}
export const resourceTableConfig = {
  height: 400,
  refs: 'resourceRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: false,
  getStatusType,
  getStatusLabel,
}
export const detailTableConfig = {
  height: 450,
  refs: 'detailsRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: false,
  getStatusType: (status) => {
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
  getStatusLabel: (status) => {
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
  checkboxConfig: {
    checkField: 'checked',
    labelField: 'name',
    showHeader: false,
    checkMethod: () => {
      return false
    },
  },
}
