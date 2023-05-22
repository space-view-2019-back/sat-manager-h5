<template>
  <div class="main-container">
    <div class="description">
      <p>查询条件：</p>
    </div>

    <div class="search-container">
      <el-form size="small" :inline="true" style="width: 98%">
        <el-form-item label="查询参数:">
          <el-popover
            trigger="click"
            title=" "
            placement="bottom-start"
            :visible-arrow="false"
            popper-class="monitor-search-bar__popover-content"
            @after-enter="onParamSelectPopoverAfterEnter"
            @hide="onPopoverHide"
          >
            <div class="box">
              <ParamSelect :satellite="satellite" ref="paramSelect" v-bind="$attrs" />
            </div>
            <el-button slot="reference" size="small">参数选择</el-button>
          </el-popover>
        </el-form-item>

        <!-- 入库时间/星上时间标志 -->
        <el-form-item
          label="星上时间:"
          :style="[{ 'margin-right': '0px' }, { 'margin-top': '1px' }]"
        >
          <!-- <el-select
            v-model="search.timeType"
            placeholder="时间类型"
            style="width: 110px"
            size="small"
          >
            <el-option :key="1" label="星上时间" :value="1" />
            <el-option :key="2" label="入库时间" :value="2" />
          </el-select> -->
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="">
          <el-date-picker
            style="width: 340px"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            class="param-query__time-condition"
            value-format="yyyy-MM-dd HH:mm:ss"
            v-model="search.timeRange"
            :picker-options="timePickerOptions"
            size="small"
          />
        </el-form-item>

        <!-- 统计周期 -->
        <el-form-item label="统计周期:">
          <el-input
            v-model="search.orbitCycle"
            style="width: 50px; margin-right: 3px"
          ></el-input>
          <el-select v-model="search.cycleType" style="width: 105px" size="small">
            <el-option
              :label="item.label"
              :value="Number(item.value)"
              v-for="item in cycleTypes"
              :key="item.id"
            />
          </el-select>
        </el-form-item>

        <!-- 遥测类型 -->
        <!-- <el-form-item label="遥测类型:">
          <el-select v-model="search.delayFlag" style="width: 105px" size="small">
            <el-option :key="1" label="全部遥测" value="" />
            <el-option :key="2" label="实时遥测" :value="true" />
            <el-option :key="3" label="延时遥测" :value="false" />
          </el-select>
        </el-form-item> -->

        <el-form-item label="" style="float: right">
          <el-button
            type="primary"
            icon="el-icon-s-grid"
            :loading="loading.table"
            size="small"
            @click="paramTableQuery"
          >
            统计查询
          </el-button>
          <el-button
            type="primary"
            icon="el-icon-s-data"
            size="small"
            :loading="loading.chart"
            @click="showReportOverview"
          >
            报表总览
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import monitor from 'api/sat-basic/monitor'
import WatchRule from 'api/sat-basic/WatchRuleModel'
import ParamSelect from './ParamSelect'
import moment from 'moment'
import dateUtil from 'utils/dateUtil'
import globalFunction from 'utils/globalFunction'

