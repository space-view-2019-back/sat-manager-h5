<template>
  <div class="transit-information-container">
    <TransitTable v-if="height > 0" :height="height" />
    <TransitInformationDetail />
  </div>
</template>

<script>
import TransitTable from './TransitTable.vue'
import TransitInformationDetail from './TransitInformationDetail.vue'

export default {
  components: {
    TransitTable,
    TransitInformationDetail,
  },
  data() {
    return {
      height: 0,
    }
  },
  computed: {},
  methods: {
    getHeight() {
      const height = document.querySelector(
        '.transit-information-container'
      )?.clientHeight
      if (!height) {
        setTimeout(() => {
          this.getHeight()
        }, 20)
      }
      this.height = height - 36 - 37 // 36-padding 37-title
    },
  },
  mounted() {
    this.getHeight()
    window.addEventListener('resize', this.getHeight)
  },
}
</script>

<style lang="scss" scoped>
.transit-information-container {
  position: absolute;
  width: calc(100% - 32px);
  height: calc(100vh - 72px - 16 * 2px);
  padding: 16px;
  left: 0;
  top: 0;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  margin-top: 72px;
  z-index: 999;
  display: flex;
  align-items: stretch;
  :deep(.vxe-grid.is--loading) {
    &:before {
      background-color: rgba($color: #000000, $alpha: 0.5);
    }
    .vxe-loading > .vxe-loading--chunk,
    .vxe-loading > .vxe-loading--warpper {
      color: #6dffe9 !important;
    }
    .vxe-loading--text {
      color: #6dffe9 !important;
    }
  }
}
</style>
