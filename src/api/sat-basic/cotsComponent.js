import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 获取供应商列表
   */
  getShortUrl(satelliteId) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/getProviderConfig`, {
      satelliteId,
    })
  },

  /**
   * 获取用户列表
   */
  getAllUser() {
    return axios.get(`${BaseUrl}/sat-basic/user/getAllUser`)
  },

  /**
   * 添加部件
   */
  saveSatelliteUnit(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/satelliteUnit/saveSatelliteUnit`, data)
    // private Long id;
    // /**
    //  * 部件类型
    //  */
    // @NotBlank(message = "部件类型"+"必填")
    // private String unitType;
    // /**
    //  * 分系统
    //  */
    // @NotBlank(message = "分系统"+"必填")
    // private String sysCode;
    // /**
    //  * 部件统称
    //  */
    // @NotBlank(message = "部件统称"+"必填")
    // private String unitGroup;
    // /**
    //  * 部件型号
    //  */
    // @NotBlank(message = "部件型号"+"必填")
    // private String unitStyle;
    // /**
    //  * 厂家名称
    //  */
    // @NotBlank(message = "厂家名称"+"必填")
    // private String providerName;
    // /**
    //  * 所属设备
    //  */
    // @NotBlank(message = "所属设备"+"必填")
    // private String device;
    // /**
    //  * 部件负责人存json
    //  */
    // @NotEmpty(message = "部件类型"+"必填")
    // private List<SatelliteUnitPersonInfoBo> unitPersonList;
  },

  /**
   * 获取部件列表
   */
  getSatelliteUnitQueryConfig() {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/getQueryConfig`)
  },
  /**
   * 查询列表
   */
  getSatelliteUnitList(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/satelliteUnit/list`, data)
  },
  /**
   * 删除部件信息
   */
  satelliteUnitDelete(dataId) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/delete`, { dataId })
  },
  /**
   * 查询部件授权信息
   */
  getAssignRuleList(unitId) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/assignRuleList`, { unitId })
  },
}
