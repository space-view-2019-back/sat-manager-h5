/**
 * 地面站资源相关接口
 */
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 获取地面站列表
   * @param status 地面站状态
   * @param name 地面站名称
   * @param providerId 运营商ID
   */
  getStationList ({
                    status,
                    name,
                    providerId
                  }) {
    return axios.post(`${urlPath}/sat-basic/station/listStationsByCondition`, {
      queryCondition: JSON.stringify({
        status,
        name,
        providerId
      })
    })
  },
  /**
   * 更改地面站状态
   * @param ids 地面站状态IDs
   * @param isEnabled 地面站状态
   */
  setStationStatus ({
                      ids,
                      isEnabled
                    }) {
    return axios.post(`${urlPath}/sat-basic/station/changeDetailStatus`, {
      ids,
      isEnabled
    })
  },

  stationChangeStatus ({
                         ids,
                         status,
                         description
                       }) {
    /**
     * 更改地面站可用状态
     * @param ids 地面站id
     * @param status 地面站状态
     * @param description 更改说明
     */
    return axios.post(`${urlPath}/sat-basic/station/changeStatus`, {
      ids,
      status,
      description
    })
  },
  /**
   * 新建或修改站点
   * @param id 地面站id
   * @param status 地面站状态
   */
  saveOrUpdateStation (params) {
    return axios.post(`${urlPath}/sat-basic/station/saveOrUpdateStation`, {
      condition: JSON.stringify(params)
    })
  },
  /**
   * 删除站点
   * @param id 地面站id
   */
  removeStation ({ ids }) {
    return axios.post(`${urlPath}/sat-basic/station/removeStation`, { id: ids })
  },
  /**
   * 运营商获取
   */
  getProviderList () {
    return axios.post(`${urlPath}/sat-basic/provider/list`, {})
  },
  /**
   * 获取当前遥测圈次地面站详情,计划地面站、当前遥测接收地面站、当前指令发送地面站
   */
  getPlanStationInfo (satelliteId, telemetryPlanId) {
    return axios.post(`${urlPath}/sat-basic/station/receiveInfo`, {
      satelliteId: satelliteId,
      telemetryPlanId: telemetryPlanId
    })
  },
  /**
   * 测控圈次切换地面站
   */
  changeTelemetryPlanStation (planId, stationId) {
    return axios.post(`${urlPath}/sat-basic/station/change`, {
      telemetryPlanId: planId,
      stationId: stationId
    })
  },
  /**
   * 地面站列表
   */
  listStationsByCondition (providerIdList) {
    return axios.post(`${urlPath}/sat-basic/station/listStationsByCondition`, {
      queryCondition: JSON.stringify({
        status: true,
        providerIdList
      })
    })
  }
}
