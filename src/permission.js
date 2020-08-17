import router from 'router/index'
import store from 'store/store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from 'utils/auth'
import UserModel from 'api/UserModel'

const whiteList = ['/login', '/404'] // 白名单,不需要登录的路由
router.beforeEach((to, from, next) => {
  NProgress.start()
  if (getToken()) { // 如果已经登录
    /* 判断vuex中是否存在用户信息 */
    if (to.path === '/login') {
      next({ path: '/' })
      NProgress.done()
    } else if (!store.state.user.permissions.length) {
      store.dispatch('user/GetInfo').then(() => {
        /* 获取用户信息 */
        next({ path: to.path })
      })
    } else {
      if (to.path !== '/404') { // 防止404页面重新跳转到404
        /* 判断用户是否有该菜单,防止用户通过直接输入网站跳转路由 */
        UserModel.isPass(to.path)
      }
      next()
    }
  } else if (whiteList.indexOf(to.path) !== -1) { // 白名单内路径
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
