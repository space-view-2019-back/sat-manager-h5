import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据条件搜索钉钉机器人报警日志
   */
  listStation (condition) {
    return axios.post(`${globalVariable.baseUrl.satManager}/station/listStationsByCondition`, {
      condition: JSON.stringify(condition)
    })
  },
  /**
   * 新建或修改站点
   */
  saveOrUpdateStation (station) {
    return axios.post(`${globalVariable.baseUrl.satManager}/station/saveOrUpdateStation`, {
      station: JSON.stringify(station)
    })
  },
  /**
   * 禁用/启用站点
   */
  toggleStationStatus (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/station/toggleStationStatus`, {
      id: id
    })
  },
  /**
   * 删除站点
   */
  removeStation (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/station/removeStation`, {
      id: id
    })
  }
}
