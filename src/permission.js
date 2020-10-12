import router from 'router/index'
import store from 'store/store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from 'utils/auth'
import UserModel from 'api/UserModel'

const whiteList = ['/login', '/404'] // 白名单,不需要登录的路由
router.beforeEach(async (to, from, next) => {
  NProgress.start()
  let toPath = to.path
  if (getToken()) { // 如果已经登录
    /* 判断vuex中是否存在用户信息 */
    if (toPath === '/login') {
      next({ path: '/' })
      NProgress.done()
    } else if (!store.state.user.permissions.length) {
      store.dispatch('user/GetInfo').then(() => {
        /* 获取用户信息 */
        next({ path: toPath })
      })
    } else {
      if (toPath !== '/404') { // 防止404页面重新跳转到404
        /* 判断用户是否有该菜单,防止用户通过直接输入网站跳转路由 */
        await UserModel.isPass(toPath)
      }
      next()
    }
  } else if (whiteList.indexOf(toPath) !== -1) { // 白名单内路径
    // 直接放行
    next()
  } else { // 既不为白名单路径，又没有登录
    //  跳转登录页
    store.commit('user/RESET_USER')
    next('/login')
    NProgress.done()
  }
})

router.afterEach(() => {
  NProgress.done()
})
