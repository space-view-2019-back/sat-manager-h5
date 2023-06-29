import store from '../store'
import router from '@/router'
import { cloneDeep } from 'lodash'
import { produceAsyncRouter, resetRouter } from '@/utils/routerUtil'
import UserModel from 'api/sat-basic/UserModel'

let state = {
  id: null,
  nickname: '',
  satellites: '',
  menuTrees: [],
  routers: []
}
let stateBackup = cloneDeep(state)

export default {
  namespaced: true,
  state: state,
  mutations: {
    SET_USER: (state, userInfo) => {
      state.id = userInfo.id
      state.nickname = userInfo.nickname
      state.satellites = userInfo.satellites
      state.menuTrees = userInfo.menuTrees
      state.routers = userInfo.routers
    },
    RESET_USER: (state) => {
      /* 清空user state中数据 */
      state = cloneDeep(stateBackup)
      /* 重置路由 */
      resetRouter()
    },
    /**
     * 添加动态路由
     */
    ADD_ROUTERS: (state) => {
      let routers = cloneDeep(state.routers)
      /* 判断动态路由是否已添加，默认只有3个固定路由，登录、注册、404 */
      if (router.getRoutes().length > 3) {
        return
      }
      /* 生产并添加动态路由 */
      produceAsyncRouter(routers)
        .forEach(e => router.addRoute(e))
    }
  },
  actions: {
    /**
     * 获取当前登录用户的所有信息
     */
    async GetInfo () {
      /* 获取用户信息 */
      let promise = await UserModel.getInfo()
      if (promise.data.status) {
        let userInfo = promise.data.info
        store.commit('user/SET_USER', userInfo)
        /* 根据用户信息生成动态路由 */
        store.commit('user/ADD_ROUTERS')
        return true
      } else {
        return false
      }

    }
  },
  getters: {}
}
