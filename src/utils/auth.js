import Cookies from 'js-cookie'

const LoginKey = 'isLogin'

export function getToken () {
  return Cookies.get(LoginKey)
}

export function setToken () {
  return Cookies.set(LoginKey, '1')
}

export function removeToken () {
  return Cookies.remove(LoginKey)
}
