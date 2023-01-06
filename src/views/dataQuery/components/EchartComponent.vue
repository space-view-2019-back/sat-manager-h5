<template>
  <div :class="'charts-box-item charts-box-' + dkey"></div>
</template>

<script>
import { mapState } from 'vuex'
import BaiscModel from 'api/sat-ait/BaiscModel'

export default {
  name: 'EchartComponent',
  props: {
    selectedParams: {
      type: Array,
      default: () => {
        return []
      },
    },
    dkey: {
      type: String,
      default: () => {
        return 'default'
      },
    },
    search: {
      type: Object,
      default: () => {
        return {}
      },
    },
    isResult: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      chart: {
        isLoading: false,
        obj: null,
        page: {
          size: 7,
          total: 0,
          current: 0,
        },
        checkTreeNode: [],
      },
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
      this.queryByCondition(1)
    })
  },
  watch: {
    selectedParams() {
      this.chart.obj.resize()
      this.initChart()
      this.queryByCondition(1)
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.paramQuery.satellite,
      searchCondition: (state) => state.paramQuery.searchCondition,
    }),
  },
  methods: {
    // 获取节点树上的node
    getNodes(tree) {
      const checkTreeNode = []
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children)
          } else {
            e.id.indexOf('PAR_') > -1 && checkTreeNode.push(e)
          }
        })
      }
      treeLeafNode(tree)
      return checkTreeNode
    },
    initChart() {
      if (this.chart.obj) {
        this.chart.obj.clear()
      }
      let option = {
        title: {
          text: '参数曲线',
        },
        legend: {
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
            type: 'inside',
          },
          {},
        ],
        series: [],
      }

      let selectedParamIds = []
      let paramIdParamMap = {}
      this.checkTreeNode = this.selectedParams
      if (!this.isResult) {
        this.checkTreeNode = this.getNodes(this.selectedParams)
      }
      this.checkTreeNode.forEach((param) => {
        selectedParamIds.push(param.id)
        paramIdParamMap[param.id] = param
        option.series.push({
          name: `${param.tagName}`,
          paramId: param.value,
          type: 'line',
          sampling: 'lttb',
          showSymbol: false,
          data: [],
        })
      })
      this.chart.obj = this.$echartsUtil.initEChart(
        document.querySelector(`.charts-box-${this.dkey}`),
        option
      )
    },
    /**
     * 查询表格数据
     */
    async queryByCondition(current) {
      const query = {
        paramCodeList: this.checkTreeNode.map((n) => n.id),
        flag: this.search.frameType,
        showInstructionInfo: false,
        startTime: this.search.timeRange[0],
        endTime: this.search.timeRange[1],
      }

      let promise = await BaiscModel.getQueryForEcharts(query)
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
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart(allData) {
      let series = this.chart.obj.getOption().series
      series.forEach((seriesItem) => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.name])
      })

      console.log(series, '---series---')
      this.chart.obj.setOption({
        series: series,
      })
    },
  },
}
</script>

<style lang="scss">
.charts-box-item {
  width: 100% !important;
  height: 360px;
}
</style>
