import SnowflakeId from 'snowflake-id'

const snowflakeId = new SnowflakeId()
export default {
  /**
   * 判断浏览器是否支持LocalStorage
   */
  isSupportLocalStorage () {
    if (window.localStorage) {
      // this.$toastUtil.showNotification('通知', '浏览器支持localstorage', 'success')
      return true
    } else {
      this.$toastUtil.showNotification('通知', '不支持localstorage，请尝试升级浏览器内核或更换浏览器', 'error')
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
   * 生成雪花算法id
   */
  getSnowFlakeId () {
    return snowflakeId.generate()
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
            this.$toastUtil.showNotification('函数调用错误', 'generateShortcut中传入的timeFlag错误!!!')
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
   * 将单位为Byte文件大小转为MB或GB
   */
  convertFileSize (byte) {
    /* 转MB */
    let size = (byte / 1024.0 / 1024.0).toFixed(2)

    /* 判断是否还需要转GB */
    let unit
    if (size > 1024.0) {
      size = (size / 1024.0).toFixed(2)
      unit = 'GB'
    } else {
      unit = 'MB'
    }

    /* 去除多余的0和. */
    while (size.charAt(size.length - 1) === '0') {
      size = size.substr(0, size.length - 1)
    }
    if (size.charAt(size.length - 1) === '.') {
      size = size.replace('.', '')
    }

    return `${size}${unit}`
  }
}
