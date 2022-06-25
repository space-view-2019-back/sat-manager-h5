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
  },
  /**
   * 添加或修改目录
   */
  saveOrUpdateCatalogue (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/saveOrUpdateCatalogue`, params)
  },
  /**
   * 添加或修改菜单
   */
  saveOrUpdateMenu (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/saveOrUpdateMenu`, params)
  },
  /**
   * 添加或修改资源
   */
  saveOrUpdateResource (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/saveOrUpdateResource`, params)
  },
  /**
   * 获取目录列表
   */
  getCatalogueList () {
    return axios.get(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/getCatalogueList`)
  },
  /**
   * 获取菜单列表
   */
  getMenuList () {
    return axios.get(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/getMenuList`)
  },
    /**
   * 获取菜单选择列表
   */
  getSelectMenuList () {
    return axios.get(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/getSelectMenuList`)
  },
  /**
   * 删除菜单
   */
  removeMenuOrResource (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManagerTest}/sat-user/menu/removeMenu`, params)
  },
}
