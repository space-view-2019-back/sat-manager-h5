import Vue from 'vue'
import VueRouter from 'vue-router'

const _import = require(`router/_import_${process.env.NODE_ENV}`)

Vue.use(VueRouter)

export const constantRouterMap = [
  {
    path: '/login',
    component: _import('login/Login'),
    hidden: true
  },
  {
    path: '/404',
    component: _import('404'),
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
        path: 'dashboard',
        component: _import('dashboard/Dashboard')
      },
      {
        path: '/telemetryDisplay/:satelliteId(\\d+)/:packageCode(\\w*)',
        name: 'telemetryDisplay',
        component: _import('telemetryDisplay/TelemetryDisplay')
      },
      {
        path: '/paramQuery',
        name: 'paramQuery',
        component: _import('telemetryQuery/ParamQuery')
      },
      {
        path: '/paramChart',
        name: 'paramChart',
        component: _import('telemetryQuery/ParamChart')
      },
      {
        path: '/playBack',
        name: 'playBack',
        component: _import('playBack/PlayBack')
      },
      {
        path: '/roleManage',
        name: 'roleManage',
        component: _import('system/management/Role')
      },
      {
        path: '/userManage',
        name: 'userManage',
        component: _import('system/management/User')
      },
      {
        path: '/instruction',
        name: 'instruction',
        component: _import('remoteControl/Instruction')
      },
      {
        path: '/telemetryPlan',
        name: 'telemetryPlan',
        component: _import('remoteControl/telemetryPlan')
      }
    ]
  }
]

export default new VueRouter({
  // routes: constantRouterMap
  routes: constantRouterMap
})
