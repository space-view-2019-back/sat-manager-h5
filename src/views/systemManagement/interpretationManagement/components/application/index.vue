<template>
  <div>
    <el-drawer
      title="编辑"
      ref="drawer"
      :visible.sync="drawerVisible"
      :modal="false"
      :show-close="false"
      direction="rtl"
    >
      <AppContent
        :flowMainData="flowMainData"
        :submitLoading="submitLoading"
        @sonEvent="sonEvent"
      />
    </el-drawer>
  </div>
</template>

<script>
import AppContent from './AppContent.vue'
import store from 'store/store'
import { mapState } from 'vuex'
import storageUtil from 'utils/storageUtil'
import WatchRule from 'api/sat-basic/WatchRuleModel'

export default {
  components: { AppContent },
  data() {
    return {
      drawerVisible: false,
      /* 判读管理提交操作的loading */
      submitLoading: false,
    }
  },
  computed: {
    ...mapState({
      flowMainData: (state) => state.flowManagement.flowMainData,
      currentMode: (state) => state.flowManagement.currentMode,
      userId: (state) => state.user.id,
    }),
  },
  watch: {
    drawerVisible(openStatus) {
      store.commit('flowManagement/SET_DRAWER_VISIBLE', openStatus)
    },
  },
  mounted() {
    this.$EventBus.$on('showApplication', () => {
      this.drawerVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplication')
  },
  methods: {
    sonEvent(event) {
      try {
        this[event]()
      } catch (error) {
        console.error('不存在事件')
      }
    },
    cancelForm() {
      this.drawerVisible = false
    },
    /**
     * 保存表单
     */
    saveFlow() {
      let flow = storageUtil.getLocalStorage('flow') || {}
      flow[this.userId] = this.flowMainData
      storageUtil.setLocalStorage('flow', flow)
      store.commit('flowManagement/SET_HAS_FLOW_DATA_DRAFT', true)
      store.commit('flowManagement/SET_CURRENT_MODE', '')
      this.$emit('goFlowHome')
      this.$message.success('保存成功！')
    },
    /**
     * 提交判读配置
     */
    async handleConfirm() {
      this.submitLoading = true
      let flow = Object.values(this.flowMainData)
      /* 如果是故障判读，没有配置的条件设置为空，失败处置公式设为空 */
      if (flow[0].type === 201) {
        let config = flow[0].successHandleConfig[2].children[0].config
        this.setEmptyFormulaInfoToNull(config)
        if (flow[0].failHandleConfig[2].children[0]?.config[0]) {
          flow[0].failHandleConfig[2].children[0].config[0].postFormulaInfo = null
          flow[0].failHandleConfig[2].children[0].config[0].preFormulaInfo = null
        }
      }
      try {
        let promise = await WatchRule.saveOrUpdateList(flow)
        if (promise.data.status) {
          this.submitLoading = false
          this.$message.success('提交成功')
          /* 如果为草稿模式，需要清除当前用户草稿内容 */
          if (this.currentMode === 'draft') {
            store.commit('flowManagement/SET_HAS_FLOW_DATA_DRAFT', false)
            let flow = storageUtil.getLocalStorage('flow') || {}
            delete flow[this.userId]
            storageUtil.setLocalStorage('flow', flow)
          }
          store.commit('flowManagement/SET_CURRENT_MODE', '')
          this.$refs.drawer.closeDrawer()
          this.$emit('goFlowHome')
        }
      } finally {
        this.submitLoading = false
      }
    },
    /**
     * 将没有配置公式的formulaInfo设置为null
     */
    setEmptyFormulaInfoToNull(config) {
      for (let i = 0; i < config.length; i++) {
        let e = config[i]
        if (e.type === 'instruction') {
          if (!e.preFormula) {
            e.preFormulaInfo = null
          }
          if (!e.postFormula) {
            e.postFormulaInfo = null
          }
        } else if (e.type === 'branch') {
          for (let j = 0; j < e.children.length; j++) {
            const group = e.children[j]
            if (!group.preFormula) {
              group.preFormulaInfo = null
            }
            if (!group.postFormula) {
              group.postFormulaInfo = null
            }
            this.setEmptyFormulaInfoToNull(group.children)
          }
        }
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
::v-deep .el-drawer {
  width: 620px !important;
}
::v-deep .el-drawer__header {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}
</style>
