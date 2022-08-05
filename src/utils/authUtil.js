import storageUtil from 'utils/storageUtil'

const TOKEN_KEY = 'token'

export default {
  getToken () {
    let token = storageUtil.getLocalStorage(TOKEN_KEY)
    return token ? token.replaceAll('"', '') : token
  },
  setToken (value) {
    storageUtil.setLocalStorage(TOKEN_KEY, value)
  },
  removeToken () {
    storageUtil.removeLocalStorage(TOKEN_KEY)
  }
}
