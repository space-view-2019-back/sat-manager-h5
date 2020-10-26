import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据条件搜索钉钉机器人报警日志
   */
  getDingTalkLogsByCondition (condition) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dingTalk/getDingTalkLogsByCondition`, {
      condition: JSON.stringify(condition)
    })
  }
}
