<template>

    <div v-if="displayType===2" class="chart-box">
      <div
        v-if="chartGroupList.length === 0 || showGroup"
        id="paramQueryChart"
        v-loading.body="chart.isLoading"
        element-loading-background="rgba(255, 255, 255, 0.8)"
        element-loading-spinner="el-icon-loading"
        element-loading-text="参数查询中..."
      ></div>
      <div v-if="chartGroupList.length > 0 && !showGroup">
        <div class="echarts-box-list" :style="checkStyle">
          <div v-if="eChartList.length> 0" class="charts-item">
            <span class="query-chart-title">未分组</span>
            <echart-component :selected-params="eChartList" dkey="default"/>
          </div>
          <div v-for="(item, index) in chartGroupList" :key="index" class="charts-item">
            <span class="query-chart-title">{{item.name}}</span>
            <echart-component :dkey="index + ''" :selected-params="item.params"/>
          </div>
        </div>
      </div>

      <div class="chart-set-button">
        <el-button size="mini" @click="chartGroup">
          分组查看
        </el-button>
      </div>
      <el-dialog
        :visible.sync="chartVisible"
        title="分组管理"
        width="50%">
        <div>
          <el-button size="small" @click="openGroup">新增分组</el-button>
          <div>
            <el-card class="box-card">
              <div slot="header" class="clearfix">
                <span>未分组</span>
              </div>
              <div v-for="item in eChartList" :key="item.id" class="text item">
                {{ item.paraName }}
              </div>
            </el-card>
            <template v-for="(item, index) in shortList">
              <el-card :key="index" class="box-card">
                <div slot="header" class="clearfix">
                  <span>{{ item.name }}</span>
                </div>
                <div v-for="items in item.params" :key="items.id" class="text item">
                  {{ items.paraName }}
                </div>
              </el-card>
            </template>
          </div>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="chartVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveChartGroup">确 定</el-button>
        </span>
      </el-dialog>
      <el-dialog
        :visible.sync="groupVisible"
        title="分组信息"
        width="30%">
        <el-form ref="form" :model="groupForm" label-width="80px">
          <el-form-item label="分组名称">
            <el-input v-model="groupForm.name"></el-input>
          </el-form-item>
          <el-form-item label="分组参数">
            <el-select v-model="groupForm.params" multiple placeholder="分组显示的参数">
              <template v-for="item in eChartList">
                <el-option :key="item.id" :label="item.paraName" :value="item.id"></el-option>
              </template>
            </el-select>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="groupVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveGroup">确 定</el-button>
        </span>
      </el-dialog>
  </div>
</template>

<script>

import { mapGetters, mapState } from 'vuex'
import pakoUtil from 'utils/pakoUtil'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import EchartComponent from 'views/paramQuery/components/EchartComponent'
import { cloneDeep } from 'lodash'