export default {
  components: {
    ParamSelect,
  },
  data() {
    return {
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近3时', 'hour', 3),
          this.$fun.generateShortcut('近6时', 'hour', 6),
          this.$fun.generateShortcut('近12时', 'hour', 12),
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'month', 1),
          this.$fun.generateShortcut('近3月', 'month', 3),
          this.$fun.generateShortcut('近6月', 'month', 6),
          this.$fun.generateShortcut('近12月', 'month', 12),
        ],
      },
      // 周期选择参数
      cycleTypes: [
        {
          label: '月',
          value: '2',
          id: '2',
        },
      ],
      search: {
        timeType: 1,
        timeRange: [],
        cycleType: 3,
        delayFlag: '',
        paramList: [],
        orbitCycle: 1,
      },
      loading: {
        table: false,
        chart: false,
        export: false,
      },
    }
  },
  mounted() {
    this.$EventBus.$on('switchLoading', (type, status) => {
      this.switchLoading(type, status)
    })

    this.$EventBus.$on('showTableInfo', (data) => {
      const query = JSON.parse(data.reportCondition)
      this.search.timeRange = [query.startTime, query.endTime]
      this.search.cycleType = query.cycleType
      this.search.timeType = query.timeType
      this.search.paramList = query.paramList
      this.search.delayFlag = query.delayFlag == null ? '' : query.delayFlag
      this.search.orbitCycle = query.orbitCycle
    })

    this.getCycleTotalSelect()
    this.getRuleTypeList()
  },
  beforeDestroy() {
    this.$EventBus.$off('switchLoading')
  },
  methods: {
    /**
     * 获取规则列表
     */
    async getRuleTypeList() {
      let promise = await WatchRule.getRuleTypeList()
      if (promise.data.status) {
        let info = promise.data.info
        store.commit('flowManagement/SET_RULE_TYPE_LIST', info)
        let codeParamSizeMaps = {}
        Object.values(info).forEach((e) => {
          e.forEach((item) => {
            codeParamSizeMaps[item.code] = item.components?.length || 0
          })
        })
        store.commit('flowManagement/SET_CODE_PARAMSIZE_MAPS', codeParamSizeMaps)
      }
    },
    /* 获取请求参数 */
    onPopoverHide() {
      const isSetTableParams = this.$refs.paramSelect.isSetTableParams
      if (isSetTableParams) return
      const data = this.$refs.paramSelect.getSelectedParams()
      const res = data.map((item) => {
        const data = {
          totalType: item.totalType,
          paramId: item.id,
          validInfo: `${item.min},${item.max}`,
          joinParamList: item.paramList
            .map((node) => {
              const {
                paramId,
                totalType,
                validInfo,
                validInfoMax,
                validInfoMin,
                procId,
              } = node

              let valid = ''
              if (validInfoMin || validInfoMax) {
                valid = `${validInfoMin},${validInfoMax}`
              }

              return {
                totalType: procId == 77 ? totalType : 1,
                validInfo: procId == 77 ? validInfo : valid,
                paramId,
              }
            })
        }
        // item.totalType != 1 ? (data.validInfo = '') : ''
        return data
      })

      this.queryReportDetail(res)
    },
    /* 获取报表详情 */
    async queryReportDetail(query) {
      if (JSON.stringify(query) == JSON.stringify(this.search.paramList)) {
        return
      }
      this.search.paramList = query
    },
    /* 获取周期统计下拉框 */
    getCycleTotalSelect: globalFunction.debounce(async function (change) {
      if (!this.satellite || !this.satellite.id) {
        setTimeout(() => {
          this.getCycleTotalSelect()
        }, 10)
        return
      }
      const date = moment().format('YYYY-MM-DD HH:mm:ss')
      let query = {
        satelliteId: this.satellite.id,
        startTime: dateUtil.formatByDefault(dateUtil.minusDay(Date.now(), 7)),
        endTime: date,
      }
      if (change || this.search.timeRange.length > 1) {
        const [start, end] = this.search.timeRange
        query.startTime = start
        query.endTime = end
        this.search.cycleType = 3
      }

      const res = await monitor.getCycleTotalSelect(query)
      if (res.data.status) {
        this.cycleTypes = res.data.info
      }
    }, 300),
    /* 展示报表总览 */
    showReportOverview() {
      this.$emit('showReportOverview')
    },
    onParamSelectPopoverAfterEnter() {
      this.$refs.paramSelect.onParamSelectVisible()
    },
    /**
     * 参数Table查询
     */
    async paramTableQuery() {
      if (!this.checkSearchCondition()) {
        return
      }
      const query = {
        satelliteId: this.satellite.id,
        cycleType: this.search.cycleType,
        startTime: this.search.timeRange[0],
        endTime: this.search.timeRange[1],
        delayFlag: this.search.delayFlag,
        paramList: this.search.paramList.map((i) => ({
          ...i,
          validInfo: i.validInfo == ',' ? '' : i.validInfo,
        })),
        timeType: this.search.timeType,
        orbitCycle: this.search.orbitCycle,
      }
      this.$EventBus.$emit('monitorQueryList', query)
    },
    /**
     * 参数Echarts查询
     */
    paramChartQuery() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      store.commit('paramQuery/SET_SEARCH_CONDITION', this.search)
      store.commit('paramQuery/SET_DISPLAY_TYPE', 'chart')
      store.dispatch('paramQuery/setIsShowGroup', true)
      this.$EventBus.$emit('onParamChartQuery')
    },
    /**
     * 遥测参数历史数据导出
     */
    paramChartExport() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      store.commit('paramQuery/SET_SEARCH_CONDITION', this.search)
      this.$EventBus.$emit('openParamDataExportDialog')
    },
    /**
     * 检验查询条件
     */
    checkSearchCondition() {
      let selectedParams = this.$refs.paramSelect.getSelectedParams()
      if (!selectedParams.length) {
        this.$toastUtil.showMessage('未选择待查询参数!', 'error')
        return false
      }
      if (this.search.timeRange.length !== 2) {
        this.$toastUtil.showMessage('未选择待查询时间范围!', 'error')
        return false
      }

      return true
    },
    switchLoading(type, status) {
      if (!['table', 'chart', 'export'].includes(type)) {
        return
      }
      this.loading[type] = status
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.paramQuery.satellite,
    }),
  },
  watch: {
    search: {
      handler(val) {
        this.$EventBus.$emit('searchDataChange', this.search)
      },
      deep: true,
    },
    satellite() {
      if (this.satellite?.id) {
        this.getCycleTotalSelect()
      }
    },
    'search.timeRange': {
      handler(val) {
        this.getCycleTotalSelect(true)
      },
      deep: true,
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss">
.monitor-search-bar__popover-content {
  // height: 650px;
  max-width: 70vw;
  overflow-x: auto;
  .box {
    overflow-x: scroll;
    &::-webkit-scrollbar {
      width: 10px;
      height: 10px;
    }

    /* 显示滚动条 */
    &::-webkit-scrollbar {
      width: 10px;
    }

    /* 滚动条轨道 */
    &::-webkit-scrollbar-track {
      background-color: #f1f1f1;
    }

    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      background-color: #c1c1c1;
    }

    /* 鼠标悬停在滚动条上时的样式 */
    &::-webkit-scrollbar-thumb:hover {
      background-color: #a8a8a8;
    }

    /* 滚动条上的三角形 */
    &::-webkit-scrollbar-thumb::before {
      content: '';
      display: block;
      width: 0;
      height: 0;
      border-style: solid;
      border-width: 5px;
      border-color: #555 transparent transparent transparent;
      transform: rotate(45deg);
      margin: 2px auto;
    }
  }
}
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
.main-container {
  display: flex;
  flex-shrink: 0;
  flex-wrap: nowrap;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #fff;

  > .description {
    position: relative;
    width: 5vw;
    min-width: 3.75rem;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    background-color: #f8f8f8;
    height: 72px;

    p {
      position: absolute;
      color: #181818;
      left: 0;
      width: 100%;
      font-size: 13px;
      font-weight: 700;
      text-align: center;
      background-color: #f8f8f8;
    }
  }

  & > .search-container {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    width: calc(100% - 85px);

    & > form {
      .el-form-item {
        margin-bottom: 0 !important;
        margin-left: 10px;

        .el-checkbox {
          margin-right: 18px !important;
        }
      }
    }

    & > div {
      display: flex;

      .el-button {
        padding: 10px 18px !important;
      }
    }
  }
}
</style>
