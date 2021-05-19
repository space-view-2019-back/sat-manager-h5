import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /*
  * 遥测参数查询
  * @param:paramIds  参数id数组
  * @param:paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
  * @param:timeType  查询时间类型 1-星上时间 2-插入时间
  * @param:searchTimeRange  查询时间范围
  * @param:isShowInstructionInfo  是否显示遥测指令 true-显示 false不显示
  * @param:satelliteId  卫星id
  * */
  query (paramIds, paramType, timeType, searchTimeRange, isShowInstructionInfo, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/query`, {
      paramIds: paramIds,
      paramType: paramType,
      timeType: timeType,
      searchTimeRange: searchTimeRange,
      isShowInstructionInfo: isShowInstructionInfo,
      satelliteId: satelliteId
    })
  },
  /*
  * 遥测参数查询
  * @param:paramIds  参数id数组
  * @param:paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
  * @param:timeType  查询时间类型 1-星上时间 2-插入时间
  * @param:searchTimeRange  查询时间范围
  * @param:satelliteId  卫星id
  * */
  queryOneParam (paramId, paramType, timeType, searchTimeRange, isShowInstructionInfo, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryOneParam`, {
      paramId: paramId,
      paramType: paramType,
      timeType: timeType,
      searchTimeRange: searchTimeRange,
      isShowInstructionInfo: isShowInstructionInfo,
      satelliteId: satelliteId
    })
  }
}
