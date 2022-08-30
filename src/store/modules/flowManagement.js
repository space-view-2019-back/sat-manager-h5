export default {
  namespaced: true,
  state: {
    /* 初始化需要渲染的卡片数量 */
    cardCount: 5,
    /* 当前在第几步 */
    currentStep: 1,
    /* 当前私有指令 */
    currentPrivateIns: {},
    /* 当前模式：create-新建、draft-草稿、modify-编辑 */
    currentMode: '',
    /* 参数树 */
    packageNameTree: [],
    /* 主分支数据 */
    flowMainData: {},
    /* 是否存在保存但未提交的数据 */
    hasFlowDataDraft: false,
    /* 前判公式 */
    frontFormulaDesc: '',
    /* 后判公式 */
    backFormulaDesc: '',
    /* 抽屉开关状态 */
    drawerVisible: false,
    /* key-指令类型 value-指令Arr 的Map */
    insTypeInsListMap: {},
  },
  mutations: {
    SET_CARD_COUNT: (state, value) => {
      state.cardCount = value
    },
    SET_CURRENT_STEP: (state, value) => {
      state.currentStep = value
    },
    SET_CURRENT_PRIVATE_INS: (state, value) => {
      state.currentPrivateIns = value
    },
    SET_CURRENT_MODE: (state, value) => {
      state.currentMode = value
    },
    SET_FLOW_MAIN_DATA: (state, value) => {
      state.flowMainData = value
    },
    SET_HAS_FLOW_DATA_DRAFT: (state, value) => {
      state.hasFlowDataDraft = value
    },
    SET_PACKAGE_NAME_TREE: (state, value) => {
      state.packageNameTree = value
    },
    SET_FRONT_FORMULA_DESC: (state, value) => {
      state.frontFormulaDesc = value
    },
    SET_BACK_FORMULA_DESC: (state, value) => {
      state.backFormulaDesc = value
    },
    SET_DRAWER_VISIBLE: (state, value) => {
      state.drawerVisible = value
    },
    SET_INS_TYPE_INS_LIST_MAP: (state, value) => {
      state.insTypeInsListMap = value
    },
  },
  actions: {
    initData({ commit }) {
      commit('SET_FRONT_FORMULA_DESC', '')
      commit('SET_BACK_FORMULA_DESC', '')
      commit('SET_CURRENT_STEP', 1)
      commit('SET_CURRENT_PRIVATE_INS', {})
    },
  },
  getters: {},
}
