import store from '../store'
import { cloneDeep } from 'lodash'
import UserModel from 'api/sat-user/UserModel'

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
      state = cloneDeep(stateBackup)
    }
  },
  actions: {
    /**
     * 获取当前登录用户的所有信息
     */
    async GetInfo () {
      let promise = await UserModel.getInfo()
      let userInfo = promise.data.info
      store.commit('user/SET_USER', userInfo)
    }
  },
  getters: {}
}
