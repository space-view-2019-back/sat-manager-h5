import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取参数查询详情
   * @param conditionId  卫星id
   * @param satelliteId  卫星id
   */
  showConditionDetail(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/showConditionDetail`,
      data
    )
  },

  /**
   * 获取用户列表
   * @param satelliteId 卫星id
   */
  getAllUser(satelliteId) {
    if (satelliteId) {
      return axios.get(
        `${globalVariable.baseUrl.satManager}/sat-basic/user/getAllUser?satelliteId=${satelliteId}`
      )
    } else {
      return axios.get(
        `${globalVariable.baseUrl.satManager}/sat-basic/user/getAllUser`
      )
    }
  },
  /**
   * 获取专业组列表
   * @param satelliteId 卫星id
   */
  getAllRole(satelliteId) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/role/getAllRole?satelliteId=${satelliteId}`
    )
  },
  /**
   * 获取报表列表
   * @param satelliteId 卫星id
   */
  getReportList(satelliteId) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/getReportList?satelliteId=${satelliteId}`
    )
  },
  /**
   * 获取周期统计下拉框
   * @param satelliteId 卫星id
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  getCycleTotalSelect(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/getCycleTotalSelect`,
      data
    )
  },

  /**
   * 获取报表详情
    {
      "satelliteId":1,  卫星ID 
      "cycleType":1,    周期
      "startTime"="2015-11-07 17:38:18",  开始时间
      "endTime"="2015-11-07 17:38:18"	,	结束时间
      "delayFlag":false				是否为实时遥测
      "paramList":{
        "totalType":1, 	统计类型必填	
        "paramId":1, 	参数ID
        "validInfo":1, 校验信息必填
        "joinParamLis":[{"paramList":{
          "totalType":1, 
          "paramId":1, 
          "validInfo":1}
        }]
      }
    }
   */
  queryReportDetail(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/queryReportDetail`,
      data
    )
  },

  /**
   * 校验内容查询条件是否切换
   * {
        "id":1, 报表ID
        "queryInfo": {
          "satelliteId":1,  卫星ID 
          "cycleType":1,    周期
          "startTime"="2015-11-07 17:38:18",  开始时间
          "endTime"="2015-11-07 17:38:18"	,	结束时间
          "delayFlag":false				是否为实时遥测
          "paramList":{
            "totalType":1, 	统计类型必填	
            "paramId":1, 	参数ID
            "validInfo":1, 校验信息必填
            "joinParamLis":[{"paramList":{
              "totalType":1, 
              "paramId":1, 
              "validInfo":1}
            }]
          }
        }
      }
   */
  checkUpdateReport(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/checkUpdateReport`,
      data
    )
  },

  /**
   * 更新报表内容
   * @param id 报表ID
   * @param totalDetailList 参考参数报表JSON 串
   */
  updateReport(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/updateReport`,
      data
    )
  },

  /**
   * 保存或更新报表基础
   * @param queryInfo  参考之前的查询信息
   * @param totalDetailList 参考参数报表JSON 串
   * @param roleGroup  专业组必填
   * @param reportName 报表名称必填
   * @param permissionType 权限类型必填
   * @param permissionInfo  权限信息,指定有用户或专业组必填，用【,】分开
   * @param satelliteId 卫星ID必填
   * @param id 报表ID
   */
  saveOrUpdateReport(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/saveOrUpdateReport`,
      data
    )
  },

  /**
   * 保存或添加参数查询条件
   * @param queryInfo 查询条件必填
   * @param roleGroup 专业组必填
   * @param conditionName 条件名称必填
   * @param conditionType 查询类型必填
   * @param permissionType 权限类型必填
   * @param permissionInfo 权限信息
   * @param satelliteId 卫星ID必填
   * @param id id
   */
  saveOrUpdateCondition(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/saveOrUpdateCondition`,
      data
    )
  },

  /**
   * 保存或添加参数查询条件
   * @param reportId  id
   */
  getReportDetail(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/showReportDetail`,
      data
    )
  },

  /**
   * 移除报表
   * @param reportId  id
   */
  removeParamReport(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/removeParamReport`,
      data
    )
  },

  /**
   * 移除参数查询条件
   * @param conditionId  conditionId
   */
  removeParamCondition(conditionId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/removeParamCondition`,
      {
        conditionId,
      }
    )
  },

  /**
   * 获取参数查询条件列表
   * @param satelliteId  id
   */
  getConditionList(id) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/param/getConditionList?satelliteId=${id}`
    )
  },
}
