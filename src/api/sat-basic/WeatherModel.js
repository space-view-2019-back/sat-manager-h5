import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 获取当前天气
   */
  getWeatherInfo() {
    return axios.post(`${BaseUrl}/sat-basic/weather/info`)
  },
}
