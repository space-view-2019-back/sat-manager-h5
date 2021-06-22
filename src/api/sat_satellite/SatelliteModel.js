import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  querySatelliteGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/querySatelliteGroup`, {
    })
  },
  /**
   * 获取对应卫星的遥测包类型与参数
   * @param satelliteId 卫星id，可不传
   */
  queryParamGroup (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/queryParamGroup`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取星座、卫星对应的包信息和参数信息
   */
  queryConstellationParamGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/queryConstellationParamGroup`, {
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
  },
  /**
   * 获取卫星属性信息
   * @param: satelliteId
   */
  // TODO 更改接口地址，接口应该为查询卫星固定属性接口，而不是查询卫星在轨时长。querySatelliteLifeTime > querySatelliteInfo
  getSatelliteInfo (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/querySatelliteLifeTime`, {
      satelliteId: satelliteId
    })
  }
}
