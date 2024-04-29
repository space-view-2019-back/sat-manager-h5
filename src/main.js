/* Vue */
import Vue from 'vue'
import App from '@/App.vue'
import router from '@/router'
import store from 'store/store'
import directives from 'directive/directives'
import '@/permission' // 权限
/* Element-UI */
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
/* Service Worker */
import '@/unregisterServiceWorker'
/* 引入工具类 */
import axiosInstance from 'utils/http'
import globalVariable from 'utils/globalVariable'
import globalFunction from 'utils/globalFunction'
import colorUtil from 'utils/colorUtil'
import toastUtil from 'utils/toastUtil'
import arrayUtil from 'utils/arrayUtil'
import objectUtil from 'utils/objectUtil'
import desUtil from 'utils/desUtil'
import dateUtil from 'utils/dateUtil'
import storageUtil from 'utils/storageUtil'
import echartsUtil from 'utils/echartsUtil'
import threadUtil from 'utils/threadUtil'
/* Vxe-table */
import 'xe-utils'
import VXETable from 'vxe-table'
import 'vxe-table/lib/style.css'
/* UmyUi */
import UmyUi from 'umy-ui'
import 'umy-ui/lib/theme-chalk/index.css' // 引入样式
/* SlideVerify */
import SlideVerify from 'vue-monoplasty-slide-verify'
/* animate.css */
import animated from 'animate.css'
/* VueCesium */
import VueCesium from 'vue-cesium'
/* VueClipboard */
import VueClipboard from 'vue-clipboard2'
/* VueRouter */
import Router from 'vue-router'
/* 23所密钥监听 */
import listen23Promise from 'utils/listen23Promise'
import '@/assets/css/iconfont.css'
import '@/assets/css/iconfont.js'

/* svg-icon */
import '@/icons/index.js'

/* 前端更新提示 femessage/update-popup */
// import '@femessage/update-popup/app/main'
/* 系统全局样式引入 */
import 'styles/index.scss'
/* 大屏自适应 */
import 'utils/toRem'
// window.CESIUM_BASE_URL = '/Cesium'

Vue.use(directives)
Vue.use(ElementUI)
Vue.use(VXETable)
Vue.use(UmyUi)
Vue.use(SlideVerify)
Vue.use(animated)
Vue.use(VueCesium, {
  cesiumPath: './Cesium/Cesium.js',
  accessToken:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzNTg0MGMwNS04ODk0LTRhMzYtYjgyZS0wNGM3NDAwYzU1N2EiLCJpZCI6MTMyNTM1LCJpYXQiOjE2ODA4MzE0MDZ9.ZhpSsurrCfNNOLdSRUTcVytET3lWlAPGnvLvU6pLJFE',
})
Vue.use(VueClipboard)

Vue.prototype.$axios = axiosInstance
Vue.prototype.$var = globalVariable
Vue.prototype.$fun = globalFunction
Vue.prototype.$colorUtil = colorUtil
Vue.prototype.$toastUtil = toastUtil
Vue.prototype.$arrayUtil = arrayUtil
Vue.prototype.$desUtil = desUtil
Vue.prototype.$objectUtil = objectUtil
Vue.prototype.$dateUtil = dateUtil
Vue.prototype.$storageUtil = storageUtil
Vue.prototype.$echartsUtil = echartsUtil
Vue.prototype.$threadUtil = threadUtil
Vue.prototype.$EventBus = new Vue()

Vue.config.productionTip = false

const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch((err) => err)
}

listen23Promise().then(() => {
  new Vue({
    router,
    store,
    render: (h) => h(App),
  }).$mount('#app')
})
