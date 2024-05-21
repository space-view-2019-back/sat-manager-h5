<template>
  <div
    id="big-screen"
    v-loading="loading"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.5)"
  >
    <Nav />
    <Left />
    <Right />
    <EarthView id="earth-view" :subscribeSatelliteIds="subscribeSatelliteIds"></EarthView>
    <!-- 运控中心 -->
    <TransitInformation v-if="showTransitInformation" />
  </div>
</template>

<script>
import Nav from './components/Nav.vue'
import Left from './components/Left'
import Right from './components/Right'
import EarthView from './components/EarthView'
import TransitInformation from './components/transitInformation'

import SubscribeModel from 'api/sat-basic/SubscribeModel'
import { mapState } from 'vuex'

export default {
  components: {
    Nav,
    Left,
    Right,
    EarthView,
    TransitInformation,
  },
  data() {
    return {
      loading: true,
      subscribeSatelliteIds: [],
    }
  },
  async created() {
    await this.getUserSubscribeList()
  },
  mounted() {
    setTimeout(() => {
      this.$nextTick(() => {
        this.loading = false
      })
    }, 2000)
  },
  computed: {
    ...mapState({
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
    }),
  },
  methods: {
    // 查询用户订阅的卫星
    async getUserSubscribeList() {
      let subscribeSatelliteIds = []
      let res = await SubscribeModel.subscribableSatList()
      const {
        data: { info, status },
      } = res
      if (status && info) {
        if (info.length > 0) {
          info.forEach((v) => {
            subscribeSatelliteIds.push(v.id)
          })
        }
      }
      this.subscribeSatelliteIds = subscribeSatelliteIds
    },
  },
}
</script>

<style lang="scss" scoped>
#big-screen,
#earth-view {
  height: 100vh;
  width: 100%;
  position: fixed;
  z-index: 2;
  top: 0;
  left: 0;
  overflow: hidden;
  :deep(.el-loading-spinner) {
    .el-icon-loading {
      font-size: 48px;
      color: #6dffe9;
    }
    .el-loading-text {
      color: #6dffe9;
    }
  }
}
</style>
