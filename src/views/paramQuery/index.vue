<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
      @onSatelliteChange="onSatelliteChange"
    />

    <!-- 搜索栏 -->
    <SearchBar
      class="search-bar-container"
    />

    <!-- 参数Table -->
    <param-query-table
      class="display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"
    />

    <!-- 参数Echarts -->
    <param-query-chart
      class="display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"
    />

    <!-- 参数导出 -->
    <param-query-export/>
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import SearchBar from './components/SearchBar'
import ParamQueryTable from './components/ParamQueryTable'
import ParamQueryChart from './components/ParamQueryChart'
import ParamQueryExport from './components/ParamQueryExport'
import store from 'store/store'

export default {
  components: {
    PageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryChart,
    ParamQueryExport
  },
  data () {
    return {
      pageHeight: 0,
    }
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('paramQuery/SET_SATELLITE', satellite)
    },
    onPageHeaderHeightChange (height) {
      this.pageHeight = height
    }
  },
  computed: {
    checkStyle () {
      return {
        '--page-header-height': this.pageHeight + 'px'
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.search-bar-container {
  width: 100%;
  height: 72px;
}

.display-container {
  width: 99%;
  height: calc(100vh - (167px + var(--page-header-height))) !important;
  margin-top: 3px;
  padding: 0 10px 0 10px;
  border: 1px solid #ebeef5;
  background-color: #FFF;
}
</style>
