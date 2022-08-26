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
      <AppContent @sonEvent="sonEvent" />
    </el-drawer>
  </div>
</template>

<script>
import AppContent from './AppContent.vue'
import store from 'store/store'
import { mapState } from 'vuex'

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
     * 提交判读配置
     */
    handleConfirm() {
      console.log(this.flowMainData)
      this.$refs.drawer.closeDrawer()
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
