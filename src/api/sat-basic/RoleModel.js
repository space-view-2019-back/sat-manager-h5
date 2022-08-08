import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取所有角色
   */
  getAllRoles () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/role/getAllRoles`, {})
  },

  /**
   * 获取用户来源列表
   */
  getUserSourceList () {
    return axios.get(`${globalVariable.baseUrl.satManager}/sat-basic/user/getUserSourceList`)
  },

  /**
   * 获取角色列表
   */
  getRoleAssignInfo (userId) {
    return axios.get(`${globalVariable.baseUrl.satManager}/sat-basic/role/getRoleAssignInfo`, {
      userId
    })
  },

  /**
   * 获取角色列表分页
   */
  getRoleListByPage () {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/role/getRoleListByPage`, {
      size: 5000,
      current: 1
    })
  },

  /**
   * 添加或修改角色
   */
  saveOrUpdate (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/role/saveOrUpdate`, params)
  },

  /**
   * 删除角色
   */
  removeRoleById (roleId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/role/remove`, { roleId })
  },

  /**
   * 更新角色参数分配
   */
  assignParams (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/role/assignParams`, params)
  },

  /**
   * 更新角色资源分配信息
   */
  assignResource (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/role/assignResource`, params)
  },

  /**
   * 获取角色卫星列表
   */
  getRoleSatelliteList () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/role/roleSatelliteList`)
  },
}
