/**
 * axios封装
 * 请求拦截、响应拦截、错误统一处理
 */
import qs from 'qs'
import axios from 'axios'
import store from 'store/store'
import prompt from 'utils/toastUtil'
import router from 'router/index'
import auth from 'utils/authUtil'
import UserModel from 'api/sat-user/UserModel'
import globalVariable from './globalVariable'

/**
 * 跳转登录页
 * 携带当前页面路由，以期在登录页面完成登录后返回当前页面
 */
/* const toLogin = () => {
  router.replace({
    path: '/login',
    query: {
      redirect: router.currentRoute.fullPath
    }
  })
} */

/**
 * 请求失败后的错误统一处理
 * @param {Number} status 请求失败的状态码
 */
const errorHandle = (status, other) => {
  // 状态码判断
  switch (status) {
    /* // 401: 未登录状态，跳转登录页
        case 401:
          toLogin()
          break
        // 403 token过期
        // 清除token并跳转登录页
        case 403:
          globalFunction.toastTip('登录过期，请重新登录')
          window.localStorage.removeItem('token')
          store.commit('loginSuccess', null)
          setTimeout(() => {
            toLogin()
          }, 1000)
          break */
    // 404请求不存在
    case 404:
      prompt.showNotification('错误', '请求的资源不存在')
      break
    default:
      prompt.showNotification('错误', other)
  }
}

// 创建axios实例
let instance = axios.create({
  timeout: 1000 * 60 * 5,
  withCredentials: true // 影响高德地图获取数据
})

// 设置post默认请求头
instance.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8'

/**
 * 请求拦截器
 */
instance.interceptors.request.use(async config => {
  /* 调用运管平台接口，携带对应token */
  let token = auth.getToken()
  if (token) {
    config.headers.Authorization = token.replaceAll('"', '')
  }

  /* 调用数据平台接口,则先请求数据平台token */
  if (config.url.includes(globalVariable.baseUrl.dataPlatform)) {
    let promise = await UserModel.getPlatformToken()
    if (promise.data.status) {
      token = promise.data.info
      config.headers.Authorization = token.replaceAll('"', '')
    } else {
      /* 数据平台token请求失败，取消当前请求 */
      let source = axios.CancelToken.source()
      config.cancelToken = source.token
      source.cancel('请求已取消！')
      prompt.showErrorMessage('数据平台token获取失败！')
      return config
    }
  }

  return config
}, error => Promise.error(error))

/**
 * 响应拦截器
 */
instance.interceptors.response.use(
  // 请求成功
  res => {
    /* 如果是数据平台请求响应直接放行 */
    if (res.config.url.includes(globalVariable.baseUrl.dataPlatform)) {
      return res
    }

    /* 运管系统请求响应根据返回信息进行处理 */
    if (res.status === 200) {
      let data = res.data
      let {
        status,
        code,
        msg
      } = data
      if (status === undefined || status) {
        // do nothing
      } else {
        prompt.showMessage(msg, 'error', 5000)
        switch (code) {
          case '20011': // 登陆已过期,请重新登陆
            store.commit('user/RESET_USER')
            auth.removeToken()
            location.reload()// 为了重新实例化vue-router对象 避免bug
            break
          case '501': // 登陆已过期,请重新登陆
            router.push({ path: '/404' })
            break
          default:
        }
      }
      return res
    } else {
      Promise.reject(res)
    }
  },
  // 请求失败
  error => {
    const { response } = error
    if (response) {
      // 请求已发出，但是不在2xx的范围
      errorHandle(response.status, response.data.message)
      return Promise.reject(response)
    } else {
      prompt.showNotification('错误', '网络连接超时，请检查网络环境')
      return Promise.reject(error)
      // 处理断网的情况
      // eg:请求超时或断网时，更新state的network状态
      // network状态在app.vue中控制着一个全局的断网提示组件的显示隐藏
      // 关于断网组件中的刷新重新获取数据，会在断网组件中说明
      /* if (!window.navigator.onLine) {
        store.commit('changeNetwork', false)
      } else {
        return Promise.reject(error)
      } */
    }
  })

export default {
  instance,
  /**
   * get方法，对应get请求
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   */
  get (url, params) {
    return new Promise((resolve, reject) => {
      instance.get(url, {
        params
      }).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  },
  /**
   * post方法，content-type为application/x-www-form-urlencoded
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  post (url, params, config = null) {
    return new Promise((resolve, reject) => {
      instance.post(url, qs.stringify(params, {
        arrayFormat: 'repeat'
      }), config)
        .then(res => {
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  },
  /**
   * post方法,content-type为application/json
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  postJson (url, params, config = { headers: { 'content-type': 'application/json;charset=UTF-8' } }) {
    return new Promise((resolve, reject) => {
      instance.post(url, params, config)
        .then(res => {
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  },
  /**
   * post方法,content-type为multipart/form-data
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  postFile (url, params, config = { headers: { 'content-type': 'multipart/form-data' } }) {
    return new Promise((resolve, reject) => {
      instance.post(url, params, config)
        .then(res => {
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  }
}
