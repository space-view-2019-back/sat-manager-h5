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
    path: '/trafficMonitoring',
    component: _import('trafficMonitoring/allList'),
    hidden: true
  },
  {
    path: '/',
    component: _import('layout/Layout'),
    redirect: '/dashboard',
    name: 'dashboard',
    hidden: true,
    children: [
      {
        path: '/dashboard',
        component: _import('system/dashboard/Dashboard')
      },
      {
        path: '/playBack',
        name: 'playBack',
        component: _import('system/playBack/PlayBack')
      },
      {
        path: '/roleManage',
        name: 'roleManage',
        component: _import('system/management/role/Role')
      },
      {
        path: '/userManage',
        name: 'userManage',
        component: _import('system/management/User')
      },
      {
        path: '/telemetryPlan',
        name: 'telemetryPlan',
        component: _import('businessManagement/telemetryPlan/TelemetryPlan')
      },
      {
        path: '/station',
        name: 'station',
        component: _import('businessManagement/station/Station')
      },
      {
        path: '/transmissionTask',
        name: 'transmissionTask',
        component: _import('businessManagement/transmissionTask/TransmissionTask')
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
      }
    ]
  }
]

export default new VueRouter({
  routes: constantRouterMap
})
