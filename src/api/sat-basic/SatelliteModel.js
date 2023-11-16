// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 获取卫星列表
   */
  getSatelliteList ({
                      constellationId,
                      cnName
                    }) {
    return axios.post(`${urlPath}/sat-basic/satellite/list`, {
      condition: JSON.stringify({
        constellationId,
        cnName
      })
    })
  },
  /**
   * 获取星座列表
   */
  getConstellationList () {
    return axios.post(`${urlPath}/sat-basic/constellation/queryAllConstellation`, {})
  },
  /**
   * 查询卫星所绑定的钉钉机器人
   */
  getSatelliteRobotInfo ({ satelliteId = null }) {
    return axios.post(`${urlPath}/sat-basic/satelliteDingRobot/listRelation`, { satelliteId })
  },
  /**
   * 新增或修改卫星
   */
  addOrUpdateSatellite (params) {
    return axios.postJson(`${urlPath}/sat-basic/satellite/updateSatellite`, params)
  },
  /**
   * 上传卫星图片
   */
  updateSatellitePicture (form) {
    return axios.postFile(`${urlPath}/sat-basic/satellite/updateAvatar`, form)
  },
  /**
   * 指定卫星与钉钉机器人的关联
   */
  addRelation (params) {
    return axios.postJson(`${urlPath}/sat-basic/satelliteDingRobot/addRelation`, params)
  },
  /**
   * 添加或者修改钉钉机器人
   */
  addOrUpdateRobot (params) {
    return axios.post(`${urlPath}/sat-basic/dingRobot/saveOrUpdate`, {
      condition: JSON.stringify(params)
    })
  },
  /**
   * 批量启用 禁用卫星
   */
  toggleSatelliteStatus ({
                           satelliteIds,
                           status
                         }) {
    return axios.post(`${urlPath}/sat-basic/satellite/toggleSatelliteStatusBatch`, {
      satelliteIds,
      status
    })
  },
  /**
   * 批量删除卫星
   */
  delSatellite ({ satelliteIds }) {
    return axios.post(`${urlPath}/sat-basic/satellite/deleteInfo`, { bSatelliteIds: satelliteIds })
  },
  /**
   * 查询星座卫星信息
   */
  querySatelliteGroup () {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/satellite/querySatelliteGroup`, {})
  },
  /**
   * 获取对应卫星的遥测包类型与参数
   * @param satelliteId 卫星id，可不传
   */
  queryParamGroup (satelliteId) {
    return axios.post(`${urlPath}/sat-basic/satellite/queryParamGroup`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取星座、卫星对应的包信息和参数信息
   */
  queryConstellationParamGroup () {
    return axios.post(`${urlPath}/sat-basic/satellite/queryConstellationParamGroup`, {})
  },
  /**
   * 根据卫星获取过境时间信息
   */
  telemetryPlan (satelliteId) {
    return axios.post(`${urlPath}/sat-basic/satellite/telemetryPlan`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取上一圈测控圈次或当前正过境测控圈次
   */
  preTelemetryPlan (satelliteId) {
    return axios.post(`${urlPath}/sat-basic/satellite/preTelemetryPlan`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取卫星属性信息
   * @param: satelliteId
   */
  // TODO 更改接口地址，接口应该为查询卫星固定属性接口，而不是查询卫星在轨时长。querySatelliteLifeTime > querySatelliteInfo
  getSatelliteInfo (satelliteId) {
    return axios.post(`${urlPath}/sat-basic/satellite/querySatelliteLifeTime`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 查询参数判断规则
   * @param: satelliteId 卫星ID
   * @param: size 数量
   * @param: current 页码
   */
  queryAllRule ({ satelliteId, size, current }) {
    return axios.post(`${urlPath}/sat-basic/paramRule/queryAllRule`, {
      satelliteId,
      size,
      current
    })
  },
  /**
   * 新增或修改参数判读规则
   * @param: paramRule
   */
  saveOrUpdateParamRule (params) {
    return axios.postJson(`${urlPath}/sat-basic/paramRule/saveOrUpdateParamRule`, params)
  },
  /**
   * 删除参数判读规则
   * @param: paramRule
   */
  deleteParamRule (ids) {
    return axios.post(`${urlPath}/sat-basic/paramRule/deleteParamRule`, {
      ids
    })
  },

  /**
   * 根据条件查询判读规则
   * /sat-basic/paramRule/queryParamRuleByCondition
   * @param: satelliteId 卫星ID
   * @param: name 搜索name
   * */
  queryParamRuleByCondition (parasm) {
    return axios.post(`${urlPath}/sat-basic/paramRule/queryParamRuleByCondition`, parasm)
  },
  /**
   * 删除卫星与机器人关联
   * @param params 卫星
   * */
  removeRobot (params) {
    return axios.post(`${urlPath}/sat-basic/satelliteDingRobot/remove`, { data: JSON.stringify(params) })
  },
  /**
   * 删除机器人关联
   * @param rRobotId 机器人ID
   * */
  removeDingRobot (rRobotId) {
    return axios.post(`${urlPath}/sat-basic/satelliteDingRobot/remove`, { rRobotId })
  },
  /**
   *  查询待添加参数情况
   */
  subscribedParamRule (params) {
    return axios.post(`${urlPath}/sat-basic/paramRule/subscribedParamRule`, params)
  },
  /**
   *  获取卫星指令虚拟信道识别字
   * @param: satelliteId 卫星ID
   */
  getInstructionVirtualChannel (satelliteId) {
    return axios.post(`${urlPath}/sat-basic/satellite/getInstructionVirtualChannel`, { satelliteId })
  },
  /**
   *  获取卫星指令虚拟信道识别字
   * @param: satelliteId 卫星ID
   */
  msgTypeList () {
    return axios.post(`${urlPath}/sat-basic/dingRobot/msgTypeList`, {})
  },
  /**
   *  获取卫星汇总信息
   */
  totalInfo () {
    return axios.get(`${urlPath}/sat-basic/satellite/totalInfo`)
  },
  /**
   *  参数统计信息
   */
  getParamTotal () {
    return axios.get(`${urlPath}/sat-basic/param/getParamTotal`)
  },
  /**
   *  卫星上行状态
   */
  getUpStatus (satelliteId) {
    return axios.get(`${urlPath}/sat-basic/satellite/getUpStatus`, {
      satelliteId
    })
  },
  /**
   * 获取卫星授权列表
   */
  getAuthSatelliteList () {
    return axios.get(`${urlPath}/sat-basic/satellite/getAuthSatelliteList`)
  },
  /**
   * 获取枚举配置
  */
  getSatelliteValue (enumKey) {
    return axios.post(`${urlPath}/sat-basic/enums/getValue`, {
      enumKey,
    })
  },
  /**
   * 卫星映射
   */
  getSatelliteMapping() {
    return axios.postJson(`${urlPath}/sat-basic/satellite/getMapping`, {})
  },
}
