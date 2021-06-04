import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 查询快速序列列表
   * @param satelliteId 所选卫星id
   */
  querySequenceList (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/querySequenceList`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 添加快速队列
   * @param satelliteId 所选卫星id
   * @param name 快速序列名称
   * @param description 快速序列描述
   * @param insList 序列指令JSON
   */
  addQuickSequence (satelliteId, name, description, insList) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-user/user/querySequenceList`, {
      satelliteId: satelliteId,
      name: name,
      description: description,
      insList: insList
    })
  }
}
