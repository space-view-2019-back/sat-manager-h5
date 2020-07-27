import axios from '../utils/http'
import globalVariable from '../utils/globalVariable'

export default {
  /**
   * 生成短链接
   * @param originUrl 原url
   * @param expireDate 失效日期
   */
  getShortUrl (originUrl, expireDate) {
    return axios.post(`${globalVariable.baseUrl.shortUrl}/generateShortUrl`, {
      url: originUrl,
      expireDate: expireDate
    })
  }
}
