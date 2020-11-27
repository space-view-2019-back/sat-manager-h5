import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取所有卫星的CZML数据
   */
  getAllCzmlData (satelliteIds) {
    return axios.post(`${globalVariable.baseUrl.satManager}/public/getAllCzmlData`, {
      satelliteIdsJson: JSON.stringify(satelliteIds)
    })
  }
}
