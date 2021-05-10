import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /*
  * 获取用户所有订阅
  * @param: satelliteId 卫星id
  * */
  queryAllSubscribe (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-user/subscribe/queryAllSubscribe`, {
      satelliteId: satelliteId
    })
  }
}
