import UserModel from 'api/UserModel'
import { setToken } from 'utils/auth'
import MenuModel from 'api/MenuModel'
import store from '../store'

export default {
  namespaced: true,
  state: {
    id: null,
    userCode: '',
    nickname: '',
    roles: [],
    menus: [],
    permissions: []
  },
  mutations: {
    SET_USER: (state, userInfo) => {
      let { id, userCode, nickname, mobile, avatar, roleList, menuIdSet, permissionCodeSet } = userInfo
      state.id = id
      state.userCode = userCode
      state.nickname = nickname
      state.mobile = mobile
      state.avatar = avatar
      state.roles = roleList
      state.menus = menuIdSet
      state.permissions = permissionCodeSet
    },
    RESET_USER: (state) => {
      state.id = null
      state.userCode = ''
      state.nickname = ''
      state.mobile = ''
      state.avatar = ''
      state.roles = []
      state.menus = []
      state.permissions = []
    }
  },
  actions: {
    /**
     * 获取当前登录用户的所有信息 包含 id userCode nickname roles menus permissions
     */
    async GetInfo () {
      let promise = await UserModel.getInfo()
      /* 储存用户信息 */
      let userInfo = promise.data.info
      store.commit('user/SET_USER', userInfo)
      /* 用cookie保存用户登录状态 */
      setToken()
      /* 获取根据用户信息（存储在shiro中的用户信息）生成菜单树 */
      promise = await MenuModel.getMenuTreeByPermissions()
      let menuTree = promise.data.info
      store.commit('permission/SET_MENU_TREE', menuTree)
      /* 根据用户信息（存储在shiro中的用户信息）动态生成router */
    }
  },
  getters: {}
}
