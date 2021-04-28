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
  getLocalStorage (key) {
    return localStorage.getItem(key)
  },
  removeLocalStorage (key) {
    return localStorage.removeItem(key)
  }
}
