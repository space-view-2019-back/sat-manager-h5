// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 包列表
   * @param { {
   *  pkgCodeList: Array<String>,
   *  flag: Number,
   *  startTime: String,
   *  endTime: String,
   * } } params 参数
   */
  getListPage(params) {
    return axios.postJson(`${urlPath}/sat-ait/package/listPage`, params)
  },
}
