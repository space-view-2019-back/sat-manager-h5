export default {
  namespaced: true,
  state: {
    menus: [] // 用户菜单
  },
  mutations: {
    SET_MENU_TREE: (state, menuTree) => {
      state.menus = menuTree
    }
  },
  actions: {},
  getters: {}
}
