import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * Gnss精密定轨
   */
  getGnssForecastTestInfo(satelliteId, t0, inputGnssDataMinutes, forecastMinutes) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/gnssOrbitDeterminate/getGnssForecastTestInfo`,
      {
        satelliteId,
        t0,
        inputGnssDataMinutes,
        forecastMinutes,
      }
    )
  },
}
