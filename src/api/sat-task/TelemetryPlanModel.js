import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加测控任务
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
   *      "type": 1,                                   //指令类型1: "自定义数据块",2:"指令数据块"
   *      "insId": 20000001,                           //指令ID
   *      "dataBlock": {                               //自定义数据块
   *          "content": "XXXXXXX",                    //数据块内容
   *          "description": "test"                    //描述
   *       }
   *    }
   * }]
   */
  saveBatch (task) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/saveBatch`, {
      task: JSON.stringify(task)
    })
  }
}
