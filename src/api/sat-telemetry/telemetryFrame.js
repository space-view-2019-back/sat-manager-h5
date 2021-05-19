import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /*
  * 遥测帧查询接口 指令发送页面右上角图表查询
  * @param satelliteId:所选卫星id
  * @param timeType:查询时间类型 1-星上时间 2-插入时间
  * @param searchTimeRange:查询时间范围
  * */
  telemetryFrameQuery (satelliteId, timeType, searchTimeRange) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry/telemetryFrame/query`, {
      satelliteId: satelliteId,
      timeType: timeType,
      searchTimeRange: searchTimeRange
    })
  }
}
