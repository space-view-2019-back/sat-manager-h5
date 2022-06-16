import storageUtil from 'utils/storageUtil'

const tokenKey = 'token'
const refreshTokenKey = 'refreshToken'

export default {
  getToken () {
    return storageUtil.getLocalStorage(tokenKey).replaceAll('"', '')
  },
  setToken (value) {
    storageUtil.setLocalStorage(tokenKey, value)
  },
  removeToken () {
    storageUtil.removeLocalStorage(tokenKey)
  },
  getRefreshTokenKey () {
    return storageUtil.getLocalStorage(refreshTokenKey)
  },
  setRefreshTokenKey (value) {
    storageUtil.setLocalStorage(refreshTokenKey, value)
  },
  removeRefreshTokenKey () {
    storageUtil.removeLocalStorage(refreshTokenKey)
  }
}
