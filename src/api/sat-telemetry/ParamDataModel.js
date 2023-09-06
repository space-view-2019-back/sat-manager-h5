import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取参数的最新数据
   * @param satelliteId 卫星id
   * @param paraCodes 参数代号Arr
   */
  queryLatest(satelliteId, paraCodes) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryLatest`,
      {
        satelliteId,
        paraCodes,
      }
    )
  },
  /**
   * 遥测参数查询
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   */
  query(satelliteId, paramIds, paramType, timeType, searchTimeRange) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/query`,
      {
        satelliteId,
        paramIds,
        paramType,
        timeType,
        searchTimeRange,
      }
    )
  },
  /**
   * 获得历史遥测遥测参数数据(为Table显示特殊优化，遥测参数查询页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   * @param showInstructionInfo  是否显示遥测指令 true-显示 false不显示
   * @param accurateSatelliteTime 星时精确到毫秒值显示
   */
  queryForTable(
    satelliteId,
    paramIds,
    paramType,
    timeType,
    searchTimeRange,
    showInstructionInfo,
    accurateSatelliteTime
  ) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryForTable`,
      {
        satelliteId,
        paramIds,
        paramType,
        timeType,
        searchTimeRange,
        showInstructionInfo,
        accurateSatelliteTime,
      }
    )
  },
  queryTable(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryForTable`,
      data
    )
  },
  /**
   * 获得历史遥测遥测参数数据(为Echarts显示特殊优化，遥测参数曲线页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   */
  queryForEcharts(satelliteId, paramIds, paramType, timeType, searchTimeRange) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryForEcharts`,
      {
        satelliteId,
        paramIds,
        paramType,
        timeType,
        searchTimeRange,
      }
    )
  },
  queryEcharts(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/queryForEcharts`,
      data
    )
  },

  /**
   * 获得历史遥测遥测参数数据(为Table显示特殊优化，遥测参数查询页面专用)
   * @param satelliteId  卫星id
   * @param paramIds  参数id数组
   * @param paramType  1-全部类型 2-实时遥测参数 3-延时遥测参数
   * @param timeType  查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange  查询时间范围
   * @param showInstructionInfo  是否显示遥测指令 true-显示 false不显示
   * @param showRawValue  是否显示源码值
   * @param showParamValue  是否显示工程值（不带单位）
   * @param showParamValueDetail  是否显示工程值（带单位）
   * @param showInsertTime  是否显示插入时间
   * @param showSatelliteTime  是否显示星上时间
   * @param accurateSatelliteTime 星时精确到毫秒值显示
   */
  exportToExcel(
    satelliteId,
    paramIds,
    paramType,
    timeType,
    searchTimeRange,
    showInstructionInfo,
    showRawValue,
    showParamValue,
    showParamValueDetail,
    showInsertTime,
    showSatelliteTime,
    accurateSatelliteTime
  ) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry/paramData/exportToExcel`,
      {
        satelliteId,
        paramIds,
        paramType,
        timeType,
        searchTimeRange,
        showInstructionInfo,
        showRawValue,
        showParamValue,
        showParamValueDetail,
        showInsertTime,
        showSatelliteTime,
        accurateSatelliteTime,
      },
      {
        responseType: 'arraybuffer',
      }
    )
  },
  /**
   * 跨包查询
   * @param ("paramInfo") String paramInfo
   */
  queryAuthedParamInfo(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/user/queryAuthedParamInfo`,
      data
    )
  },
}
