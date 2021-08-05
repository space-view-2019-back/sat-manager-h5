import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据卫星id和地面站任务类型获取地面站列表
   */
  getStationBySatelliteIdAndFunction (satelliteId, functionName) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satelliteStation/getStationBySatelliteIdAndFunction`, {
      satelliteId: satelliteId,
      functions: functionName
    })
  }
}
