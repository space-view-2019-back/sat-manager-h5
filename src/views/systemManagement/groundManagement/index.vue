<template>
  <div class="ground-main">
    <Header @getDatas="getData" :loading = "loading"/>
    <Table/>
  </div>
</template>

<script>
import Header from './components/Header'
import Table from './components/Table'
import { getStationList } from 'api/sat-station/stationModel'

let vm
export default {
  name: 'index',
  components: {
    Header,
    Table
  },
  data () {
    return {
      loading: false
    }
  },
  created () {
    vm = this
    this.getData()
  },
  methods: {
    getData () {
      vm.loading = true
      getStationList({ status: false }).then((res) => {
        console.log(res)
      }).finally(() => {
        vm.loading = false
      })
    }
  }
}
</script>

<style scoped lang="scss">
.ground-main {
  padding: 20px;
}
</style>
