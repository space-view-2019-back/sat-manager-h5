import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager
// const urlPath = globalVariable.baseUrl.mockUrl1

class UserProfileModel {
  /**
   * 获取订阅信息
   * /sat-manager/sat-user/subscribe/querySubscribeInfo普通用户查询请求的userId可从用户登录session中获取；
   *管理员用户查询指定用户订阅信息时需带userId；
   *查询Type:
   *1. 查询用户订阅参数，如果带satelliteId，则查询用户订阅了某卫星的所有参数，如果不带satelliteId，则默认返回所有订阅参数；
   *2. 查询用户订阅的卫星，返回卫星的固定属性信息；
   *3. 查询某个参数/卫星有哪些用户订阅，带paramId, 返回用户~~~~信息；
   * */
  querySubscribeInfo (params) {
    return axios.post(`${urlPath}/sat-user/subscribe/querySubscribeInfo`, {
      queryCondition: JSON.stringify(params)
    })
  }

  /**
   * 获取用户信息
   * /sat-manager/sat-user/user/getInfo
   * */

  getUserInfo () {
    return axios.post(`${urlPath}/sat-user/user/getInfo`, {})
  }

  /**
   * 用户未读消息
   * @param  current 页数
   * @param size 条数
   * */
  getUserMessage ({ current = 1, size = 10 }) {
    return axios.post(`${urlPath}/sat-user/subscribe/userUnreadMessage`, { current, size })
  }

  /**
   * 修改密码
   * @param  oldPassword 旧密码
   * @param newPassword 新密码
   * */
  resetPassword ({ oldPassword, newPassword }) {
    return axios.post(`${urlPath}/sat-user/user/resetPassword`, { oldPassword, newPassword })
  }
}

export default UserProfileModel
