<template>
  <div id="demand-management">
    <mapView></mapView>
  </div>
</template>

<script>
import MapView from './components/MapView'
import UserModel from 'api/sat-basic/UserModel'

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
      let res = await UserModel.queryAuthedSatelliteGroup()
      const { data: { info } } = res
      let satelliteArr = []
      Object.values(info).forEach(e => {
        satelliteArr = satelliteArr.concat(e)
      })
      this.$store.commit('subscribeInfo/SET_SUBSCRIBED_SATELLITES', satelliteArr)
    }
  }
}
</script>

<style scoped>
#demand-management {
  height: 100%;
}
</style>
