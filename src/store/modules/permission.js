import { asyncRouterMap, constantRouterMap } from 'router/index'

export default {
  namespaced: true,
  state: {
    routers: [], // 本用户所有的路由,包括了固定的路由和下面的asyncRouters
    asyncRouters: [], // 本用户的角色赋予的新增的动态路由
    menus: [] // 用户菜单
  },
  mutations: {
    SET_ROUTERS: (state, routers) => {
      state.routers = constantRouterMap
      state.asyncRouters = routers
      state.routers = constantRouterMap.concat(routers) // 将固定路由和新增路由进行合并, 成为本用户最终的全部路由信息
    },
    SET_MENU_TREE: (state, menuTree) => {
      state.menus = menuTree
    }
  },
  actions: {
    GenerateRoutes ({ commit }, userPermission) {
      commit('SET_ROUTERS', asyncRouterMap)
    }
  },
  getters: {}
}
