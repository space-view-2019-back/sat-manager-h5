import axios from '../utils/http'
import globalVariable from '../utils/globalVariable'

export default {
  /**
   * 获取角色菜单
   * @param roleId roleId
   */
  getRoleMenus (roleId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/menu/getRolesMenus`, { roleId: roleId })
  }
}
