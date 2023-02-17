<template>
  <div v-if="displayType === 'chart'" class="chart-box">
    <div v-if="chartGroupList.length === 0 || showChart" id="paramQueryChart" />

    <div v-if="chartGroupList.length > 0 && !showChart">
      <div class="echarts-box-list" :style="checkStyle">
        <div v-if="eChartList.length > 0" class="charts-item">
          <span class="query-chart-title">未分组</span>
          <echart-component
            :selected-params="search.checkTreeNode"
            :search="search"
            :timeRange="timeRange"
            label="未分组"
            :isResult="true"
            :localStorageKey="localStorageKey"
            dkey="default"
          />
        </div>
        <div v-for="(item, index) in chartGroupList" :key="index" class="charts-item">
          <span class="query-chart-title">{{ item.label }}</span>
          <echart-component
            :timeRange="timeRange"
            :dkey="index + ''"
            :search="search"
            :selected-params="item.data"
            :label="item.label"
            :localStorageKey="localStorageKey"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import EchartComponent from './EchartComponent.vue'
import { cloneDeep } from 'lodash'
import BaiscModel from 'api/sat-ait/BaiscModel'
import heightMinix from 'utils/heightMinix'
import { echartsDefaultColor } from 'utils/colorUtil'
import globalFunction from 'utils/globalFunction'
import { nameComponentMaps, InOrbitComponentMaps } from '../config/nameComponentMaps'

