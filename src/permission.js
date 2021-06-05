import router from 'router/index'
import store from 'store/store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import auth from 'utils/authUtil'
import UserModel from 'api/UserModel'

const whiteList = ['/login', '/404', '/trafficMonitoring'] // 白名单,不需要登录的路由

router.beforeEach(async (to, from, next) => {
  /* 进度条显示 */
  NProgress.start() /*  */

  /* 跳转拦截 */
  let toPath = to.fullPath
  if (auth.getToken()) { /* 如果已经登录 */
    if (toPath === '/login') { /* 如果用户登录了跳转到了登录页面，直接重定向到首页 */
      next({ path: '/' })
      NProgress.done()
    } else if (!store.state.user.id) { /* 判断vuex中是否存在用户信息 */
      // 获取用户信息
      store.dispatch('user/GetInfo').then(() => {
        next({ path: toPath })
      })
    } else {
      if (toPath !== '/404') { // 防止404页面重新跳转到404
        /* 判断用户是否有该菜单,防止用户通过直接输入网站跳转路由 */
        let promise = await UserModel.isPass(toPath)
        if (!promise.data.status) {
          debugger
          next('/404')
        }
      }
      next()
    }
  } else if (whiteList.indexOf(toPath) !== -1) { /* 未登录用户访问白名单路径 */
    next()
  } else { /* 既不为白名单路径，又没有登录 */
    // 重置用户缓存信息
    store.commit('user/RESET_USER')
    //  跳转登录页
    next('/login')
    NProgress.done()
  }
})

router.afterEach(() => {
  NProgress.done()
})
