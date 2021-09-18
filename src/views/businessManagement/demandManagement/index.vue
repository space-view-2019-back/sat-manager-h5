<template>
  <div id="demand-management">
    <mapView></mapView>
  </div>
</template>

<script>
import MapView from './components/MapView'
import SubscribeModel from 'api/sat-user/SubscribeModel'

export default {
  components: {
    MapView
  },
  data () {
    return {}
  },
  async created () {
    await this.getUserSubscribeList()
  },
  methods: {
    async getUserSubscribeList () {
      let res = await SubscribeModel.subscribableSatList()
      const { data: { info } } = res
      this.$store.commit('subscribeInfo/SET_SUBSCRIBED_SATELLITES', info)
    }
  }
}
</script>

<style scoped>
#demand-management {
  height: 100%;
}
</style>
