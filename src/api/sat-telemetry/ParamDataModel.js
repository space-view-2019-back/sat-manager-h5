import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 遥测参数查询
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramTypes  1-实时数据 2-延时数据 3-CAN实时数据 4-CAN延时数据
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   */
  query (satelliteId, paramIds, paramTypes, timeType, searchTimeRange) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/paramData/query`,
      {
        satelliteId,
        paramIds,
        paramTypes,
        timeType,
        searchTimeRange
      }
    )
  },
  /**
   * 获得历史遥测遥测参数数据(为Table显示特殊优化，遥测参数查询页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramTypes  1-实时数据 2-延时数据 3-CAN实时数据 4-CAN延时数据
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   * @param showErrorSatelliteTimeData  是否显示星时错误数据
   * @param showInstructionInfo  是否显示遥测指令 true-显示 false不显示
   * @param accurateSatelliteTime 星时精确到毫秒值显示
   */
  queryForTable (satelliteId, paramIds, paramTypes, timeType, searchTimeRange, showErrorSatelliteTimeData, showInstructionInfo, accurateSatelliteTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/paramData/queryForTable`,
      {
        satelliteId,
        paramIds,
        paramTypes,
        timeType,
        searchTimeRange,
        showErrorSatelliteTimeData,
        showInstructionInfo,
        accurateSatelliteTime
      }
    )
  },
  /**
   * 获得历史遥测遥测参数数据(为Echarts显示特殊优化，遥测参数曲线页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramTypes  1-实时数据 2-延时数据 3-CAN实时数据 4-CAN延时数据
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   * @param showErrorSatelliteTimeData  显示错误星时数据
   */
  queryForEcharts (satelliteId, paramIds, paramTypes, timeType, searchTimeRange, showErrorSatelliteTimeData) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/paramData/queryForEcharts`,
      {
        satelliteId,
        paramIds,
        paramTypes,
        timeType,
        searchTimeRange,
        showErrorSatelliteTimeData
      }
    )
  },
  /**
   * 获得历史遥测遥测参数数据(为Table显示特殊优化，遥测参数查询页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramTypes  1-实时数据 2-延时数据 3-CAN实时数据 4-CAN延时数据
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   * @param showInstructionInfo  是否显示遥测指令 true-显示 false不显示
   * @param showRawValue  是否显示源码值
   * @param showParamValue  是否显示工程值（不带单位）
   * @param showParamValueDetail  是否显示工程值（带单位）
   * @param showInsertTime  是否显示插入时间
   * @param showSatelliteTime  是否显示星上时间
   * @param showErrorSatelliteTimeData 是否显示星时错误数据
   * @param accurateSatelliteTime 星时精确到毫秒值显示
   */
  exportToExcel (satelliteId, paramIds, paramTypes, timeType, searchTimeRange,
                 showInstructionInfo, showRawValue, showParamValue, showParamValueDetail, showInsertTime, showSatelliteTime,
                 showErrorSatelliteTimeData, accurateSatelliteTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/paramData/exportToExcel`,
      {
        satelliteId,
        paramIds,
        paramTypes,
        timeType,
        searchTimeRange,
        showInstructionInfo,
        showRawValue,
        showParamValue,
        showParamValueDetail,
        showInsertTime,
        showSatelliteTime,
        showErrorSatelliteTimeData,
        accurateSatelliteTime
      },
      {
        responseType: 'arraybuffer'
      }
    )
  },
  /**
   * 跨包查询
   * @param ("paramInfo") String paramInfo
   */
  queryAuthedParamInfo (data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/queryAuthedParamInfo`,
      data
    )
  }
}
