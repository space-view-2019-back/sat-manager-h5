import objectUtil from 'utils/objectUtil'

export default {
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
   * 将 Date 转化为指定格式的String
   *  月(M)、日(d)、小时(h)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，
   *  年(y)可以用 1-4 个占位符，毫秒(S)只能用 1 个占位符(是 1-3 位的数字)
   * 例子：
   *  (new Date()).Format("yyyy-MM-dd HH:mm:ss.S") ==> 2006-07-02 08:09:04.423
   *  (new Date()).Format("yyyy-M-d H:m:s.S")      ==> 2006-7-2 8:9:4.18
   */
  format (date, format) {
    let o = {
      'M+': date.getMonth() + 1, // 月份
      'd+': date.getDate(), // 日
      'H+': date.getHours(), // 小时
      'm+': date.getMinutes(), // 分
      's+': date.getSeconds(), // 秒
      'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
      S: date.getMilliseconds() // 毫秒
    }
    if (/(y+)/.test(format)) {
      format = format.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (let k in o) {
      if (new RegExp('(' + k + ')').test(format)) {
        format = format.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)))
      }
    }
    return format
  },
  /**
   * 将时间格式化成yyyy-MM-dd HH:mm:ss
   */
  formatByDefault (date) {
    return this.format(date, 'yyyy-MM-dd HH:mm:ss')
  },
  /**
   * 判断两个时间是否有交集
   */
  isDateIntersection (s1, s2, n1, n2) {
    if (!(s1 instanceof Date) || !(s2 instanceof Date) ||
      !(n1 instanceof Date) || !(n2 instanceof Date)) {
      return
    }

    if (s1 >= n1 && s1 <= n2) {
      return true
    }

    if (s2 >= n1 && s2 <= n2) {
      return true
    }

    return s1 <= n1 && s2 >= n2
  },
  /**
   * 获取当前时间
   */
  getCurrentTime () {
    return this.format(new Date(), 'yyyy-MM-dd HH:mm:ss')
  },
  /**
   * 获取某天开始时间
   */
  getStartOfDay (dateStr) {
    return new Date(new Date(new Date(dateStr).toLocaleDateString()).getTime())
  },
  /**
   * 获取某天开始时间
   */
  getEndOfDay (dateStr) {
    return new Date(new Date(new Date(dateStr).toLocaleDateString()).getTime() + 24 * 60 * 60 * 1000 - 1)
  },
  /**
   * 加n天
   */
  plusDay (date, dayToPlus) {
    let cloneDate = new Date(objectUtil.deepClone(date))
    cloneDate = cloneDate.setDate(cloneDate.getDate() + dayToPlus)
    return new Date(cloneDate)
  },
  /**
   * 减n天
   */
  minusDay (date, dayToMinus) {
    return this.plusDay(date, dayToMinus * -1)
  },
  /**
   * 加n秒
   * @param date 初始日期，可为字符串或Date对象
   * @param secToPlus 需要加的秒数
   * @param outputType string/object，输出类型可为字符串或Date对象
   */
  plusSecond (date, secToPlus, outputType = 'object') {
    if (!['string', 'object'].includes(outputType)) {
      throw new Error(`不存在的输出类型${outputType}`)
    }

    if (typeof date === 'string') {
      date = new Date(date)
    }
    let resultDate = new Date(date.getTime() + secToPlus * 1000)
    if (outputType === 'object') {
      return resultDate
    } else if (outputType === 'string') {
      return this.formatByDefault(resultDate)
    }
  },
  /**
   * 获取两时间的差值
   * @param date1 时间1
   * @param date2 时间2
   * @param type 差值类型
   *             millis - 毫秒值
   *             seconds- 秒值
   *             minutes- 分钟
   *             hours  - 小时
   *             days   - 天
   */
  duration (date1, date2, type = 'seconds', isDecimal = false) {
    date1 = new Date(date1)
    date2 = new Date(date2)
    let durationMap = {
      millis: 1,
      seconds: 1000,
      minutes: 60 * 1000,
      hours: 60 * 60 * 1000,
      days: 24 * 60 * 60 * 1000
    }
    let typeTag = durationMap[type]
    if (!typeTag) {
      throw new Error('传入差值类型错误！')
    }
    if (!isDecimal) {
      return Math.floor((date2.getTime() - date1.getTime()) / typeTag)
    } else {
      return (date2.getTime() - date1.getTime()) / typeTag
    }
  },
  /**
   * 获取星期几
   */
  getDayOfWeek (inputDate) {
    const currentDate = inputDate ? new Date(inputDate) : new Date();
    const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六'];
    const dayIndex = currentDate.getDay();
    const dayName = '星期' + daysOfWeek[dayIndex];
    return dayName;
  },
  /**
   * （仅比较两个日期的时间部分）开始日期时间是否早于结束日期时间
   * @param startTimeStr 开始时间，格式为：'2022-12-06 14:44:34'
   * @param endTimeStr  结束时间，格式为：'2022-12-46 04:44:34'
   * @return true-早于，false-晚于
   */
  compareTimeOnly (startTimeStr, endTimeStr) {
    const fixedDate = startTimeStr.split(' ')[0]
    const startTime = new Date([fixedDate, startTimeStr.split(' ')[1]].join(' '))
    const endTime = new Date([fixedDate, endTimeStr.split(' ')[1]].join(' '))
    return startTime < endTime
  },
  /**
   * 将时间段按指定天数进行分割
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param dayInterval 分割周期
   */
  splitByDay (startTime, endTime, dayInterval) {
    const result = []
    const startDate = new Date(startTime)
    const endDate = new Date(endTime)

    let tempTime = startDate
    const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000
    while (true) {
      tempTime.setDate(tempTime.getDate() + dayInterval)
      if (tempTime >= endDate) {
        result.push([new Date(tempTime.getTime() - dayInterval * ONE_DAY_IN_MILLISECONDS), endDate])
        break
      } else {
        result.push([new Date(tempTime.getTime() - dayInterval * ONE_DAY_IN_MILLISECONDS), new Date(tempTime)])
        if (tempTime.getTime() === endDate.getTime()) {
          break
        }
      }
    }
    return result
  }
}
