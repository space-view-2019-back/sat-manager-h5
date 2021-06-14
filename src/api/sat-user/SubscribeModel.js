import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取用户订阅信息，查询用户订阅了哪些参数/哪些卫星或某参数有哪些用户订阅
   * @param: queryType 查询类型
   * @param: satelliteId [] 卫星id
   * @param: userId [] 用戶id
   * @param: paramId [] 參數Id
   */
  querySubscribeInfo (queryType, satelliteId, userId, paramId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/subscribe/querySubscribeInfo`, {
      queryCondition: JSON.stringify({
        queryType: queryType,
        satelliteIds: satelliteId,
        userIds: userId,
        paramIds: paramId
      })
    })
  }
}
