import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 遥测帧回放
   * @param frame 遥测帧数据
   * @param interval 帧与帧解析之间间隔(ms)
   */
  playbackFrame (frame, interval) {
    return axios.post(`${globalVariable.baseUrl.satManager}/frame/playbackFrame`, {
      frameData: frame,
      interval: interval
    })
  },
  /**
   * 获取遥测质量柱状图绘制数据
   * @param condition plan查询条件
   */
  getFrameQualityData (condition) {
    return axios.post(`${globalVariable.baseUrl.satManager}/frame/getFrameQualityData`, {
      condition: JSON.stringify(condition)
    })
  }
}
