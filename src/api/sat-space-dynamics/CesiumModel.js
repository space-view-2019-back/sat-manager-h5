import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据卫星id生成CZML
   * @param satelliteIds 需要获取CZML的卫星id数组
   */
  getCzmlByCondition(satelliteIds) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/cesium/getCzmlByCondition`,
      {
        satelliteIds: satelliteIds,
      }
    )
  },
}
