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
      <AppContent :flowMainData="flowMainData" @sonEvent="sonEvent" />
    </el-drawer>
  </div>
</template>

<script>
import AppContent from './AppContent.vue'
import store from 'store/store'
import { mapState } from 'vuex'
import storageUtil from 'utils/storageUtil'
import JudgeConfig from 'api/sat-basic/JudgeConfig'

export default {
  components: { AppContent },
  data() {
    return {
      drawerVisible: false,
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
      this.$emit('goTemplate')
      this.$message.success('保存成功！')
    },
    /**
     * 提交判读配置
     */
    async handleConfirm() {
      let flow = Object.values(this.flowMainData)
      let promise = await JudgeConfig.saveOrUpdateList(flow)
      if (promise.data.status) {
        this.$message.success('提交成功')
        this.$refs.drawer.closeDrawer()
        this.$emit('goTemplate')
        /* 如果为草稿模式，需要清除当前用户草稿内容 */
        if (this.currentMode === 'draft') {
          store.commit('flowManagement/SET_HAS_FLOW_DATA_DRAFT', false)
          let flow = storageUtil.getLocalStorage('flow') || {}
          delete flow[this.userId]
          storageUtil.setLocalStorage('flow', flow)
        }
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
/deep/.el-drawer {
  width: 620px !important;
}
/deep/.el-drawer__header {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}
</style>
