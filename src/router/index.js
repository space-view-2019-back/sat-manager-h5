import Vue from 'vue'
import VueRouter from 'vue-router'

const _import = require(`router/_import_${process.env.NODE_ENV}`)

Vue.use(VueRouter)

/* 仅预设几个固定页面，其余路由根据用户权限动态加载 */
export const constantRouterMap = [
  {
    name: '登录页',
    path: '/login',
    component: _import('system/login/Login'),
    hidden: true
  },
  {
    name: '注册页',
    path: '/register',
    component: _import('system/login/Register'),
    hidden: true
  },
  {
    name: '404',
    path: '/404',
    component: _import('system/404/404'),
    hidden: true
  }
]

export const initRouter = () => {
  return new VueRouter({
    routes: constantRouterMap
  })
}

let router = initRouter()

export default router
