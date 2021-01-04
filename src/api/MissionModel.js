/**
 * 测控任务/数传任务/成像任务等共用的Model
 */
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  checkConflict (missions, satellite) {
    return axios.post(`${globalVariable.baseUrl.satManager}/mission/checkConflict`, {
      missions: JSON.stringify(missions),
      satellite: JSON.stringify(satellite)
    })
  }
}
