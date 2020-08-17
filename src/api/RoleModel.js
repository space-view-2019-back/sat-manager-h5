import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取全部的角色信息(角色用户、角色菜单、角色权限)
   */
  getAllRoleInfos () {
    return axios.post(`${globalVariable.baseUrl.satManager}/user/getAllRoleInfos`, {})
  },
  /**
   * 更新角色（名称，描述，权限）
   * @param roleId 角色Id
   * @param roleName 角色名称
   * @param roleDesc 角色描述
   * @param permissionIds 角色权限
   */
  createOrUpdateRole (roleId, roleName, roleDesc, permissionIds) {
    return axios.post(`${globalVariable.baseUrl.satManager}/user/createOrUpdateRole`, {
      id: roleId,
      roleName: roleName,
      roleDesc: roleDesc,
      permissionIds: permissionIds
    })
  },
  /**
   * 删除角色(角色本身及角色拥有的菜单权限)
   * @param roleId 角色Id
   */
  removeRole (roleId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/user/removeRole`, {
      roleId: roleId
    })
  },
  /**
   * 获取所有的角色
   */
  getAllRoles () {
    return axios.post(`${globalVariable.baseUrl.satManager}/user/getAllRoles`, {})
  }
}
