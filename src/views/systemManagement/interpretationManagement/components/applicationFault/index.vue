<template>
  <div>
    <el-drawer
      title="编辑"
      ref="drawerRef"
      :visible.sync="drawerVisible"
      :modal="false"
      :show-close="false"
      direction="rtl"
      :close-on-press-escape="false"
      :wrapperClosable="true"
    >
      <FaultAppContent @sonEvent="sonEvent" :drawerVisible="drawerVisible" :data="data" />
    </el-drawer>
  </div>
</template>

<script>
import FaultAppContent from './FaultAppContent.vue'

export default {
  components: { FaultAppContent },
  data() {
    return {
      /* 一个卡片下所有数据 */
      data: null,
      drawerVisible: false,
    }
  },
  watch: {},
  mounted() {
    this.$EventBus.$on('showApplicationFault', (data) => {
      this.data = data
      this.drawerVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplicationFault')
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
    handleConfirm() {
      this.$refs.drawerRef.closeDrawer()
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
