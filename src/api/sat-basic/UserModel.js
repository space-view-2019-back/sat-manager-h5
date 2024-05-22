import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 用户登录
   * @param userCode 用户名
   * @param password 用户密码
   */
  doLogin(userCode, password) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/user/login`, {
      username: userCode,
      password: password,
    })
  },

  sendSmsCode(mobile) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/sendSmsCode`, {
      mobile,
    })
  },
  doLoginByMobile(mobile, smsCode) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/loginByMobile`,
      {
        mobile,
        smsCode,
      }
    )
  },
  /**
   * 用户登录
   */
  logout() {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/logout`, {})
  },
  /**
   * 获取当前登录用户的所有信息(id、userCode、nickname、roles、menus、permissions）
   */
  getInfo() {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/getUserDetail`)
  },
  /**
   * 获取权限菜单列表（左侧导航栏）
   */
  getAuthMenuList() {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getAuthMenuList`
    )
  },
  /**
   * 是否放行
   * @param url 路由url
   */
  isPass(url) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/isPass`, {
      url: url,
    })
  },
  /**
   * 通过角色名称获取用户列表
   * @param roleName 角色名称
   */
  getByRoleName(roleName) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getByRoleName`,
      {
        roleName: roleName,
      }
    )
  },
  /**
   * 查询用户拥有权限的的星座卫星信息
   * @param menuId 可选，若传入，则传入对应页面用户拥有权限的星座卫星信息
   */
  queryAuthedSatelliteGroup(menuId = null) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/queryAuthedSatelliteGroup`,
      {
        menuId: menuId,
      }
    )
  },
  /**
   * 获取用户拥有权限的遥测包信息和参数信息
   * @param satelliteId 卫星id,可为空
   * @param {Boolean} isQueryGroup 是否追加查询分组信息
   */
  queryAuthedParamGroup(
    satelliteId = '',
    isQueryGroup = false,
    showParamIdMapping = false
  ) {
    return axios.post(`${BaseUrl}/sat-basic/user/queryAuthedParamGroup`, {
      satelliteId,
      isQueryGroup,
      showParamIdMapping,
    })
  },
  /**
   * 查询用户拥有权限的参数id
   * @param userId 用户id
   */
  queryAuthedParamIdByUserId(userId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/queryAuthedParamIdByUserId`,
      {
        userId,
      }
    )
  },
  /**
   * 获取所有用户的信息(id、用户名、昵称、部门、手机号、座机、email、状态、角色)
   */
  getAllUserInfos(params) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getUserListByPage`,
      params
    )
  },
  /**
   * 获取用户列表
   */
  getAllUser() {
    return axios.get(`${BaseUrl}/sat-basic/user/getAllUser`)
  },
  /**
   * 获取发送用户
   */
  getSendDirectlyUser(params) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getSendDirectlyUser`,
      params
    )
  },
  /**
   * 修改用户状态：禁用、正常、审核中、风险
   */
  toggleUserStatus(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/changeUserStatus`,
      user
    )
  },
  /**
   * 创建或修改用户
   */
  saveOrUpdate(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/saveOrUpdate`,
      user
    )
  },
  /**
   * 根据角色名称查询角色用户
   */
  getUsersByRoleName(satelliteId, roleName) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getUsersByRoleName`,
      {
        satelliteId: satelliteId,
        roleName: roleName,
      }
    )
  },
  /**
   * 新增或修改订阅组
   * @param subscribeGroup
   * */
  saveOrUpdateGroup(subscribeGroup) {
    return axios.postJson(`${BaseUrl}/sat-basic/subscribe/batchSubscribe`, subscribeGroup)
  },
  /**
   *查询用户订阅组信息及其下参数信息
   * /sat-basic/subscribe/querySubscribeParamGroup
   * */
  querySubscribeParamGroup() {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/subscribe/querySubscribeParamGroup`,
      {}
    )
  },
  /**
   * 查询订阅组信息
   * /sat-basic/subscribe/querySubscribeGroup
   * */
  querySubscribeGroup(subscribeGroup) {
    return axios.post(
      `${BaseUrl}/sat-basic/subscribe/querySubscribeGroup`,
      subscribeGroup
    )
  },
  /**
   * 删除订阅信息
   * /sat-basic/subscribe/queryGroupMsg
   * */
  cancelSubscribe(id) {
    return axios.post(`${BaseUrl}/sat-basic/subscribe/cancelSubscribe`, { id })
  },
  /**
   * 删除订阅组
   * /sat-basic/subscribe/deleteAllGroup
   * */
  deleteAllGroup(ids) {
    return axios.post(`${BaseUrl}/sat-basic/subscribe/deleteAllGroup`, { ids })
  },
  /**
   * 通过运管平台查询数据平台token
   */
  getPlatformToken() {
    return axios.post(`${BaseUrl}/sat-basic/user/getPlatToken`)
  },
  /**
   * 获取用户分配参数信息
   */
  getParamAssignInfo(params) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/getParamAssignInfo`,
      params
    )
  },
  /**
   * 获取用户分配资源信息
   */
  getResourceAssignInfo(params) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/menu/getResourceAssignInfo`,
      params
    )
  },
  /**
   * 新增或更新用户角色信息
   */
  assignRoles(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/assignRoles`,
      user
    )
  },
  /**
   * 新增或更新用户参数信息
   */
  assignParams(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/assignParams`,
      user
    )
  },
  /**
   * 新增或更新用户资源信息
   */
  assignResource(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/assignResource`,
      user
    )
  },
  /**
   * 根据手机号获取部门信息
   */
  getUserDepartmentInfo(mobile) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getUserDepartmentInfo`,
      mobile
    )
  },
  /**
   * 验证用户名是否已存在
   */
  checkUser(username) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/checkUser`, {
      username,
    })
  },
  /**
   * 验证手机号是否已存在
   */
  checkMobile(mobile) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/checkMobile`, {
      mobile,
    })
  },
  /**
   * 注册用户
   */
  registerUser(user) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/register`,
      user
    )
  },
  /**
   * 强制注销用户
   */
  userLogout(userId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/userLogout`, {
      userId,
    })
  },
  /**
   * 获取用户消息
   */
  getUserMessage(msgType) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getUserMessage`,
      {
        msgType: msgType,
      }
    )
  },
  /**
   * 获取用户消息
   */
  getUserScreenMessage(satelliteName, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/getUserScreenMessage`,
      {
        satelliteName,
        startTime,
        endTime,
      }
    )
  },
  /**
   * 删除用户
   */
  removeUser(userId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/user/remove`, {
      userId,
    })
  },
  /**
   * 获取logo信息
   */
  getLogoInfo() {
    return axios.get(`${globalVariable.baseUrl.satManager}/sat-basic/user/getLogoInfo`)
  },
  /**
   * 获取logo信息
   */
  getLogoConfigInfo() {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/system/logoConfigInfo`
    )
  },
  /**
   * 更换logo
   */
  updateLogoConfig(form) {
    return axios.postFile(
      `${globalVariable.baseUrl.satManager}/sat-basic/system/updateLogoConfig`,
      form
    )
  },
}
