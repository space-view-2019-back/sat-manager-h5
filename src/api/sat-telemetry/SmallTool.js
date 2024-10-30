import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * @param file              文件流
   * @param interval          回放间隔
   * @param healthCheck       是否参数健康判读
   * @param pushByWebsocket   是否WebSocket推送
   * @param insertTime        插入时间（yyyy-MM-dd HH:mm:ss）
   */
  queryFrameQualityData (data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/telemetryFrame/playBackByRemoteFile`,
      data
    )
  },
  /**
   *  @param file              文件流
   */
  aitFrameExtract (data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/telemetryFrame/aitFrameExtract`,
      data,
      {
        responseType: 'arraybuffer',
      }
    )
  }
}
