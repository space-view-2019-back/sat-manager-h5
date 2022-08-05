import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 用户发起权限申请
   */
  addApplyPermission (user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/addApplyPermission`,
      user
    )
  },
  /**
   * 获取权限申请列表_用户
   */
  queryUserList () {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/queryUserList`,
      {
        current: 1,
        size: 5000
      }
    )
  },
  /**
   * 获取权限申请列表_管理员
   */
  queryUserApplyPermissionList () {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/queryUserApplyPermissionList
      `,
      {
        current: 1,
        size: 5000
      }
    )
  },
  /**
   * 用户撤销权限申请
   */
  cancelApply (id) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/cancelApply`,
      {
        id
      }
    )
  },
  /**
   * 权限申请详情
   */
  showApplyInfo (applyInfo) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/showApplyInfo`,
      applyInfo
    )
  },
  /**
   * 管理员权限审批
   */
  applyPermission (applyInfo) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/userPermission/applyPermission`,
      applyInfo
    )
  }
}
