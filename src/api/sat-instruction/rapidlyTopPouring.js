import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 高速上注申请列表
   * @param satelliteId 卫星ID
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  getHighSpeedList(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-instruction/highSpeed/listPage`,
      data
    )
  },

  /**
   * 处理申请
   * @param dataId 数据ID
   * @param description 描述
   * @param status 处理状态
   */
  highSpeedHandle(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-instruction/highSpeed/handle`,
      data
    )
  },
}
