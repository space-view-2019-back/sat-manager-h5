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
  getUserMessage ({
                    current = 1,
                    size = 10
                  }) {
    return axios.post(`${urlPath}/sat-user/subscribe/userUnreadMessage`, {
      current,
      size
    })
  }

  /**
   * 修改密码
   * @param  oldPassword 旧密码
   * @param newPassword 新密码
   * */
  resetPassword ({
                   oldPassword,
                   newPassword
                 }) {
    return axios.post(`${urlPath}/sat-user/user/resetPassword`, {
      oldPassword,
      newPassword
    })
  }

  /**
   * 删除未读消息
   * @param  messageIds 消息字符串数组
   * */
  deleteUserMessage (messageIds) {
    return axios.post(`${urlPath}/sat-user/subscribe/deleteUserMessage`, { messageIds })
  }

  /**
   * 设置消息已读
   * @param  messageIds 消息字符串数组
   * */
  setMessageRead (messageIds) {
    return axios.post(`${urlPath}/sat-user/subscribe/setMessageRead`, { messageIds })
  }

  /**
   * 设置全部消息已读
   * */
  allMessageRead () {
    return axios.post(`${urlPath}/sat-user/subscribe/allMessageRead`, {})
  }

  /**
   * 删除所有用户订阅信息创
   * */
  deleteAllMessage () {
    return axios.post(`${urlPath}/sat-user/subscribe/deleteAllMessage`, {})
  }

  /**
   * 用户可订阅的参数
   * */
  subscribableParamList ({
                           size,
                           current
                         }) {
    return axios.post(`${urlPath}/sat-user/subscribe/parasWithPermission`, {
      size,
      current
    })
  }

  /**
   * 用户可订阅的卫星
   * */
  subscribableSatList () {
    return axios.post(`${urlPath}/sat-user/subscribe/subscribableSat`, {})
  }

  /**
   * 用户已订阅的卫星
   * */
  subscribableParam () {
    return axios.post(`${urlPath}/sat-user/subscribe/subscribableParam`, {})
  }

  /**
   * 获取所有角色的信息
   * /sat-manager/sat-user/role/getAllRoleInfos
   * */
  getAllRoleInfos () {
    return axios.post(`${urlPath}/sat-user/role/getAllRoleInfos`, {})
  }

  /**
   * 添加用户申请
   * @param params 参数
   * */
  userApplication (params) {
    return axios.post(`${urlPath}/sat-user/user/userapplication`, {
      applicationStr: JSON.stringify(params)
    })
  }

  /**
   * 添加用户申请
   * @param isSatelliteInfo 参数false
   * @param satelliteIds 参数 3,8,9
   * @param isParamAlarm  false参数
   * */
  satSubscribeConfig ({
                        isSatelliteInfo = null,
                        satelliteIds,
                        isParamAlarm = null
                      }) {
    return axios.post(`${urlPath}/sat-user/subscribe/satSubscribeConfig`, {
      isSatelliteInfo,
      satelliteIds,
      isParamAlarm
    })
  }

  /**
   * 参数订阅配置
   *  @param isPushPara 是否推送参数异常信息
   *  @param paraIds    需要修改的参数id集合
   *  @param isPushParamRule  是否推送参数规则更动
   * */
  paramSubscribeConfig ({
                          isPushPara = null,
                          paraIds,
                          isPushParamRule = null
                        }) {
    return axios.post(`${urlPath}/sat-user/subscribe/paramSubscribeConfig`, {
      isPushPara,
      paraIds,
      isPushParamRule
    })
  }

  /**
   * 新增参数订阅
   *  @param params  需要修改的参数id集合
   * */
  saveUserSubscribe (params) {
    return axios.post(`${urlPath}/sat-user/subscribe/saveSubscribe`, {
      subscribeCondition: JSON.stringify(params)
    })
  }
}

export default new UserProfileModel()
