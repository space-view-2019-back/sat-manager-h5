import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取所有角色
   */
  getAllRoles () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/role/getAllRoles`, {})
  }
}
