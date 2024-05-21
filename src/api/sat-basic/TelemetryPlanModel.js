import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加测控任务
   * @param task 测控任务
   * [{"satelliteId": "1",                             //卫星ID
   *   "stationId": "90000000001",                     //站点Id
   *   "maxElevation": "8.95",                         //最高仰角
   *   "minElevation": "6.95",                         //最低仰角
   *   "scheduledStartTime": "2021-05-13 10:35:15",    //计划开始时间
   *   "scheduledEndTime": "2021-05-13 10:35:15",      //计划结束时间
   *   "scheduledDuration": "6.35",                    //预计过境时长
   *   "taskType": 1,                                  //任务类型
   *   "caretakerUserId": 2,                           //值班人员ID
   *   "detailList":{
   *      "type": 1,                                   //1-直接指令 2-间接指令 3-程控指令块 4-程控数据块
   *      "insId": 20000001,                           //指令ID
   *      "dataBlock": {                               //自定义数据块
   *          "content": "XXXXXXX",                    //数据块内容
   *          "description": "test"                    //描述
   *       }
   *    }
   * }]
   */
  saveBatch(task) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/saveBatch`,
      {
        task: JSON.stringify(task),
      }
    )
  },
  /**
   * 更新测控任务
   * @param task 测控任务
   * {"satelliteId": "1",                             //卫星ID
   *   "stationId": "90000000001",                     //站点Id
   *   "maxElevation": "8.95",                         //最高仰角
   *   "minElevation": "6.95",                         //最低仰角
   *   "scheduledStartTime": "2021-05-13 10:35:15",    //计划开始时间
   *   "scheduledEndTime": "2021-05-13 10:35:15",      //计划结束时间
   *   "actualStartTime": "2021-05-13 10:35:15",       //实际开始时间
   *   "actualEndTime": "2021-05-13 10:35:15",         //实际结束时间
   *   "scheduledDuration": "6.35",                    //预计过境时长
   *   "taskType": 1,                                  //任务类型
   *   "caretakerUserId": 2,                           //值班人员ID
   *   "detailList":{
   *      "type": 1,                                   //1-直接指令 2-间接指令 3-程控指令块 4-程控数据块
   *      "insId": 20000001,                           //指令ID
   *      "dataBlock": {                               //自定义数据块
   *          "content": "XXXXXXX",                    //数据块内容
   *          "description": "test"                    //描述
   *       }
   *    }
   * }
   */
  update(task) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/update`,
      task
    )
  },
  /**
   * 删除测控任务
   * @param telemetryPlanIds 测控圈次id数组
   */
  batchRemove(telemetryPlanIds) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/batchRemove`,
      {
        ids: telemetryPlanIds,
      }
    )
  },
  /**
   * 获取测控圈次指令
   */
  getTelemetryPlanIns(telemetryPlanId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getTelemetryPlanIns`,
      {
        id: telemetryPlanId,
      }
    )
  },
  /**
   * 测控圈次合并
   */
  merge(mergeIds, receiveStationId, sendStationId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/merge`,
      {
        mergeIds: mergeIds,
        receiveStationId: receiveStationId,
        sendStationId: sendStationId,
      }
    )
  },
  /**
   * 添加指令到测控圈次
   *
   * @param planInstruction 圈次指令对象
   */
  saveOrUpdatePlanIns(planInstruction) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/saveOrUpdatePlanIns`,
      planInstruction
    )
  },
  /**
   * 批量添加指令到测控圈次
   *
   * @param batchInstruction 批量圈次指令对象
   */
  saveOrUpdateBatchPlanIns(batchInstruction) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/batchSavePlanIns`,
      batchInstruction
    )
  },
  /**
   * 删除圈次指令
   *
   * @param planInsId 圈次指令id
   */
  removePlanIns(planInsId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/removePlanIns`,
      {
        planInsId: planInsId,
      }
    )
  },
  /**
   * 获取数据上注指令
   *
   * @param satelliteId 卫星id
   */
  getUploadInstructions(satelliteId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getUploadInstructions`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 保存数据上注指令
   * @param satelliteId 卫星id
   * @param insId 指令id
   */
  saveUploadInstruction(satelliteId, insId) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/saveUploadInstruction`,
      {
        satelliteId: satelliteId,
        instructionId: insId,
      }
    )
  },
  /**
   *  获取值班人员列表
   */
  getSendDirectlyUser() {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getSendDirectlyUser`
    )
  },
  /**
   *  获取圈次信息统计
   */
  getTelemetryPlanTotal(queryStation, satelliteId) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getTelemetryPlanTotal`,
      {
        queryStation,
        satelliteId,
      }
    )
  },
  /**
   *  获取圈次信息统计
   */
  getDingLog(telemetryPlanId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getDingLog`,
      {
        telemetryPlanId,
      }
    )
  },
  /**
   * 根据地面站获取正在过境的圈次信息
   */
  getReceiveTelemetry(stationId) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/telemetryPlan/getReceiveTelemetry`,
      {
        stationId,
      }
    )
  },
}
