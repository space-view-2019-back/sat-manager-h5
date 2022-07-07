import Vue from 'vue'
import VueRouter from 'vue-router'
console.log(process.env.NODE_ENV);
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
    component: _import('system/layout/Layout'),
    redirect: '/dashboard',
    hidden: true,
    children: [
      /* ============================== 常规功能 =================================== */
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
        name: '指令生成',
        path: '/instructionGenerator',
        component: _import('instructionGenerator/index')
      },
      /* ============================== 业务管理 =================================== */
      {
        name: '任务管理',
        path: '/taskManagement',
        component: _import('businessManagement/taskManagement/index')
      },
      {
        /* 卫星管理 */
        path: '/satelliteManagement',
        name: '卫星管理',
        component: _import('businessManagement/satelliteManagement/index')
      },
      {
        /* 地面站管理 */
        path: '/stationManagement',
        name: '地面站管理',
        component: _import('businessManagement/stationManagement/index')
      },
      {
        name: '需求管理',
        path: '/demandManagement',
        component: _import('businessManagement/demandManagement/index')
      },
      /* ============================== 系统管理 =================================== */
      {
        name: '角色管理',
        path: '/roleManagement',
        component: _import('systemManagement/roleManagement/index')
      },
      {
        name: '菜单管理',
        path: '/menuManagement',
        component: _import('systemManagement/menuManagement/index')
      },
      {
        name: '用户管理',
        path: '/userManagement',
        component: _import('systemManagement/userManagement/index')
      },
      {
        /* 用户中心 */
        path: '/userProfile',
        name: '用户中心',
        component: _import('systemManagement/userProfile/index')
      },
      {
        /* 数据管理 */
        path: '/dataManagement',
        name: '数据管理',
        component: _import('systemManagement/dataManagement/index')
      },
      {
        /* 数据管理 */
        path: '/instructionManagement',
        name: '指令模板管理',
        component: _import('instructionManagement/index')
      },
      {
        /* 捷径 */
        path: '/flowManagement',
        name: '捷径',
        component: _import('systemManagement/flowManagement/index')
      }
    ]
  }
]

export default new VueRouter({
  routes: constantRouterMap
})
