import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * Json转公式（string）
   */
  transToExp(form) {
    return axios.postJson(`${BaseUrl}/sat-basic/judgeConfig/transToExp`, form)
  },
  /**
   * 公式（string）转Json
   */
  analysisExp(exp) {
    return axios.post(`${BaseUrl}/sat-basic/judgeConfig/analysisExp?exp=${exp}`)
  },
  /**
   * 保存判读配置
   */
  saveOrUpdateList(config) {
    return axios.postJson(`${BaseUrl}/sat-basic/judgeConfig/saveOrUpdateList`, config)
  },
}
