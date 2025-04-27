import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 更新卫星推送渠道
   * @param satelliteId  卫星id
   * @param pushChannel  微厘数推送渠道 (01:S频道, 06:X频道，如果为空，推送全部)
   */
  updateAlnesPushChannel(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/telemetryFrame/updateAlnesPushChannel`,
      data
    )
  },
  /**
   * 获取卫星推送渠道
   * @param satelliteId  卫星id
   */
  getAlnesPushChannel(satelliteId) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/telemetryFrame/getAlnesPushChannel`,
      {
        satelliteId,
      }
    )
  },
}
