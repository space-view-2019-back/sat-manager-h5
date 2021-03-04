import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取根据paramData（分页）
   * @param paraIdArr 参数id Arr
   * @param isDelay 是否延遥
   * @param isShowInstructionInfo 是否显示指令发送情况
   * @param searchTimeRange 时间范围
   * @param searchTimeType 时间类型，星上时间(1)/入库时间(2)
   * @param page 分页数据
   */
  getParamDataPaging (paraIdArr, isDelay, isShowInstructionInfo, searchTimeRange, searchTimeType, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/paramData/getParamDataPaging`, {
      paraIdArr: paraIdArr,
      isDelay: isDelay,
      isShowInstructionInfo: isShowInstructionInfo,
      searchTimeRange: searchTimeRange,
      searchTimeType: searchTimeType,
      page: JSON.stringify(page)
    })
  },
  /**
   * 获取根据paramId分组的paramData（分页）
   * @param paraIdArr 参数id Arr
   * @param isDelay 是否延遥
   * @param searchTimeRange 时间范围
   * @param searchTimeType 时间类型，星上时间(1)/入库时间(2)
   * @param current 当前页
   * @param size 每页数据量
   */
  getParamDataGroupByParamIdPaging (paraIdArr, isDelay, searchTimeRange, searchTimeType, current, size) {
    return axios.post(`${globalVariable.baseUrl.satManager}/paramData/getParamDataGroupByParamIdPaging`, {
      paraIdArr: paraIdArr,
      isDelay: isDelay,
      searchTimeRange: searchTimeRange,
      searchTimeType: searchTimeType,
      current: current,
      size: size
    })
  },
  /**
   * 获取查询时间段各参数的paraValue最大值最小值信息
   * @param paraIdArr 参数id Arr
   * @param isDelay 是否延遥
   * @param searchTimeRange 时间范围
   * @param searchTimeType 时间类型，星上时间(1)/入库时间(2)
   */
  getParamDataValueRange (paraIdArr, isDelay, searchTimeRange, searchTimeType) {
    return axios.post(`${globalVariable.baseUrl.satManager}/paramData/getParamDataValueRange`, {
      paraIdArr: paraIdArr,
      isDelay: isDelay,
      searchTimeRange: searchTimeRange,
      searchTimeType: searchTimeType
    })
  },
  /**
   * 获取查询时间段的参数的星时范围
   * @param paraIdArr 参数id Arr
   * @param isDelay 是否延遥
   * @param searchTimeRange 时间范围
   * @param searchTimeType 时间类型，星上时间(1)/入库时间(2)
   */
  getParamDataSatelliteTimeRange (paraIdArr, isDelay, searchTimeRange, searchTimeType) {
    return axios.post(`${globalVariable.baseUrl.satManager}/paramData/getParamDataSatelliteTimeRange`, {
      paraIdArr: paraIdArr,
      isDelay: isDelay,
      searchTimeRange: searchTimeRange,
      searchTimeType: searchTimeType
    })
  },
  /**
   * 导出paramData到Excel
   */
  exportParamDataToExcel (paraIds, isDelay, isShowInstructionInfo, isShowRawValue, searchTimeType, searchTimeRange) {
    return axios.post(`${globalVariable.baseUrl.satManager}/paramData/exportParamDataToExcel`, {
      paraIds: paraIds,
      isDelay: isDelay,
      isShowInstructionInfo: isShowInstructionInfo,
      isShowRawValue: isShowRawValue,
      searchTimeRange: searchTimeRange,
      searchTimeType: searchTimeType
    }, {
      responseType: 'arraybuffer'
    })
  }
}
