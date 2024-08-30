import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取卫星列表
   */
  getSatelliteList() {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/paramImage/satelliteList`
    )
  },
  /**
   * 图像查询
   */
  getParamImageList(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/paramImage/list`,
      data
    )
  },
}
