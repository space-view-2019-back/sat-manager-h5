import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /*
  * 根据卫星获取过境时间
  * @param: satelliteId  所选卫星id
  * */
  transit (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-information/satellite/transit`, {
      satelliteId: satelliteId
    })
  }
}
