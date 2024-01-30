import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 指令分组添加修改
   */
  saveOrUpdate(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instructionGroup/saveOrUpdate`, data)
  },
  /**
   * 获取分组列表
   */
  getGroupList(satelliteId) {
    return axios.post(`${BaseUrl}/sat-basic/instructionGroup/getList`, {
      satelliteId,
    })
  },
  /**
   * 删除分组
   */
  removeGroup(groupId) {
    return axios.post(`${BaseUrl}/sat-basic/instructionGroup/remove`, {
      groupId,
    })
  },
  /**
   * 根据指令分组获取指令列表
   * @param {data} {
   *  type, // 分组类型
   *  insData, // 过滤字段
   *  groupIdList, // 分组列表可选
   *  satelliteId, // 卫星id
   * }
   */
  getInsList(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/getList`, data)
  },
  /**
   * 根据指令分组获取指令列表
   */
  getManageCount() {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/getManageCount`, {})
  },
  getManageList(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/getManageList`, data)
  },
  /**
   * 指令分组添加、修改
   */
  saveOrUpdateIns(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/saveOrUpdate`, data)
  },
  /**
   * 指令删除
   */
  removeIns(satelliteId, dataList) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/remove`, {
      satelliteId,
      dataList,
    })
  },
  /**
   * 指令和启用
   * @param { Array<string> } insList
   */
  changeStatus(dataId, enable) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/changeStatus`, {
      dataId,
      enable,
    })
  },
  /**
   * 获取指令日志列表
   */
  getInsLogList(insId) {
    return axios.post(`${BaseUrl}/sat-basic/instruction/getInsLogList`, {
      insId,
    })
  },
  /**
   * 操作指令（校对/审批）
   * @param {string[]} insList 指令id
   * @param {number} success 【3-审核中 2-校检失败】【5-审核通过 2-审核失败】
   */
  operateIns(insList, success, description) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/operateIns`, {
      insList,
      success,
      description,
    })
  },
  /**
   * 获取Excel导出模板
   */
  getExcelTemplate(satelliteId) {
    return axios.post(
      `${BaseUrl}/sat-basic/instruction/getExcelTemplate`,
      {
        satelliteId,
      },
      {
        responseType: 'arraybuffer', // arraybuffer-包含二进制数据
      }
    )
  },
  /**
   * Excel文件转数据，回显
   */
  handleExportExcel(form) {
    return axios.postFile(`${BaseUrl}/sat-basic/instruction/exportExcel`, form)
  },
  /**
   * 批量指令导入
   */
  excelBatchImport(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/excelBatchImport`, data)
  },
  /**
   * Excel文件转数据，回显
   * @param { Array<ImportExcel> } excelCfgList Excel配置
   * @param { string } reqUrl 请求地址
   * @param { string } reqPrams 请求参数，JSON字符串
   * @param { string } fileName 文件名
   * @param { string } dataFiled 数据取值字段
   */
  importExcel(excelCfgList, reqUrl, reqPrams, fileName) {
    return axios.postJson(
      `${BaseUrl}/sat-basic/instruction/importExcel`,
      {
        excelCfgList,
        reqUrl,
        reqPrams,
        fileName,
      },
      {
        responseType: 'arraybuffer', // arraybuffer-包含二进制数据
      }
    )
  },
  /**
   * 获取校对人审批人
   */
  getOperateUser(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/getOperateUser`, data)
  },
  /**
   * 分组映射
   */
  getGroupMapping() {
    return axios.postJson(`${BaseUrl}/sat-basic/instructionGroup/getMapping`, {})
  },
  /**
   * 我的审批中心
   */
  getMyApplyList(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/instruction/myApplyList`, data)
  },
}
