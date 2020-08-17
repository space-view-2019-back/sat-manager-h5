import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取最新的遥测计划
   * @param num 遥测计划数
   */
  getLatestScheduleJob (num) {
    return axios.post(`${globalVariable.baseUrl.satManager}/public/getLatestScheduleJob`, {
      num: num
    })
  }
}
