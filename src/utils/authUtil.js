import storageUtil from 'utils/storageUtil'

const TOKEN_KEY = 'token'

export default {
  getToken () {
    return storageUtil.getLocalStorage(TOKEN_KEY).replaceAll('"', '')
  },
  setToken (value) {
    storageUtil.setLocalStorage(TOKEN_KEY, value)
  },
  removeToken () {
    storageUtil.removeLocalStorage(TOKEN_KEY)
  }
}
