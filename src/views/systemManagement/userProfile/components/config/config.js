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
  isShowEditStatus: true,
  getStatusType,
  getStatusLabel,
}
export const paramTableConfig = {
  height: 400,
  refs: 'paramRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: true,
  getStatusType,
  getStatusLabel,
}
export const resourceTableConfig = {
  height: 400,
  refs: 'resourceRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: true,
  getStatusType,
  getStatusLabel,
}
export const detailTableConfig = {
  height: 450,
  refs: 'detailsRef',
  loading: false,
  tableData: [],
  isShowStatus: true,
  isShowEditStatus: true,
  getStatusType,
  getStatusLabel,
  checkboxConfig: {
    checkField: 'checked',
    labelField: 'name',
    showHeader: false,
    checkMethod: () => {
      return false
    },
  },
}
