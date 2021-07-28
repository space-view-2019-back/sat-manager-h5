<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader class="real-time-telemetry__constellation-container"/>

    <div v-if="satellite" class="real-time-telemetry__param-data-container">
      <!-- 遥测数据Table -->
      <ParamDataTable class="real-time-telemetry__param-data-table-container"/>

      <!-- 遥测数据charts -->
      <div class="real-time-telemetry__param-data-chart-container">
        <SingleParamChart
          v-for="paramId in subscribedParamIds"
          :param="subscribedParamsMap[paramId]"
          :key="paramId"/>
      </div>
    </div>
  </div>
</template>

<script>
import PageHeader from './components/PageHeader'
import ParamDataTable from './components/ParamDataTable'
import SingleParamChart from './components/SingleParamChart'
import { mapState } from 'vuex'

export default {
  components: {
    PageHeader,
    ParamDataTable,
    SingleParamChart
  },
  data () {
    return {}
  },
  methods: {},
  computed: {
    ...mapState({
      satellite: state => state.realTimeDisplay.satellite,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.real-time-telemetry {
  &__constellation-container {
    width: 100%;
    height: 5%;
  }

  &__param-data-container {
    width: 100%;
    height: 94%;
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: space-between;

    .real-time-telemetry {

      &__param-data-table-container, &__param-data-chart-container {
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);
        border: 1px solid #EBEEF5;
        background-color: #FFF;
        color: #303133;
      }

      &__param-data-table-container {
        margin-top: 0.3%;
        width: 60%;
        height: 100%;
      }

      &__param-data-chart-container {
        margin-top: 0.3%;
        width: 39.9%;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow-y: scroll;
      }
    }
  }
}
</style>
