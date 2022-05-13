import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
export default {
  /**
   * tcp 服务列表
   * @param satelliteId 卫星id
   * @param providerId 地面站运营商id
   */
  listTcpServer (satelliteId, providerId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/list`, {
      satelliteId: satelliteId,
      providerId: providerId
    })
  },
  /**
   * 操作netty 服务
   * @param serviceId 服务ID
   * @param type  1 启动,2 停止,3 重启
   */
  operation (serviceId, type) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/operation`, {
      serviceId: serviceId,
      function: type
    })
  },
  /**
   * tcp 服务列表
   * @param satelliteId 卫星id
   * @param providerId 地面站运营商id
   */
   getListTcpServer (satelliteId, providerId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/list`, {
      satelliteId: satelliteId,
      providerId: providerId
    })
  },
  /**
   * tcp 创建和修改
   * @param satelliteId 卫星id
   * @param providerId 地面站运营商id
   */
   addOrUpdateTcpServe (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/saveOrUpdate`, params)
  },
}
