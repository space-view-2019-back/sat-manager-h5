import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取角色菜单
   * @param roleId roleId
   */
  getRoleMenus (roleId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getRolesMenus`, { roleId: roleId })
  },
  /**
   * 获取角色菜单
   */
  getMenuTreeByPermissions () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getMenuTreeByPermissions`, {})
  },
  /**
   * 获取系统菜单树
   */
  getMenuTree () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getMenuTree`, {})
  },
  /**
   * 获取 key-MenuId value-Permission 的Map
   */
  getMenuIdPermissionsMap () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getMenuIdPermissionsMap`, {})
  },
  /**
   * 通过Url获取整个菜单树
   * @param url 子菜单路由地址
   */
  getMenuListByUrl (url) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getMenuListByUrl`, {
      url: url
    })
  },
  /**
   * 通过url找到Menu对象
   * @param url 菜单url
   */
  getMenuByUrl (url) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/menu/getMenuByUrl`, {
      url: url
    })
  }
}
