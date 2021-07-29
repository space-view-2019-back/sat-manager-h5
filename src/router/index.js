import Vue from 'vue'
import VueRouter from 'vue-router'

const _import = require(`router/_import_${process.env.NODE_ENV}`)

Vue.use(VueRouter)

export const constantRouterMap = [
  {
    name: '登录页',
    path: '/login',
    component: _import('system/login/Login'),
    hidden: true
  },
  {
    name: '404',
    path: '/404',
    component: _import('system/404/404'),
    hidden: true
  },
  {
    name: '运管大屏',
    path: '/monitorCenter',
    component: _import('monitorCenter/index'),
    hidden: true
  },
  {
    name: '首页',
    path: '/',
    component: _import('layout/Layout'),
    redirect: '/dashboard',
    hidden: true,
    children: [
      {
        name: '首页面板',
        path: '/dashboard',
        component: _import('system/dashboard/Dashboard')
      },
      {
        name: '指令发送',
        path: '/instructionSend',
        component: _import('instructionSend/index')
      },
      {
        name: '遥测查询',
        path: '/paramQuery',
        component: _import('paramQuery/index')
      },
      {
        name: '任务规划',
        path: '/missionPlanning',
        component: _import('missionPlanning/index')
      },
      {
        name: '实时遥测',
        path: '/realTimeTelemetry',
        component: _import('realTimeTelemetry/index')
      },
      {
        name: '任务管理',
        path: '/taskManagement',
        component: _import('management/taskManagement/index')
      },
      {
        name: '用户管理',
        path: '/userManagement',
        component: _import('systemManagement/userManagement/index')
      },
      {
        name: '需求管理',
        path: '/demandManagement',
        component: _import('demandManagement/index')
      },
      {
        name: '指令生成',
        path: '/instructionGenerator',
        component: _import('instructionGenerator/index')
      },
      {
        /* 地面站管理 */
        path: '/stationManagement',
        name: 'stationManagement',
        component: _import('systemManagement/stationManagement/index')
      },
      {
        /* 卫星管理 */
        path: '/satelliteManagement',
        name: 'satelliteManagement',
        component: _import('systemManagement/satelliteManagement/index')
      },
      {
        /* 用户中心 */
        path: '/userProfile',
        name: 'userProfile',
        component: _import('systemManagement/userProfile/index')
      }
    ]
  }
]

export default new VueRouter({
  routes: constantRouterMap
})
