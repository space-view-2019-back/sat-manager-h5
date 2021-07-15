import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /*
  * 根据卫星获取过境时间
  * @param: satelliteId  所选卫星id
  * */
  telemetryPlan (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/telemetryPlan`, {
      satelliteId: satelliteId
    })
  }
}
