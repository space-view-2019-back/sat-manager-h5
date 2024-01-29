import store from '../store'

export default {
  namespaced: true,
  state: {
    activeGroupId: '', // 当前选中的指令分组id
    groupList: [], // 指令分组列表
    idGroupMaps: {}, // 指令分组映射表
    idUserMaps: {}, // id和用户映射表
  },
  mutations: {
    SET_ACTIVE_GROUP_ID: (state, value) => {
      state.activeGroupId = value
    },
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
    SET_ID_USER_MAPS: (state, value) => {
      state.idUserMaps = value
    },
  },
  actions: {},
  getters: {},
}
