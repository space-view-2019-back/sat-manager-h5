import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取卫星关键日志信息用于大屏显示
   */
  getKeyLogMessage (type, startTime, endTime) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-log/serviceLog/queryLog`, {
      queryCondition: JSON.stringify({
        type: type,
        startTime: startTime,
        endTime: endTime
      })
    })
  }
}
