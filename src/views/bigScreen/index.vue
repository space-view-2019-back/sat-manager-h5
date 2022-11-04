<template>
  <div id="big-screen">
    <Header />
    <Left />
    <Right />
    <EarthView id="earth-view" :subscribeSatelliteIds="subscribeSatelliteIds"></EarthView>
  </div>
</template>

<script>
import Header from './components/Header'
import Left from './components/Left'
import Right from './components/Right'
import EarthView from './components/EarthView'

import SubscribeModel from 'api/sat-basic/SubscribeModel'
export default {
  components: {
    Header,
    Left,
    Right,
    EarthView,
  },
  data() {
    return {
      subscribeSatelliteIds: [],
    }
  },
  async created() {
    await this.getUserSubscribeList()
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
#big-scree,
#earth-view {
  height: 100vh;
  width: 100%;
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  background: black;
}
</style>
