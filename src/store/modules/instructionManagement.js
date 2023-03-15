import store from '../store'

export default {
  namespaced: true,
  state: {
    groupList: [], // 指令分组列表
    idGroupMaps: {}, // 指令分组映射表
  },
  mutations: {
    SET_GROUP_LIST: (state, value) => {
      state.groupList = value
      store.commit('instructionManagement/SET_ID_GROUP_MAPS', value)
    },
    SET_ID_GROUP_MAPS: (state, value) => {
      if (Array.isArray(value)) {
        let idGroupMaps = {}
        value.forEach((group) => {
          group.id && (idGroupMaps[group.id] = group)
        })
        state.idGroupMaps = idGroupMaps
      }
    },
  },
  actions: {},
  getters: {},
}
