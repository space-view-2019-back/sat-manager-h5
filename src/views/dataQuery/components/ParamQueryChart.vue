<template>
  <div v-if="displayType === 'chart'" class="chart-box">
    <div v-if="chartGroupList.length === 0 || showGroup" id="paramQueryChart" />

    <div v-if="chartGroupList.length > 0 && !showGroup">
      <div class="echarts-box-list" :style="checkStyle">
        <div v-if="eChartList.length > 0" class="charts-item">
          <span class="query-chart-title">未分组</span>
          <echart-component :selected-params="eChartList" dkey="default" />
        </div>
        <div v-for="(item, index) in chartGroupList" :key="index" class="charts-item">
          <span class="query-chart-title">{{ item.name }}</span>
          <echart-component :dkey="index + ''" :selected-params="item.data" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import EchartComponent from './EchartComponent.vue'
import { cloneDeep } from 'lodash'
import BaiscModel from 'api/sat-ait/BaiscModel'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  props: ['defaultPageHeight'],
  data() {
    return {
      chart: {
        obj: null,
        page: {
          size: 3,
          total: 0,
          current: 0,
        },
      },
      // eChart分组
      chartGroupList: [],
      // 临时保存分组
      shortList: [],
      // 当前需显示的chart
      eChartList: [],
      shortChartList: [],
      chartVisible: false,
      groupVisible: false,
      groupForm: {},
      search: {},
      showGroup: true,
    }
  },
  components: {
    EchartComponent,
  },
  created() {
    this.$EventBus.$on('onParamChartQuery', (search) => {
      console.log(search, '--------')
      this.search = search
      this.$nextTick(() => {
        this.initChart()
        this.queryByCondition(1)
      })
    })

    // 分组展示
    this.$EventBus.$on('onShowGroupingList', () => {
      this.chartGroupList = JSON.parse(localStorage.getItem('groupingData')) || []
      this.showGroup = false
      console.log('----------------onShowGroupingList-------------------');
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('onParamChartQuery')
    this.$EventBus.$off('onShowGroupingList')
  },
  methods: {
    initChart() {
      if (this.chart.obj) {
        this.chart.obj.clear()
      }
      let option = {
        grid: {
          top: '10%',
        },
        legend: {
          top: '5%',
          type: 'scroll',
          animation: false,
          width: '80%',
          align: 'right',
          selector: [
            {
              type: 'all or inverse',
              title: '全选',
            },
            {
              type: 'inverse',
              title: '反选',
            },
          ],
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              show: false,
            },
          },
          enterable: true,
          formatter: this.echartsToolTipsFormatter,
          extraCssText: 'max-height:50%;overflow:auto',
          showDelay: 0,
        },
        toolbox: {
          top: 20,
          right: 60,
          orient: 'vertical',
          dataZoom: [],
          feature: {
            dataZoom: {
              yAxisIndex: 'none',
            },
            restore: {},
            saveAsImage: {},
          },
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
        },
        yAxis: {
          type: 'value',
        },
        dataZoom: [
          {
            type: 'slider',
            show: true,
          },
          {
            type: 'inside',
          },
          {
            type: 'slider',
            show: true,
            yAxisIndex: 0,
            height: '80%',
            left: '4%',
          },
        ],
        series: [],
      }

      let selectedParamIds = []
      let paramIdParamMap = {}
      console.log(this.search.checkTreeNode, 'this.search.checkTreeNode----------');
      this.search.checkTreeNode.forEach((param) => {
        selectedParamIds.push(param.id)
        paramIdParamMap[param.id] = param
        option.series.push({
          // ${param.paraCode}_
          name: `${param.tagName}`,
          paramId: param.value,
          type: 'line',
          sampling: 'lttb',
          showSymbol: false,
          data: [],
        })
      })

      this.chart.obj = this.$echartsUtil.initEChart(
        document.getElementById('paramQueryChart'),
        option
      )
    },

    /**
     * 查询数据
     */
    async queryByCondition() {
      const query = {
        paramCodeList: this.search.checkTreeNode.map((n) => n.id),
        flag: this.search.frameType,
        showInstructionInfo: false,
        startTime: this.search.timeRange[0],
        endTime: this.search.timeRange[1],
      }

      let promise = await BaiscModel.getQueryForEcharts(query)
      // let promise = await ParamDataModel.queryEcharts(query)
      console.log(promise, 'promise -----')

      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
        this.$EventBus.$emit('switchLoading', 'chart', false)
        return
      }
      let data = promise.data.info
      this.appendDataToChart(data)

      if (this.chart.page.current < this.chart.page.total) {
        await this.queryByCondition(++current)
      } else {
        this.$EventBus.$emit('switchLoading', 'chart', false)
      }
    },
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart(allData) {
      let series = this.chart.obj.getOption().series
      series.forEach((seriesItem) => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.name])
      })
      console.log(allData, '----------allData---------------');
      console.log(series,  '-----------seriesItem.data----------------');
      this.chart.obj.setOption({
        series: series,
      })
      this.initGroup()
    },
    /**
     * 格式化echartsToolTipsInfo
     */
    echartsToolTipsFormatter(params, ticket, callback) {
      if (!params) {
        return ''
      }
      let paramLength = params.length
      if (!paramLength) {
        return
      }
      let formattedTime = params[0].axisValueLabel
      let tipString = `${formattedTime}<br/>`
      for (let i = 0; i < paramLength; i++) {
        let param = params[i]
        let data = param.data
        tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`
        tipString += `${param.seriesName} : ${data[2]}<br/>`
      }
      return tipString
    },
    // 初始化分组
    initGroup() {
      const { selectedParams = [] } = this.searchCondition
      this.eChartList = cloneDeep(selectedParams)
      this.shortChartList = cloneDeep(selectedParams)
    },
    chartGroup() {
      const { selectedParams = [] } = this.searchCondition
      if (selectedParams.length <= 2) {
        this.$message.warning('数据量小，暂不支持分组')
        return
      }
      this.chartVisible = true
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.dataQuery.satellite,
      searchCondition: (state) => state.dataQuery.searchCondition,
      displayType: (state) => state.dataQuery.displayType,
    }),
    checkStyle() {
      return {
        '--page-header-height': this.defaultPageHeight + 'px',
      }
    },
  },
  watch: {
    showGroup(newData) {
      if (newData) this.shortList = []
    },
    defaultPageHeight() {
      this.chart.obj?.resize()
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss">
.chart-box {
  position: relative;
  height: 100%;

  .query-chart-title {
    font-size: 14px;
    margin: 5px 0;
    font-weight: bold;
  }

  .chart-set-button {
    position: absolute;
    left: 1%;
    top: 1.6%;
  }

  #paramQueryChart {
    width: 100%;
    height: 100%;
  }

  .echarts-box-list {
    width: 100%;
    height: calc(100vh - (180px + var(--page-header-height)));
    overflow-y: scroll;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;

    .charts-item {
      width: 49%;
    }
  }
}
</style>
