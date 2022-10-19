import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
export default {

  /**
   * tcp 服务列表
   * @param satelliteId 卫星id
   * @param isDisable
   */
  listTcpServer (satelliteId, isDisable) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/list`, {
      satelliteId: satelliteId,
      isDisable: isDisable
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
   * tcp 创建和修改
   */
   addOrUpdateTcpServe (params) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/saveOrUpdate`, params)
  },

  /**
   * tcp 删除
   * @param id  tcp配置的id
   */
   removeTcpServe (id) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/remove`, {
      id
    })
  },
  /**
   * 数据屏蔽
   * @param tcpId  tcp配置的id
   * @param isReceive 是否正在接收数据状态
   */
   dataReceive(tcpId, isReceive) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-information/tcpService/dataReceive`, {
      tcpId,
      isReceive
    })
   }

}
