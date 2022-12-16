// 卫星管理请求
import axios from "utils/http";
import globalVariable from "utils/globalVariable";

const urlPath = globalVariable.baseUrl.satManager;

export default {
  /**
   * 型号，批次，卫星列表
   */
  getStyleBatchSateliteList() {
    return axios.get(`${urlPath}/sat-ait/basic/getStyleBatchSateliteList`);
  },
  getCmdList(satelliteId) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getCmdList`, {
      satelliteIdList: [satelliteId],
    });
  },

  /**
   * 包列表
   * @param { Array<String> } satelliteIdList 卫星id
   */
  getPackageList(satelliteIdList) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getPackageList`, {
      satelliteIdList,
    });
  },

  /**
   * 参数查询
   * @param { Array<String>, startTime: string, endTime: string, flag: number, showInstructionInfo: boolean  } params 参数
   */
  getPackageList(data) {
    return axios.postJson(`${urlPath}sat-ait/paramData/listForTable`, data);
  },
};
