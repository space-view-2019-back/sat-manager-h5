import axiosInstance from './http'
import globalVariable from './globalVariable'
import { Message, Notification } from 'element-ui'
import echarts from 'echarts'

export default {
  /**
   * 判断浏览器是否支持LocalStorage
   */
  isSupportLocalStorage () {
    if (window.localStorage) {
      // this.$fun.showNotification('通知', '浏览器支持localstorage', 'success')
      return true
    } else {
      this.$fun.showNotification('通知', '不支持localstorage，请尝试升级浏览器内核或更换浏览器', 'error')
      return false
    }
  },
  /**
   * 判断是否是移动端设备
   */
  isMobile () {
    return navigator.userAgent.match(/(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i)
  },
  /**
   * 显示消息，一般用于显示系统info
   * type：success、warning、info、error
   */
  showMessage (msg, type = 'info', duration = 2000, closable = true) {
    Message({
      showClose: closable,
      message: msg,
      type: type,
      duration: duration
    })
  },
  /**
   * 显示通知,一般用于显示系统error
   * type：success、warning、info、error
   * position：top-left、top-right、bottom-left、bottom-right
   */
  showNotification (title, msg, type = 'error', duration = 2000, position = 'bottom-right') {
    Notification({
      paramTransferTitle: title,
      message: msg,
      type: type,
      duration: duration,
      position: position
    })
  },

  /**
   * 获得短链接
   */
  getShortUrl (originUrl, expireDate) {
    return new Promise((resolve, reject) => {
      axiosInstance.post(`${globalVariable.baseUrl.shortUrl}/generateShortUrl`, {
        url: originUrl,
        expireDate: expireDate
      }).then((response) => {
        resolve(response)
      }).catch((error) => {
        reject(error)
      })
    })
  },
  /**
   * 转换Json为jsObj
   */
  parseJsonToObj (val) {
    return typeof val === 'string' ? JSON.parse(val) : val
  },
  /**
   * 判断字符串是否为JsonString
   */
  isJsonString (str) {
    try {
      if (typeof JSON.parse(str) === 'object') {
        return true
      }
    } catch (e) {
    }
    return false
  },
  /**
   * 位运算快速生成UUID
   */
  getUUID () {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  },
  /**
   * 生成el-date-picker的shortcut对象
   */
  generateShortcut (label, timeMark, interval) {
    return {
      text: label,
      onClick (picker) {
        const end = new Date()
        let start = null
        let temp = new Date()
        switch (timeMark) {
          case 'hour':
            start = temp.setHours(temp.getHours() - interval)
            break
          case 'day':
            start = temp.setDate(temp.getDate() - interval)
            break
          case 'month':
            start = temp.setMonth(temp.getMonth() - interval)
            break
          default:
            this.$fun.showNotification('函数调用错误', 'generateShortcut中传入的timeFlag错误!!!')
        }
        start = new Date(start)
        picker.$emit('pick', [start, end])
      }
    }
  },
  /**
   * 初始化ECharts
   */
  initChart (id, option) {
    let chartDivDom = document.getElementById(id)
    let echartsObj = echarts.init(chartDivDom)
    echartsObj.setOption(option)
    return echartsObj
  },
  /**
   * 格式化时间戳
   */
  formatTimeStamp (stamp) {
    let date = new Date(parseInt(stamp))
    let fullYear = date.getFullYear()
    let month = (date.getMonth() + 1).toString().padStart(2, '0')
    let day = date.getDate().toString().padStart(2, '0')
    let hours = date.getHours().toString().padStart(2, '0')
    let minutes = date.getMinutes().toString().padStart(2, '0')
    let seconds = date.getSeconds().toString().padStart(2, '0')
    return `${fullYear}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }
}
