/**
 * axios封装
 * 请求拦截、响应拦截、错误统一处理
 */
import qs from 'qs'
import axios from 'axios'
import store from 'store/store'
import prompt from 'utils/toastUtil'
import auth from 'utils/authUtil'
import UserModel from 'api/sat-basic/UserModel'
import globalVariable from './globalVariable'
import pakoUtil from './pakoUtil'
import router from 'router/index'

// 创建axios实例
let instance = axios.create({
  timeout: 1000 * 60 * 5,
  withCredentials: true // 影响高德地图获取数据
})

/**
 * 请求拦截器
 */
instance.interceptors.request.use(async config => {
  /* 请求时标明自身来源 */
  config.headers.SystemTag = 'SatManager'

  /* 调用运管平台接口，携带对应token */
  let token = auth.getToken()
  if (token) {
    config.headers.Authorization = token
  }

  /* 调用数据平台接口,则先请求数据平台token */
  if (config.url.includes(globalVariable.baseUrl.dataPlatform)) {
    delete config.headers.SystemTag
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
      return handleSuccessResponse(res)
    } else {
      Promise.reject(res)
    }
  },
  // 请求失败
  error => {
    const { response } = error
    if (response) {
      // 请求已发出，但是不在2xx的范围
      handleResponseError(response.status, response.data.message)
      return Promise.reject(response)
    } else {
      prompt.showNotification('错误', '网络连接超时，请检查网络环境')
      return Promise.reject(error)
    }
  }
)

/**
 * 请求失败后的错误统一处理
 * @param {Number} status 请求失败的状态码
 * @param {String} other 错误说明
 */
const handleResponseError = (status, other = '') => {
  // 状态码判断
  switch (status) {
    case 404:
      prompt.showNotification('错误', '请求的资源不存在')
      break
    default:
      prompt.showNotification('错误', other)
  }
}

/**
 * 处理请求响应
 */
const handleSuccessResponse = (res) => {
  let data = res.data
  if (data instanceof String) {
    data = JSON.parse(data)
  }
  let {
    status,
    code,
    msg,
    info,
    gzipped
  } = data
  /* 状态不存在直接返回 */
  if (status === undefined) {
    return res
  }

  /* 状态正确 */
  if (status) {
    if (!gzipped) {
      // 无需gzip解压缩，直接返回
      return res
    }
    // gzip解压缩
    data.info = JSON.parse(pakoUtil.unzip(info))
    return res
  }

  /* 状态错误，进行对应处理 */
  prompt.showMessage(msg, 'error', 5000)
  switch (code) {
    case '500': // 登陆已过期,请重新登陆
      store.commit('user/RESET_USER')
      auth.removeToken()
      if (window.location.href.split('?').length > 1) {
        // 携带参数时，调到登录页
        router.push({ path: '/login'})
      } else {
        // 不携带参数时，重新实例化vue-router对象 避免bug
        location.reload()
      }
      break
    default:
  }
  return res
}

export default {
  instance,
  /**
   * get方法，对应get请求
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   */
  get (url,
       params) {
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
  post (url,
        params,
        config = { headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' } }) {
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
  postFile (url,
            params,
            config = { headers: { 'content-type': 'multipart/form-data' } }) {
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
