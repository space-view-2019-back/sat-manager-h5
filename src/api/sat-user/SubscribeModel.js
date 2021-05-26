import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取用户所有订阅
   * @param: satelliteId 卫星id
   */
  queryAllSubscribe (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/subscribe/queryAllSubscribe`, {
      satelliteId: satelliteId
    })
  },
  /**
   *   添加快速队列
   * @param insList 添加快速队列列表
   * @param satelliteId 卫星id
   */
  addQuickSequence (insList, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/addQuickSequence`, {
      insList: insList,
      satelliteId: satelliteId
    })
  }
}
