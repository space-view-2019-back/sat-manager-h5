import Vue from 'vue'
import VueRouter from 'vue-router'
import TelemetryDisplay from '../views/TelemetryDisplay'
import ParamQuery from '../views/ParamQuery'
import PlayBack from '../views/PlayBack'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'TelemetryDisplay',
    component: TelemetryDisplay
  },
  {
    path: '/telemetryDisplay/:satelliteId(\\d+)/:packageCode(\\w*)',
    name: 'TelemetryDisplay',
    component: TelemetryDisplay
  },
  {
    path: '/paramQuery',
    name: 'paramQuery',
    component: ParamQuery
  },
  {
    path: '/playBack',
    name: 'playBack',
    component: PlayBack
  }
]

const router = new VueRouter({
  routes
})

export default router
