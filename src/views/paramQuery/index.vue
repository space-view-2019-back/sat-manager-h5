<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header
      class="param-query__constellation-container"
      @checkHeight="checkHeight"
      @onSatelliteChange="onSatelliteChange"/>

    <!-- 搜索栏 -->
    <SearchBar class="param-query__search-bar-container"/>

    <!-- 参数Table -->
    <ParamQueryTable
      class="param-query__param-display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"/>

    <!-- 参数Echarts -->
    <ParamQueryChart
      class="param-query__param-display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"/>
  </div>
</template>

<script>
import PageHeader from 'components/pageHeader'
import SearchBar from './components/SearchBar'
import ParamQueryTable from './components/ParamQueryTable'
import ParamQueryChart from './components/ParamQueryChart'
import store from 'store/store'

export default {
  components: {
    PageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryChart
  },
  data () {
    return {
      pageHeight: 0
    }
  },
  computed: {
    checkStyle () {
      return {
        '--check-height': this.pageHeight + 'px'
      }
    }
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('paramQuery/SET_SATELLITE', satellite)
    },
    checkHeight (height) {
      this.pageHeight = height
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.param-query {
  &__constellation-container {
    width: 100%;
    margin-bottom: 3px;
  }

  &__search-bar-container {
    width: 100%;
    height: 72px;
  }

  &__param-display-container {
    width: 99%;
    height: calc(100vh - (167px + var(--check-height))) !important;
    margin-top: 3px;
    padding: 0 10px 0 10px;
    border: 1px solid #ebeef5;
    background-color: #FFF;
  }
}
</style>
