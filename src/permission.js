import router from 'router/index'
import store from 'store/store'
import auth from 'utils/authUtil'
import { setRem } from 'utils/toRem'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import versionTood from 'utils/versionUpdate'

const whiteList = ['/login', '/404'] // 白名单,不需要登录的路由

router.beforeEach(async (to, from, next) => {
  
  //判断当前代码版本是否与服务器中代码版本一致，如不一致则刷新页面获取最新
  versionTood.isNewVersion()

  /* 进度条显示 */
  NProgress.start()

  /* 变更页面标题为跳转到的页面 */
  document.title = to.name || '未知页面'

  /* 获取页面跳转路径 */
  let toPath = to.fullPath

  /* 校验路径信息 */
  toPath = checkPath(to, next)

  /* 权限校验->用户已登录逻辑 */
  if (auth.getToken()) {
    /* 缓存中无用户信息重新获取用户信息后跳转页面，重新触发登录拦截 */
    if (!store.state.user.id) {
      store.dispatch('user/GetInfo').then(() => {
        next({ path: toPath })
      })
      return
    }

    /* 校验路由是否存在 */
    checkUnknownRouter(to, next)

    /* 若用于已处于登录状态，访问登录页直接跳转回首页 */
    if (toPath === '/login') {
      next({ path: '/' })
      return
    }

    /* 除“登录页”以外的白名单直接放行 */
    if (whiteList.indexOf(toPath) !== -1) {
      next()
      return
    }

    next()
    return
  }

  /* 权限校验->用户未登录逻辑 */
  if (whiteList.indexOf(toPath) !== -1) {
    // 访问白名单内路径直接放行
    next()
  } else {
    /* 访问需授权页面，要求用户登录 */
    // 重置用户缓存信息
    store.commit('user/RESET_USER')
    //  跳转登录页
    next('/login')

    /* 如果是从/login访问需要授权的页面未登录会跳转回/login不会触发afterEach中事件 */
    document.title = '登录页'
    NProgress.done()
  }
})

router.afterEach(() => {
  setRem()
  NProgress.done()
})

function checkUnknownRouter (to, next) {
  if (!to.matched.length) {
    next('/404')
  }
}

/**
 * 路径信息校验
 */
function checkPath (to) {
  const token = to.query.token
  /* 判断页面路径是否存在token，若存在则进行登录操作 */
  if (!auth.getToken() && token) {
    auth.setToken(token)
    return to.path
  }
  return to.fullPath
}
