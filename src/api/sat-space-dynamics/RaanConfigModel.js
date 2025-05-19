import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 卫星构型配置列表
   * @param satelliteIds 卫星id集合
   * @param refSatelliteId 基准卫星
   * @param refVirSatelliteId 虚拟基准卫星
   */
  raanConfigList(satelliteIds, refSatelliteId, refVirSatelliteId) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/raanConfig/list`,
      {
        satelliteIds,
        refSatelliteId,
        refVirSatelliteId,
      }
    )
  },
  /**
   * 更新卫星构型配置
   */
  updateRaanConfig(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/raanConfig/save`,
      data
    )
  },
}
