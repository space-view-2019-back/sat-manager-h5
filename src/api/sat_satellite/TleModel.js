import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 分页查询指定时间段内的两行数
   */
  queryListByPaging (satelliteId, tleTimeStart, tleTimeEnd, insertTimeStart, insertTimeEnd, current, size) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-satellite/tle/queryListByPaging`, {
      queryCondition: JSON.stringify({
        satelliteId: satelliteId,
        tleTimeStart: tleTimeStart,
        tleTimeEnd: tleTimeEnd,
        insertTimeStart: insertTimeStart,
        insertTimeEnd: insertTimeEnd,
        page: {
          current: current,
          size: size
        }
      })
    })
  }
}
