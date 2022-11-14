import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

class UserProfileModel {
  /**
   * 获取用户订阅信息，查询用户订阅了哪些参数/哪些卫星或某参数有哪些用户订阅
   * @param: queryType 查询类型
   * @param: satelliteId [] 卫星id
   * @param: userId [] 用戶id
   * @param: paramId [] 參數Id
   */
  querySubscribeInfo (queryType, satelliteId, userId, paramId) {
    return axios.post(`${urlPath}/sat-basic/subscribe/querySubscribeInfo`, {
      queryCondition: JSON.stringify({
        queryType: queryType,
        satelliteIds: satelliteId,
        userIds: userId,
        paramIds: paramId
      })
    })
  }

  /**
   * 获取用户信息
   * /sat-manager/sat-basic/user/getInfo
   * */

  getUserInfo () {
    return axios.get(`${globalVariable.baseUrl.satManager}/sat-basic/user/getUserInfo`)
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
    return axios.post(`${urlPath}/sat-basic/subscribe/userUnreadMessage`, {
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
    return axios.post(`${urlPath}/sat-basic/user/resetPassword`, {
      oldPassword,
      newPassword
    })
  }

  /**
   * 删除未读消息
   * @param  messageIds 消息字符串数组
   * */
  deleteUserMessage (messageIds) {
    return axios.post(`${urlPath}/sat-basic/subscribe/deleteUserMessage`, { messageIds })
  }

  /**
   * 设置消息已读
   * @param  messageIds 消息字符串数组
   * */
  setMessageRead (messageIds) {
    return axios.post(`${urlPath}/sat-basic/subscribe/setMessageRead`, { messageIds })
  }

  /**
   * 设置全部消息已读
   * */
  allMessageRead () {
    return axios.post(`${urlPath}/sat-basic/subscribe/allMessageRead`, {})
  }

  /**
   * 删除所有用户订阅信息创
   * */
  deleteAllMessage () {
    return axios.post(`${urlPath}/sat-basic/subscribe/deleteAllMessage`, {})
  }

  /**
   * 用户可订阅的参数
   * */
  subscribableParamList ({
                           size,
                           current
                         }) {
    return axios.post(`${urlPath}/sat-basic/subscribe/parasWithPermission`, {
      size,
      current
    })
  }

  /**
   * 用户已订阅的卫星
   * */
  subscribableSatList () {
    return axios.post(`${urlPath}/sat-basic/subscribe/subscribableSat`, {})
  }

  /**
   * 用户已订阅的卫星参数
   * */
  subscribableParam () {
    return axios.post(`${urlPath}/sat-basic/subscribe/subscribableParam`, {})
  }

  /**
   * 获取所有角色的信息
   * /sat-manager/sat-basic/role/getAllRoleInfos
   * */
  getAllRoleInfos () {
    return axios.post(`${urlPath}/sat-basic/role/getAllRoleInfos`, {})
  }

  /**
   * 添加用户申请
   * @param params 参数
   * */
  userApplication (params) {
    return axios.post(`${urlPath}/sat-basic/user/userapplication`, {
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
    return axios.post(`${urlPath}/sat-basic/subscribe/satSubscribeConfig`, {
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
    return axios.post(`${urlPath}/sat-basic/subscribe/paramSubscribeConfig`, {
      isPushPara,
      paraIds,
      isPushParamRule
    })
  }

  /**
   * 新增参数订阅
   *  @param params  需要修改的参数id集合
   *  @param groupId  分组ID
   * */
  saveUserSubscribe ({
                       params,
                       groupId
                     }) {
    return axios.post(`${urlPath}/sat-basic/subscribe/saveSubscribe`, {
      subscribeCondition: JSON.stringify(params),
      groupId
    })
  }

  /**
   * 首页查询卫星过境实时遥测参数列表
   * */
  queryLatestAndSubscribe () {
    return axios.post(`${urlPath}/sat-basic/subscribe/queryLatestAndSubscribe`, {})
  }

  /**
   * 首页查询卫星过境实时遥测参数列表
   * */
  setMessageReadByHome (messageIds) {
    return axios.post(`${urlPath}/sat-basic/subscribe/setMessageReadByHome`, {
      messageIds
    })
  }
}

export default new UserProfileModel()
