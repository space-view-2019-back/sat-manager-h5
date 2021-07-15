// 地面站资源请求文件
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export const getStationList = ({ status }) => {
  return axios.post(`${urlPath}/sat-station/station/listStationsByCondition`, {
    queryCondition: JSON.stringify({ status })
  })
}
