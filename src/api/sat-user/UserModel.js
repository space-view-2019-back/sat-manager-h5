import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 用户登录
   * @param userCode 用户名
   * @param password 用户密码
   */
  doLogin (userCode, password) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/login`, {
      username: userCode,
      password: password
    })
  },
  /**
   * 用户登录
   */
  logout () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/logout`, {})
  },
  /**
   * 获取当前登录用户的所有信息(id、userCode、nickname、roles、menus、permissions）
   */
  getInfo () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/getInfo`, {})
  },
  /**
   /**
   * 删除用户
   */
  removeUser (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/removeUser`, {
      id: id
    })
  },
  /**
   * 是否放行
   * @param url 路由url
   */
  isPass (url) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/isPass`, {
      url: url
    })
  },
  /**
   * 通过角色名称获取用户列表
   * @param roleName 角色名称
   */
  getByRoleName (roleName) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/getByRoleName`, {
      roleName: roleName
    })
  },
  /**
   * 查询用户拥有权限的的星座卫星信息
   */
  queryAuthedSatelliteGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/queryAuthedSatelliteGroup`, {})
  },
  /**
   * 获取用户拥有权限的遥测包信息和参数信息
   * @param satelliteId 卫星id,可为空
   */
  queryAuthedParamGroup (satelliteId) {
    return axios.post(`${BaseUrl}/sat-user/user/queryAuthedParamGroup`, {
      satelliteId
    })
  },
  /**
   * 查询用户拥有权限的参数id
   * @param userId 用户id
   */
  queryAuthedParamIdByUserId (userId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/queryAuthedParamIdByUserId`, {
      userId
    })
  },
  /**
   * 获取所有用户的信息(id、用户名、昵称、部门、手机号、座机、email、状态、角色)
   */
  getAllUserInfos () {
    return axios.postJson(`${globalVariable.baseUrl.satManagerTest}/sat-user/user/getUserListByPage`, {
      size: 5000,
      current: 1
    })
  },
  /**
   * 修改用户启用状态
   * @param id 用户id
   */
  toggleUserStatus (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/toggleUserStatus`, {
      id
    })
  },
  /**
   * 创建或修改用户
   */
  createOrUpdateUser (user) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/createOrUpdateUser`, {
      user: JSON.stringify(user)
    })
  },
  /**
   * 根据角色名称查询角色用户
   */
  getUsersByRoleName (roleName) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/getUsersByRoleName`, {
      roleName
    })
  },
  /**
   * 新增或修改订阅组
   * @param subscribeGroup
   * */
  saveOrUpdateGroup (subscribeGroup) {
    return axios.post(`${BaseUrl}/sat-user/subscribe/saveOrUpdateGroup`, {
      subscribeGroup: JSON.stringify(subscribeGroup)
    })
  },
  /**
   *查询用户订阅组信息及其下参数信息
   * /sat-user/subscribe/queryAllGroup
   * */
  queryAllGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/subscribe/queryAllGroup`, {})
  },
  /**
   * 查询订阅组信息
   * /sat-user/subscribe/queryGroupMsg
   * */
  queryGroupMsg (subscribeGroup) {
    return axios.post(`${BaseUrl}/sat-user/subscribe/queryGroupMsg`, subscribeGroup)
  },
  /**
   * 删除订阅信息
   * /sat-user/subscribe/queryGroupMsg
   * */
  unSubParam (ids) {
    return axios.post(`${BaseUrl}/sat-user/subscribe/unSubParam`, { ids })
  },
  /**
   * 删除订阅组
   * /sat-user/subscribe/deleteAllGroup
   * */
  deleteAllGroup (ids) {
    return axios.post(`${BaseUrl}/sat-user/subscribe/deleteAllGroup`, { ids })
  },
  /**
   * 通过运管平台查询数据平台token
   */
  getPlatformToken () {
    return axios.post(`${BaseUrl}/sat-user/user/getPlatToken`)
  },
  /**
   * 获取用户分配参数信息
   */
  getParamAssignInfo (params) {
    return axios.post(`${globalVariable.baseUrl.satManagerTest}/sat-user/param/getParamAssignInfo`, params)
  },
}
