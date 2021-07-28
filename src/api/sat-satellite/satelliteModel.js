// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

// const urlPath = globalVariable.baseUrl.mockUrl1
// const urlPath1 = globalVariable.baseUrl.mockUrl
const urlPath = globalVariable.baseUrl.satManager

export default {
  // 获取卫星列表
  getSatelliteList ({ constellationId, cnName }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/list`, {
      condition: JSON.stringify({
        constellationId,
        cnName
      })
    })
  },

  // 获取星座列表
  getConstellationList () {
    return axios.post(`${urlPath}/sat-satellite/constellation/queryAllConstellation`, {})
  },

  // 查询卫星所绑定的钉钉机器人
  getSatelliteInfo ({ satelliteId = null }) {
    return axios.post(`${urlPath}/sat-satellite/satelliteDingRobot/listRelation`, { satelliteId })
  },
  // 新增或修改卫星
  addOrUpdateSatellite (params) {
    return axios.post(`${urlPath}/sat-satellite/satellite/saveOrUpdateSatellite`, {
      satellite: JSON.stringify(params)
    })
  },
  // 指定卫星与钉钉机器人的关联
  addRelation (params) {
    return axios.postJson(`${urlPath}/sat-satellite/satelliteDingRobot/addRelation`, params,
      { headers: { 'content-type': 'application/json' } })
  },

// 添加或者修改钉钉机器人
  addOrUpdateRobot (params) {
    return axios.post(`${urlPath}/sat-satellite/dingRobot/saveOrUpdate`, {
      condition: JSON.stringify(params)
    })
  },

// 批量启用 禁用卫星
  toggleSatelliteStatus ({ satelliteIds, status }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/toggleSatelliteStatusBatch`, {
      satelliteIds,
      status
    })
  },

// 批量删除卫星
  delSatellite ({ satelliteIds }) {
    return axios.post(`${urlPath}/sat-satellite/satellite/deleteInfo`, { bSatelliteIds: satelliteIds })
  }

}
