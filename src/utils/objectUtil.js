/**
 * 对象和Json工具函数都放在此工具类
 */
export default {
  /**
   * 对象深拷贝
   */
  deepClone (obj) {
    return JSON.parse(JSON.stringify(obj))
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
  }
}
