import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'



export default {
  /**
   * 卫星指令删除
   */
  deleteInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/deleteInstruction`, {
      id: data,
    })
  },
  /**
   * 卫星指令新增或修改   
   * 修改携带id  否则为新增        
   */
  saveOrUpdateInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/saveOrUpdateInstruction`, {
      id: data
    })
  },
  /**
   * 卫星指令查询
   *                                                             
   */
  queryInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/queryInstruction`, {
      satelliteId: data
    })
  }

}