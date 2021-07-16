// 地面站资源请求文件
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

// const urlPath = globalVariable.baseUrl.satManager
const urlPath = globalVariable.baseUrl.mockUrl


// 获取可用地面站列表
export const getStationList = ({ status }) => {
  return axios.post(`${urlPath}/sat-station/station/listStationsByCondition`, {
    queryCondition: JSON.stringify({ status })
  })
}

export const stationChangeStatus = ({ id, status, description }) => {
  /**
   * 更改地面站可用状态
   * @param id 地面站id
   * @param status 地面站状态
   * @param description 更改说明
   */
  return axios.post(`${urlPath}/sat-station/station/stationchangeStatus`, {
    queryCondition: JSON.stringify({ id, status, description })
  })
}

export const saveOrUpdateStation = ({ id, status }) => {
  /**
   * 新建或修改站点
   * @param id 地面站id
   * @param status 地面站状态
   */
  return axios.post(`${urlPath}/sat-station/station/saveOrUpdateStation`, {
    queryCondition: JSON.stringify({ id, status })
  })
}

export const removeStation = ({ id }) => {
  /**
   * 删除站点
   * @param id 地面站id
   */
  return axios.post(`${urlPath}/sat-station/station/removeStation`, {
    queryCondition: JSON.stringify({ id })
  })
}
