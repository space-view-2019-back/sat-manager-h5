import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * Gnss精密定轨
   */
  predictSatelliteState (satelliteId, t0, inputGnssDataMinutes, predictMinutes) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/gnssOrbitDeterminate/predictSatelliteState`,
      {
        satelliteId,
        t0,
        inputGnssDataMinutes,
        predictMinutes
      }
    )
  }
}
