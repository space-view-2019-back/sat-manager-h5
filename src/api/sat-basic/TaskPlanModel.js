import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 分页查询数传,测控任务列表
   * @param satelliteId 所选卫星id
   * @param missionType 任务类型编号：  1-测控 2-数传 3-成像 不带类型编号则默认返回所有类型任务
   * @param startTime 查询任务时间段起始时间
   * @param endTime 查询任务时间段结束时间时间
   * @param stationId 测控或数传任务对应所使用地面站的id
   * @param targetId 成像任务对应地面目标的Id
   * @param page 分页条件
   */
  getPlansByConditionPaging (satelliteId, missionType, startTime, endTime, stationId, targetId, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/taskPlan/listPage`, {
      queryCondition: JSON.stringify({
        satelliteId: satelliteId,
        missionType: missionType,
        startTime: startTime,
        endTime: endTime,
        stationId: stationId,
        targetId: targetId,
        page: page
      })
    })
  },
  /**
   * 不分页查询数传,测控任务列表
   * @param satelliteId 所选卫星id
   * @param missionType 任务类型编号：  1-测控 2-数传 3-成像 不带类型编号则默认返回所有类型任务
   * @param startTime 查询任务时间段起始时间
   * @param endTime 查询任务时间段结束时间时间
   * @param stationId 测控或数传任务对应所使用地面站的id
   * @param isPass 任务是否已完成
   */
  getPlansByCondition (satelliteId, missionType, startTime, endTime, stationId, isPass) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/taskPlan/list`, {
      satelliteId: satelliteId,
      missionType: missionType,
      startTime: startTime,
      endTime: endTime,
      stationId: stationId,
      isPass: isPass
    })
  },
  getTaskPlanList (satelliteIds, missionType, startTime, endTime, isPass) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/taskPlan/list`, {
      satelliteIds,
      missionType,
      startTime,
      endTime,
      isPass
    })
  },
  /**
   * 测控任务冲突检测
   */
  checkConflictBatch (planList) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/taskPlan/checkConflictBatch`, planList)
  }
}