export default {
  props: ['defaultPageHeight'],
  data () {
    return {
      chart: {
        isLoading: false,
        obj: null,
        page: {
          size: 7,
          total: 0,
          current: 0
        }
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
      groupForm: {}
    }
  },
  components: {
    EchartComponent
  },
  created () {
    this.$EventBus.$on('onParamChartQuery', () => {
      this.$nextTick(() => {
        this.initChart()
        this.queryByCondition(1)
      })
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('onParamChartQuery')
  },
  methods: {
    initChart () {
      if (this.chart.object) {
        this.chart.object.clear()
      }
      let option = {
        grid: {
          top: '10%'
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
              title: '全选'
            },
            {
              type: 'inverse',
              title: '反选'
            }
          ]
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              show: false
            }
          },
          enterable: true,
          formatter: this.echartsToolTipsFormatter,
          extraCssText: 'max-height:50%;overflow:auto',
          showDelay: 0
        },
        toolbox: {
          top: 20,
          right: 60,
          orient: 'vertical',
          dataZoom: [],
          feature: {
            dataZoom: {
              yAxisIndex: 'none'
            },
            restore: {},
            saveAsImage: {}
          }
        },
        xAxis: {
          type: 'time',
          boundaryGap: false
        },
        yAxis: {
          type: 'value'
        },
        dataZoom: [{
          type: 'inside'
        }, {}],
        series: []
      }

      let selectedParamIds = []
      let paramIdParamMap = {}
      this.searchCondition.selectedParams.forEach(param => {
        selectedParamIds.push(param.id)
        paramIdParamMap[param.id] = param
        option.series.push({
          name: `${param.paraName}`,
          paramId: param.id,
          type: 'line',
          sampling: 'lttb',
          showSymbol: false,
          data: []
        })
      })

      this.chart.obj = this.$echartsUtil.initEChart(document.getElementById('paramQueryChart'), option)
    },
    /**
     * 查询表格数据
     */
    async queryByCondition (current) {
      this.chart.page.current = current
      let size = this.chart.page.size

      let {
        timeType,
        timeRange,
        dataType,
        selectedParams
      } = this.searchCondition

      let searchStartDate = new Date(timeRange[0])
      let searchEndDate = new Date(timeRange[1])
      /* 获取数据总页数 */
      this.chart.page.total = Math.ceil((searchEndDate.getTime() - searchStartDate.getTime()) / (size * 86400000))

      /* 根据当前页数计算时间 */
      let startDate = null
      let endDate = null

      if (current === 1) {
        /* 如果当前为第一页 */
        startDate = searchStartDate
        endDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(startDate, size))
        if (searchEndDate.getTime() < endDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate
        }
        if (this.chart.page.total !== 1) {
          this.chart.isLoading = true
        }
      } else if (current === this.chart.page.total) {
        /* 如果当前为最后一页 */
        startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
        endDate = searchEndDate
        this.chart.isLoading = false
      } else {
        /* 如果为中间页 */
        startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
        endDate = this.$dateUtil.plusDay(startDate, size)
      }
      // this.$toastUtil.showMessage(`查询时间范围（${this.$dateUtil.formatByDefault(startDate)}==>${this.$dateUtil.formatByDefault(endDate)}）`, 'success', 10000)

      /* 根据查询时间进行参数查询 */
      let paramIds = selectedParams.map(item => {
        return item.id
      })
      let promise = await ParamDataModel.queryForEcharts(this.satellite.id, paramIds, dataType, timeType
        , [this.$dateUtil.formatByDefault(startDate), this.$dateUtil.formatByDefault(endDate)])
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
        return
      }
      let data = JSON.parse(pakoUtil.unzip(promise.data.info))
      this.appendDataToChart(data)

      if (this.chart.page.current !== this.chart.page.total) {
        await this.queryByCondition(++current)
      }
    },
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart (allData) {
      let series = this.chart.obj.getOption().series
      series.forEach(seriesItem => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.paramId])
      })
      this.chart.obj.setOption({
        series: series
      })
      this.initGroup()
    },
    /**
     * 格式化echartsToolTipsInfo
     */
    echartsToolTipsFormatter (params, ticket, callback) {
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
        tipString += (`${param.seriesName} : ${data[2]}<br/>`)
      }
      return tipString
    },
    // 初始化分组
    initGroup () {
      const { selectedParams = [] } = this.searchCondition
      this.eChartList = cloneDeep(selectedParams)
      this.shortChartList = cloneDeep(selectedParams)
    },
    chartGroup () {
      const { selectedParams = [] } = this.searchCondition
      if (selectedParams.length <= 2) {
        this.$message.warning('数据量小，暂不支持分组')
        return
      }
      this.chartVisible = true
    },
    openGroup () {
      this.groupForm = {}
      this.groupVisible = true
    },
    // 保存分组信息
    saveGroup () {
      const {
        name = null,
        params = []
      } = this.groupForm
      if (!name || params.length < 1) {
        this.$message.warning('请完善分组')
        return
      }
      // 返回未选择数据
      const newList = this.eChartList.filter(item => {
        return params.filter(v => item.id === v).length < 1
      })
      // 分组数据
      const groupList = this.eChartList.filter(item => {
        return params.filter(v => item.id === v).length > 0
      })
      const data = {
        name,
        params: groupList
      }
      this.shortList.push(data)
      this.groupVisible = false
      this.eChartList = newList
    },
    // 保存并展示分组
    saveChartGroup () {
      if (this.eChartList.length === this.shortChartList.length) {
        // 未分组
        return
      }
      if (this.eChartList.length > 0) {
        // 还存在未分组数据
      }
      this.$store.dispatch('paramQuery/setIsShowGroup', false)
      this.chartGroupList = this.shortList
      this.chartVisible = false
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.paramQuery.satellite,
      searchCondition: state => state.paramQuery.searchCondition,
      displayType: state => state.paramQuery.displayType
    }),
    ...mapGetters(['showGroup']),
    checkStyle () {
      return {
        '--check-height': this.defaultPageHeight + 'px'
      }
    }
  },
  watch: {
    showGroup (newData) {
      if (newData) this.shortList = []
    },
    defaultPageHeight () {
      this.chart.obj?.resize()
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.chart-box {
  position: relative;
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
    height: calc(100vh - (180px + var(--check-height)));
    overflow-y: scroll;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    //text-align: justify;
    .charts-item {
      width: 49%;
    }
  }
}
</style>
