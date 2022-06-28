import UserModel from 'api/sat-user/UserModel'
import MenuModel from 'api/sat-user/MenuModel'
import store from '../store'

export default {
  namespaced: true,
  state: {
    id: null,
    userCode: '',
    nickname: '',
    roles: [],
    menus: [],
    permissions: [],
    satellites: '',
  },
  mutations: {
    SET_USER: (state, userInfo) => {
      let {
        id,
        userCode,
        nickname,
        mobile,
        avatar,
        roleList,
        menuIdSet,
        permissionCodeSet,
        satellites,
      } = userInfo
      state.id = id
      state.userCode = userCode
      state.nickname = nickname
      state.mobile = mobile
      state.avatar = avatar
      state.roles = roleList
      state.menus = menuIdSet
      state.permissions = permissionCodeSet
      state.satellites = satellites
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
    },
  },
  actions: {
    /**
     * 获取当前登录用户的所有信息 包含 id userCode nickname roles menus permissions
     */
    async GetInfo({ commit, dispatch, state }) {
      let promise = await UserModel.getInfo()
      /* 储存用户信息 */
      let userInfo = promise.data.info
      commit('SET_USER', userInfo)
      /* 获取根据用户信息（存储在shiro中的用户信息）生成菜单树 */
      await dispatch('getMenus')
    },
    /**
     * 获取菜单列表
     */
    async getMenus() {
      const promise = await MenuModel.getSelectMenuList()
      let menuTree = promise.data.info
      store.commit('permission/SET_MENU_TREE', menuTree)
    },
  },
  getters: {},
}
