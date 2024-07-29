import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 轨控数据分页查询
   * @param satelliteId 卫星ID
   * @param fileName 文件名称
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  htqgkclParamListPage(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/htqgkclParam/listPage`,
      data
    )
  },
  /**
   * 数据录入
   * @param file 文件
   */
  parseFile(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/htqgkclParam/parseFile`,
      data
    )
  },
}
