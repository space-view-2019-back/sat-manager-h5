import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取星座及卫星列表
   */
  getConstellationAndSatellite () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/querySatelliteGroup`, {})
  },
  /**
   * 获取对应卫星的遥测包类型与参数
   */
  queryPackageAndParams (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/queryParamBySatelliteId`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 根据卫星获取过境时间信息
   */
  telemetryPlan (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/telemetryPlan`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取上一圈测控圈次或当前正过境测控圈次
   */
  preTelemetryPlan (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/preTelemetryPlan`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取卫星最新TLE对应的CZML
   * @param: satelliteId []
   */
  getLatestCZMLBySatelliteId (satelliteIds) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/tle/getCzmlByCondition`, {
      satelliteIds: satelliteIds
    })
  }
}
