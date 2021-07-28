import objectUtil from 'utils/objectUtil'

export default {
  /**
   * 储存数据到LocalStorage
   */
  setLocalStorage (key, val) {
    if (val instanceof String) {
      localStorage.setItem(key, val)
    } else {
      localStorage.setItem(key, JSON.stringify(val))
    }
  },
  /**
   * 从LocalStorage获取数据
   */
  getLocalStorage (key) {
    let value = localStorage.getItem(key)
    if (!objectUtil.isJsonString(value)) {
      return value
    }
    return JSON.parse(value)
  },
  /**
   * 从LocalStorage移除数据
   */
  removeLocalStorage (key) {
    return localStorage.removeItem(key)
  },
  /**
   * 储存数据到SessionStorage
   */
  setSessionStorage (key, val) {
    if (val instanceof String) {
      sessionStorage.setItem(key, val)
    } else {
      sessionStorage.setItem(key, JSON.stringify(val))
    }
  },
  /**
   * 从SessionStorage获取数据
   */
  getSessionStorage (key) {
    let value = sessionStorage.getItem(key)
    if (!objectUtil.isJsonString(value)) {
      return value
    }
    return JSON.parse(value)
  },
  /**
   * 从SessionStorage移除数据
   */
  removeSessionStorage (key) {
    return sessionStorage.removeItem(key)
  }
}
