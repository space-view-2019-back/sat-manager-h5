import Vue from 'vue'
import VueRouter from 'vue-router'

const _import = require(`router/_import_${process.env.NODE_ENV}`)

Vue.use(VueRouter)

export const constantRouterMap = [
  {
    path: '/login',
    component: _import('system/login/Login'),
    hidden: true
  },
  {
    path: '/404',
    component: _import('404'),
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
        path: 'dashboard',
        component: _import('dashboard/Dashboard')
      },
      {
        path: '/telemetryDisplay/:satelliteId(\\d+)/:paraCodeType(\\w*)',
        name: 'telemetryDisplay',
        component: _import('telemetryDisplay/TelemetryDisplay')
      },
      {
        path: '/paramQuery',
        name: 'paramQuery',
        component: _import('dataQuery/paramQuery/ParamQuery')
      },
      {
        path: '/paramChart',
        name: 'paramChart',
        component: _import('dataQuery/paramChart/ParamChart')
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
        path: '/missionPlanning',
        name: 'missionPlanning',
        component: _import('businessManagement/missionPlanning/MissionPlanning')
      },
      {
        path: '/transmissionTask',
        name: 'transmissionTask',
        component: _import('businessManagement/transmissionTask/TransmissionTask')
      },
      {
        path: '/telemetryList',
        name: 'telemetryList',
        component: _import('telemetry/telemetryRealtime/index')
      },
      {
        path: '/sendCommand',
        name: 'sendCommand',
        component: _import('telemetry/telemetrySendCommand/index')
      },
      {
        path: '/historyQuery',
        name: 'historyQuery',
        component: _import('telemetry/telemetryQuery/index')
      },
      {
        path: '/missionPlan',
        name: 'missionPlan',
        component: _import('telemetry/telemetryMissPlan/index')
      }
    ]
  }
]

export default new VueRouter({
  // routes: constantRouterMap
  routes: constantRouterMap
})
