import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据卫星id、地面站id数组、开始结束时间批量地面站分析可见性
   */
  stationVisibilityCheckBatch (satelliteId, targetInfos, startTime, endTime) {
    return axios.post(`${globalVariable.baseUrl.satManager}/Orekit/stationVisibilityCheckBatch`, {
      satelliteId: satelliteId,
      targetInfos: JSON.stringify(targetInfos),
      startTime: startTime,
      endTime: endTime
    })
  }
}
