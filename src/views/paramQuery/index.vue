<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader class="param-query__constellation-container"/>

    <!-- 搜索栏 -->
    <SearchBar class="param-query__search-bar-container"/>

    <!-- 参数Table -->
    <ParamQueryTable class="param-query__param-display-container"/>

    <!-- 参数Echarts -->
    <ParamQueryChart class="param-query__param-display-container"/>
  </div>
</template>

<script>
import PageHeader from './components/PageHeader'
import SearchBar from './components/SearchBar'
import ParamQueryTable from './components/ParamQueryTable'
import ParamQueryChart from './components/ParamQueryChart'

export default {
  components: {
    PageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryChart
  },
  data () {
    return {}
  },
  methods: {},
  computed: {}
}
</script>

<style rel="stylesheet/scss" lang="scss">
.param-query {
  &__constellation-container {
    width: 100%;
    margin-bottom: 3px;
    height: 40px;
  }

  &__search-bar-container {
    width: 100%;
    height: 72px;
  }

  &__param-display-container {
    width: 99%;
    height: calc(100vh - 167px) !important;
    margin-top: 3px;
    padding: 0 10px 0 10px;
    //box-shadow: 0 2px 1px 0 rgba(0, 0, 0, .1);
    border: 1px solid #ebeef5;
    background-color: #FFF;
  }
}
</style>
