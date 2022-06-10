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
      /* 获取根据用户信息（存储在shiro中的用户信息）生成菜单树 */
      await store.dispatch('user/getMenus')
      // promise = await MenuModel.getMenuTreeByPermissions()
      // let menuTree = promise.data.info
      // menuTree[4].children.unshift({
      //   icon: "#iconyonghuguanli",
      //   id: "10040",
      //   name: "菜单管理",
      //   parentId: "5",
      //   sort: 0,
      //   status: true,
      //   url: "/menuManagement",
      //   userId: "1514416006873948162"
      // })
      // //临时添加角色管理
      // menuTree[4].children.unshift({
      //   icon: "#iconyonghuguanli",
      //   id: "10041",
      //   name: "角色管理",
      //   parentId: "5",
      //   sort: 0,
      //   status: true,
      //   url: "/roleManagement",
      //   userId: "1514416006873948162"
      // })
      // store.commit('permission/SET_MENU_TREE', menuTree)
    },
    /**
     * 获取菜单列表
     */
    async getMenus () {
      const promise = await MenuModel.getSelectMenuList()
      let menuTree = promise.data.info
      store.commit('permission/SET_MENU_TREE', menuTree)
    }
  },
  getters: {}
}
