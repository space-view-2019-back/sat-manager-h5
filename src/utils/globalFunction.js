import echarts from 'echarts'

export default {
  /**
   * 判断浏览器是否支持LocalStorage
   */
  isSupportLocalStorage () {
    if (window.localStorage) {
      // this.$toast.showNotification('通知', '浏览器支持localstorage', 'success')
      return true
    } else {
      this.$toast.showNotification('通知', '不支持localstorage，请尝试升级浏览器内核或更换浏览器', 'error')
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
  generateShortcut (label, timeMark, interval, isFormatEndTimeToDayUnit = false) {
    return {
      text: label,
      onClick (picker) {
        let start = new Date()
        let end = new Date()
        let temp = new Date()
        let tempCalc = null
        switch (timeMark) {
          case 'hour':
            tempCalc = temp.setHours(temp.getHours() - interval)
            break
          case 'day':
            tempCalc = temp.setDate(temp.getDate() - interval)
            break
          case 'month':
            tempCalc = temp.setMonth(temp.getMonth() - interval)
            break
          default:
            this.$toast.showNotification('函数调用错误', 'generateShortcut中传入的timeFlag错误!!!')
        }
        if (interval >= 0) {
          start = new Date(tempCalc)
        } else {
          end = new Date(tempCalc)
        }
        if (isFormatEndTimeToDayUnit) {
          end.setMinutes(0)
          end.setSeconds(0)
          end.setHours(0)
          if (timeMark === 'month') {
            end.setDate(end.getDate() + 1)
          }
        }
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
  },
  /**
   * 清空对象数据
   */
  emptyObj (obj) {
    for (let key in obj) {
      obj[key] = null
    }
  },
  /**
   * 防抖函数(用法如下方示例)
   */
  /*
  debounceListPlanByConditionPaging: globalFunction.debounce(
    function (isExpired) {
      /!* 注意，不能写成箭头函数形式 否则访问不到vm this *!/
      this.listPlanByConditionPaging(isExpired)
    }, 500),
   */
  debounce (func, ms = 500) {
    let timer
    return function (...args) {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        func.apply(this, args)
      }, ms)
    }
  },
  /**
   * 节流函数
   */
  throttle (func, ms = 500) {
    let canRun = true
    return function (...args) {
      if (!canRun) return
      canRun = false
      setTimeout(() => {
        func.apply(this, args)
        canRun = true
      }, ms)
    }
  },
  /**
   * 对象深拷贝
   */
  deepClone (obj) {
    return JSON.parse(JSON.stringify(obj))
  },
  /**
   * 根据字符串排序（包括汉字也能排序）
   */
  sortString (arr) {
    arr.sort(function (item1, item2) {
      return item1.localeCompare(item2, 'zh-CN')
    })
    return arr
  }
}
