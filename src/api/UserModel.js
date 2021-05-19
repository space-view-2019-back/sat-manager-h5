import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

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
   * 获取所有用户的信息(账号、昵称、角色)
   */
  getAllUserInfos () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/getAllUserInfos`, {})
  },
  /**
   * 创建或更新用户
   */
  createOrUpdateUser (id, userCode, nickname, password, mobile, avatar, roleIds, status) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/createOrUpdateUser`, {
      id: id,
      userCode: userCode,
      nickname: nickname,
      password: password,
      mobile: mobile,
      avatar: avatar,
      roleIdList: roleIds,
      status: status
    })
  },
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
  }
}
