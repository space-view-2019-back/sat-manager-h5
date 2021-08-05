// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 获取卫星列表
   */
  getSatelliteList ({
                      constellationId,
                      cnName
                    }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/list`, {
      condition: JSON.stringify({
        constellationId,
        cnName
      })
    })
  },
  /**
   * 获取星座列表
   */
  getConstellationList () {
    return axios.post(`${urlPath}/sat-satellite/constellation/queryAllConstellation`, {})
  },
  /**
   * 查询卫星所绑定的钉钉机器人
   */
  getSatelliteRobotInfo ({ satelliteId = null }) {
    return axios.post(`${urlPath}/sat-satellite/satelliteDingRobot/listRelation`, { satelliteId })
  },
  /**
   * 新增或修改卫星
   */
  addOrUpdateSatellite (params) {
    return axios.post(`${urlPath}/sat-satellite/satellite/saveOrUpdateSatellite`, {
      satellite: JSON.stringify(params)
    })
  },
  /**
   * 指定卫星与钉钉机器人的关联
   */
  addRelation (params) {
    return axios.postJson(`${urlPath}/sat-satellite/satelliteDingRobot/addRelation`, params,
      { headers: { 'content-type': 'application/json' } })
  },
  /**
   * 添加或者修改钉钉机器人
   */
  addOrUpdateRobot (params) {
    return axios.post(`${urlPath}/sat-satellite/dingRobot/saveOrUpdate`, {
      condition: JSON.stringify(params)
    })
  },
  /**
   * 批量启用 禁用卫星
   */
  toggleSatelliteStatus ({
                           satelliteIds,
                           status
                         }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/toggleSatelliteStatusBatch`, {
      satelliteIds,
      status
    })
  },
  /**
   * 批量删除卫星
   */
  delSatellite ({ satelliteIds }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/deleteInfo`, { bSatelliteIds: satelliteIds })
  },
  /**
   * 查询星座卫星信息
   */
  querySatelliteGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/querySatelliteGroup`, {})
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
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/satellite/queryConstellationParamGroup`, {})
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
