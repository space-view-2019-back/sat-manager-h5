<template>
  <div id="demand-management">
    <mapView></mapView>
  </div>
</template>

<script>
import MapView from 'views/demandManagement/components/MapView'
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
      let subscribeSatList = []
      let queryType = 2
      let promise = await SubscribeModel.querySubscribeInfo(queryType)
      let res = promise.data.info
      // console.log(res)
      for (let i in res) {
        subscribeSatList = subscribeSatList.concat(res[i])
      }
      this.$store.commit('subscribeInfo/SET_SUBSCRIBED_SATELLITES', subscribeSatList)
    }
  }
}
</script>

<style scoped>
#demand-management {
  height: 100%;
}
</style>
