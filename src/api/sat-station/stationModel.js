// 地面站资源请求文件
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager
// const urlPath = globalVariable.baseUrl.mockUrl1

// 获取可用地面站列表
export const getStationList = ({
                                 status,
                                 name
                               }) => {
  return axios.post(`${urlPath}/sat-station/station/listStationsByCondition`, {
    queryCondition: JSON.stringify({
      status,
      name
    })
  })
}

export const stationChangeStatus = ({
                                      ids,
                                      status,
                                      description
                                    }) => {
  /**
   * 更改地面站可用状态
   * @param ids 地面站id
   * @param status 地面站状态
   * @param description 更改说明
   */
  return axios.post(`${urlPath}/sat-station/station/changeStatus`, {
    ids,
    status,
    description
  })
}

export const saveOrUpdateStation = (params) => {
  /**
   * 新建或修改站点
   * @param id 地面站id
   * @param status 地面站状态
   */
  return axios.post(`${urlPath}/sat-station/station/saveOrUpdateStation`,
    {
      condition: JSON.stringify(params)
    })
}

export const removeStation = ({ ids }) => {
  /**
   * 删除站点
   * @param id 地面站id
   */
  return axios.post(`${urlPath}/sat-station/station/removeStation`, { id: ids })
}

export const getProviderList = () => {
  /**
   * 运营商获取
   */
  return axios.post(`${urlPath}/sat-station/provider/list`, {})
}
