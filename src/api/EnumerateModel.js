import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据label获取enumList
   */
  getEnumeratesByLabel (label) {
    return axios.post(`${globalVariable.baseUrl.satManager}/enumerate/getEnumeratesByLabel`, {
      label: label
    })
  }
}
