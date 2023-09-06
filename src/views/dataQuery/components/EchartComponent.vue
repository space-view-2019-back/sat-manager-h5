<template>
  <div :class="'charts-box-item charts-box-' + dkey"></div>
</template>

<script>
import { mapState } from 'vuex'
import BaiscModel from 'api/sat-ait/BaiscModel'
import store from 'store/store'
import { echartsDefaultColor } from 'utils/colorUtil'

export default {
  name: 'EchartComponent',
  props: {
    label: String,
    selectedParams: {
      type: Array,
      default: () => {
        return []
      },
    },
    timeRange: {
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
    localStorageKey: {
      type: Object,
      default: () => ({}),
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
      isRequest: true,
      paramListTable: [],
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
      this.queryByCondition()
    })
  },
  created() {
    // 参数列表
    this.$EventBus.$on('onParamListTable', (tableData) => {
      this.paramListTable = tableData
    })

    this.$EventBus.$emit('initGroupingChart')

    // 重回图表
    this.$EventBus.$on('onEchartsReset', () => {
      if (this.showChart) return
      this.$nextTick(() => {
        this.initChart()
        this.isRequest = false
        this.queryByCondition()
      })
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('onEchartsReset')
  },
  watch: {
    selectedParams() {
      this.chart.obj.resize()
      this.initChart()
      this.queryByCondition()
    },
    timeRange: {
      handler: function () {
        this.initChart()
        this.queryByCondition()
      },
      deep: true,
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.paramQuery.satellite,
      searchCondition: (state) => state.paramQuery.searchCondition,
      showChart: (state) => state.dataQuery.showChart,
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
        this.chart.obj.dispose()
      }
      const colors = echartsDefaultColor
      let option = {
        title: {
          text: '',
        },
        color: colors,
        legend: {
          type: 'scroll',
          animation: false,
          width: '80%',
          align: 'right',
          selector: [
            {
              type: 'all',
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
            type: 'inside',
          },
          {},
        ],
        series: [],
      }

      let selectedParamIds = []
      let paramIdParamMap = {}
      const paramListConfig = this.getParamListConfig()
      const chartGroupList = this.getGroupingData()

      let colorIndex = 0

      this.checkTreeNode = this.selectedParams
      if (!this.isResult) {
        this.checkTreeNode = this.getNodes(this.selectedParams)
      }
      this.checkTreeNode.forEach((param) => {
        if (colorIndex > 8) {
          colorIndex = 0
        }

        const config = paramListConfig.find((item) => item.id === param.id) || {}
        const color = config.color || colors[colorIndex]
        // 全部关闭时
        let hide = config.isShow === false
        // 是否有特定开打的
        chartGroupList.forEach((item) => {
          if (item.value === this.label) {
            item.checkNodes.find((node) => {
              console.log()
              if (node.id === param.id) {
                if (node.isShow === true) {
                  hide = false
                }
                if (node.isShow === false) {
                  hide = true
                }
                return true
              }
            })
          }
        })

        selectedParamIds.push(param.id)
        paramIdParamMap[param.id] = param

        if (hide) {
          option.legend.selected[param.tagName] = false
        }

        option.series.push({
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
      this.chart.obj = this.$echartsUtil.initEChart(
        document.querySelector(`.charts-box-${this.dkey}`),
        option
      )
      this.setEchartsEvents()
    },

    // 注册图表交互事件
    setEchartsEvents() {
      this.chart.obj.off('legendselectchanged') //解决重复触发
      this.chart.obj.on('legendSelectchanged', (params) => {
        this.setSelected(params)
      })

      this.chart.obj.on('legendinverseselect', (params) => {
        this.setSelected(params)
      })

      this.chart.obj.on('legendselectall', (params) => {
        this.setSelected(params)
      })
    },
    setSelected(params) {
      const paramListConfig = this.getParamListConfig()
      const { selected } = params
      this.chart.obj.setOption({
        legend: { selected },
      })
      // 找到对应的数据
      const chartGroupList = this.getGroupingData()

      chartGroupList.find((item) => {
        if (item.value === this.label) {
          const keys = Object.keys(selected)
          keys.forEach((k) => {
            item.checkNodes.find((param) => {
              if (param.tagName === k) {
                param.isShow = selected[k]
                if (param.isShow) {
                  paramListConfig.forEach((config) => {
                    if (config.id === param.id) {
                      config.isShow = true
                    }
                  })
                  this.setParamListConfig(paramListConfig)
                }
                return true
              }
            })
            this.paramListTable.find((param) => {
              if (param.tagName === k) {
                param.targetValue = 0
                return true
              }
            })
          })
          return true
        }
      })
      this.setGroupingData(chartGroupList)

      this.$EventBus.$emit('onListTablesReset')
    },
    setGroupingData(chartGroupList) {
      localStorage.setItem(
        this.localStorageKey.groupingData,
        JSON.stringify(chartGroupList)
      )
    },
    setParamListConfig(data) {
      localStorage.setItem(this.localStorageKey.paramListConfig, JSON.stringify(data))
    },

    /**
     * 查询表格数据
     */
    async queryByCondition() {
      console.log(999);
      const query = {
        paramCodeList: this.checkTreeNode.map((n) => n.id),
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
      this.isRequest = true

      if (!this.promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${this.promise.data.msg}`)
        this.$EventBus.$emit('switchLoading', 'chart', false)
        return
      }
      let data = this.promise.data.info
      this.appendDataToChart(data)
      this.$EventBus.$emit('switchLoading', 'chart', false)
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
      this.paramListTable.forEach((item) => (item.targetValue = 0))
      for (let i = 0; i < paramLength; i++) {
        let param = params[i]
        let data = param.data
        tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`
        tipString += `${param.seriesName} : ${data[2]}<br/>`
        this.paramListTable.forEach((item) => {
          if (item.tagName === param.seriesName) {
            item.targetValue = param.data[1]
          }
        })
      }
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        store.commit('dataQuery/SET_CURRENT_CHARTS_LABEL', this.label)
      }, 100)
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

      this.chart.obj.setOption({
        series: series,
      })
    },
    getGroupingData() {
      return JSON.parse(localStorage.getItem(this.localStorageKey.groupingData) || '[]')
    },
    getParamListConfig() {
      return JSON.parse(localStorage.getItem(this.localStorageKey.paramListConfig)) || []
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
