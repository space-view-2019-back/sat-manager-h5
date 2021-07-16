import Vue from 'vue'
import VueRouter from 'vue-router'

const _import = require(`router/_import_${process.env.NODE_ENV}`)

Vue.use(VueRouter)

export const constantRouterMap = [
  {
    /* 登录页 */
    path: '/login',
    component: _import('system/login/Login'),
    hidden: true
  },
  {
    /* 404页面 */
    path: '/404',
    component: _import('system/404/404'),
    hidden: true
  },
  {
    /* 运管大屏 */
    path: '/monitorCenter',
    component: _import('monitorCenter/index'),
    hidden: true
  },
  {
    path: '/',
    component: _import('layout/Layout'),
    redirect: '/dashboard',
    name: 'dashboard',
    hidden: true,
    children: [
      /* 首页 */
      {
        path: '/dashboard',
        component: _import('system/dashboard/Dashboard')
      },
      {
        /* 指令发送页面 */
        path: '/instructionSend',
        name: 'instructionSend',
        component: _import('instructionSend/index')
      },
      {
        /* 遥测查询 */
        path: '/paramQuery',
        name: 'paramQuery',
        component: _import('paramQuery/index')
      },
      {
        /* 任务规划 */
        path: '/missionPlanning',
        name: 'missionPlanning',
        component: _import('missionPlanning/index')
      },
      {
        /* 实时遥测 */
        path: '/realTimeTelemetry',
        name: 'realTimeTelemetry',
        component: _import('realTimeTelemetry/index')
      },
      {
        /* 任务管理 */
        path: '/taskManagement',
        name: 'taskManagement',
        component: _import('management/taskManagement/index')
      },
      {
        /* 用户管理 */
        path: '/userManagement',
        name: 'userManagement',
        component: _import('systemManagement/userManagement/index')
      },
      {
        /* 需求管理 */
        path: '/demandManagement',
        name: 'demandManagement',
        component: _import('demandManagement/index')
      },
      {
        /* 指令生成页面 */
        path: '/instructionGenerator',
        name: 'instructionGenerator',
        component: _import('instructionGenerator/index')
      },
      {
        /* 地面站管理 */
        path: '/stationManagement',
        name: 'stationManagement',
        component: _import('systemManagement/stationManagement/index')
      }
    ]
  }
]

export default new VueRouter({
  routes: constantRouterMap
})