export default {
  mixins: [heightMinix],
  props: ['defaultPageHeight', 'timeRange', 'selected', 'localStorageKey'],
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
      promise: {},
      isRequest: true,
      paramListTable: [],
    }
  },
  components: {
    EchartComponent,
  },
  created() {
    this.setEvents()
  },
  beforeDestroy() {
    this.offEvents()
  },
  methods: {
    setEvents() {
      this.$EventBus.$on('onParamChartQuery', (search) => {
        console.log('onParamChartQuery')
        this.isRequest = true
        this.search = search
        this.$store.commit('dataQuery/SET_SHOW_CHAR', true)
        this.$nextTick(() => {
          this.initChart()
          this.queryByCondition()
        })
      })
      this.$EventBus.$on('onEchartsReset', () => {
        console.log('onEchartsReset')
        this.$nextTick(() => {
          this.initChart()
          this.isRequest = false
          this.queryByCondition()
        })
      })

      // 分组展示
      this.$EventBus.$on('onShowGroupingList', () => {
        this.$store.commit('dataQuery/SET_SHOW_CHAR', false)
        this.chartGroupList = this.getGroupingData()
      })

      // 参数列表
      this.$EventBus.$on('onParamListTable', (tableData) => {
        this.paramListTable = tableData
      })
    },
    offEvents() {
      this.$EventBus.$off('onParamChartQuery')
      this.$EventBus.$off('onEchartsReset')
      this.$EventBus.$off('onShowGroupingList')
      this.$EventBus.$off('onParamListTable')
    },
    initChart() {
      if (this.chart.obj) {
        this.chart.obj.dispose()
      }
      const colors = echartsDefaultColor
      let option = {
        grid: {
          top: '10%',
        },
        color: colors,
        legend: {
          top: '5%',
          type: 'scroll',
          animation: false,
          width: '80%',
          align: 'right',
          selector: [
            {
              type: 'all',
              // 可以是任意你喜欢的 title
              title: '全选',
            },
            {
              type: 'inverse',
              title: '反选',
            },
          ],
          selected: {},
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
      let colorIndex = 0
      const paramListConfig = this.getParamListConfig()
      this.search.checkTreeNode.forEach((param) => {
        if (colorIndex > 8) {
          colorIndex = 0
        }
        const config = paramListConfig.find((item) => item.id === param.id) || {}
        const color = config.color || colors[colorIndex]

        selectedParamIds.push(param.id)
        paramIdParamMap[param.id] = param
        if (config.isShow === false) {
          option.legend.selected[param.tagName] = false
        }
        option.series.push({
          // ${param.paraCode}_
          name: `${param.tagName}`,
          paramId: param.value,
          type: 'line',
          sampling: 'lttb',
          showSymbol: false,
          data: [],
          itemStyle: {
            normal: {
              color, //改变折线点的颜色
              lineStyle: {
                color, //改变折线颜色
              },
            },
          },
        })
        colorIndex = colorIndex + 1
      })

      if (this.showChart) {
        setTimeout(() => {
          this.chart.obj = this.$echartsUtil.initEChart(
            document.getElementById('paramQueryChart'),
            option
          )
          this.setEchartsEvents()
        }, 1)
      }
    },

    setEchartsEvents() {
      this.chart.obj.off('legendSelectchanged') //解决重复触发
      this.chart.obj.off('legendinverseselect') //解决重复触发
      this.chart.obj.off('legendselectall') //解决重复触发
      this.chart.obj.on('legendSelectchanged', (params) => {
        console.log('legendSelectchanged')
        this.setSelected(params)
      })

      this.chart.obj.on('legendinverseselect', (params) => {
        console.log('legendinverseselect')
        this.setSelected(params)
      })

      this.chart.obj.on('legendselectall', (params) => {
        console.log('legendselectall')
        this.setSelected(params)
      })
    },
    setSelected(params) {
      const { selected } = params
      this.chart.obj.setOption({
        legend: { selected },
      })
      const keys = Object.keys(selected)
      keys.forEach((k) => {
        this.paramListTable.find((param) => {
          if (param.tagName === k) {
            param.isShow = selected[k]
            param.targetValue = 0
            return true
          }
        })
      })
      this.$EventBus.$emit('onParamListTableSave')
    },

    /**
     * 查询数据
     */
    queryByCondition: globalFunction.debounce(async function () {
      console.log(888)

      const query = {
        paramCodeList: this.search.checkTreeNode.map((n) => n.id),
        flag: this.search.frameType,
        showInstructionInfo: false,
        startTime: this.timeRange[0],
        endTime: this.timeRange[1],
      }
      let promise
      if (this.isRequest) {
        promise = await BaiscModel.getQueryForEcharts(query)
        this.promise = promise
      }

      if (!this.promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${this.promise.data.msg}`)
        this.$EventBus.$emit('switchLoading', 'chart', false)
        return
      }
      let data = this.promise.data.info
      this.appendDataToChart(data)
      this.$EventBus.$emit('switchLoading', 'chart', false)
    }, 200),
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart(allData) {
      let series = this.chart.obj.getOption().series
      series.forEach((seriesItem) => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.name])
      })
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
      this.paramListTable.forEach((item) => (item.targetValue = 0))
      let paramLength = params.length
      if (!paramLength) {
        return
      }
      let formattedTime = params[0].axisValueLabel
      let tipString = `${formattedTime}<br/>`
      for (let i = 0; i < paramLength; i++) {
        let param = params[i]
        this.paramListTable.forEach((item) => {
          if (item.tagName === param.seriesName) {
            item.targetValue = param.data[1]
          }
        })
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
    getGroupingData() {
      return JSON.parse(localStorage.getItem(this.localStorageKey.groupingData) || '[]')
    },
    getParamListConfig() {
      return JSON.parse(localStorage.getItem(this.localStorageKey.paramListConfig)) || []
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.dataQuery.satellite,
      searchCondition: (state) => state.dataQuery.searchCondition,
      displayType: (state) => state.dataQuery.displayType,
      showChart: (state) => state.dataQuery.showChart,
    }),
    localStorageKey() {
      if (this.selected.isInOrbit) {
        return InOrbitComponentMaps[this.selected.name].localStorageKey
      }
      return nameComponentMaps[this.selected.name].localStorageKey
    },
    checkStyle() {
      return {
        height: this.defaultPageHeight + 'px',
      }
    },
  },
  watch: {
    showChart(newData) {
      if (newData) this.shortList = []
      if (newData) {
        this.$EventBus.$off('onParamListTable')
        // 参数列表
        this.$EventBus.$on('onParamListTable', (tableData) => {
          this.paramListTable = tableData
        })
      }
    },
    defaultPageHeight() {
      this.chart.obj?.resize()
    },
    timeRange: {
      handler: function () {
        if (this.displayType === 'chart') {
          this.initChart()
          this.queryByCondition()
        }
      },
      deep: true,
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
