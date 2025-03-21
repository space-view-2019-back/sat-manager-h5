<template>
  <div class="main-container">
    <div class="description">
      <p>查询条件：</p>
    </div>

    <div class="search-container">
      <el-form size="small" :inline="true">
        <el-form-item label="查询参数:">
          <el-popover
            trigger="click"
            title="查询参数选择"
            placement="bottom-start"
            :visible-arrow="false"
            popper-class="param-query-search-bar__popover-content"
            @after-enter="onParamSelectPopoverAfterEnter"
          >
            <ParamSelect :satellite="satellite" ref="paramSelect" />
            <el-button slot="reference">参数选择</el-button>
          </el-popover>
        </el-form-item>

        <!-- 入库时间/星上时间标志 -->
        <el-form-item
          label="查询时间:"
          :style="[{ 'margin-right': '0px' }, { 'margin-top': '1px' }]"
        >
          <el-select
            v-model="search.timeType"
            placeholder="时间类型"
            style="width: 110px"
          >
            <el-option :key="1" label="星上时间" :value="1" />
            <el-option :key="2" label="入库时间" :value="2" />
          </el-select>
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
          />
        </el-form-item>

        <!-- 遥测类型 -->
        <el-form-item label="遥测类型:">
          <el-select
            v-model="search.paramTypes"
            collapse-tags
            multiple
            style="min-width: 100px"
          >
            <el-option :key="2" label="实时(随路+测控)" :value="1" />
            <el-option :key="3" label="延时(随路+测控)" :value="2" />
            <el-option :key="4" label="实时(CAN)" :value="3" />
            <el-option :key="5" label="数传(除CAN)" :value="7" />
            <el-option :key="6" label="北斗短报文(实时)" :value="8" />
          </el-select>
        </el-form-item>

        <!-- 查询选项 -->
        <el-form-item label="查询选项:">
          <el-checkbox v-model="search.isShowInstructionInfo">指令日志</el-checkbox>
          <el-checkbox v-model="search.accurateSatelliteTime">星时毫秒值</el-checkbox>
          <el-checkbox v-model="search.showErrorSatelliteTimeData">
            星时错误数据
          </el-checkbox>
        </el-form-item>

        <el-form-item label="">
          <el-button
            size="small"
            type="primary"
            icon="el-icon-s-grid"
            :loading="loading.table"
            @click="paramTableQuery"
          >
            参数查询
          </el-button>
          <el-button
            size="small"
            type="primary"
            icon="el-icon-s-data"
            :loading="loading.chart"
            @click="paramChartQuery"
          >
            曲线查询
          </el-button>
          <el-button
            size="small"
            type="primary"
            icon="el-icon-share"
            :loading="loading.export"
            @click="paramChartExport"
          >
            数据导出
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import ParamSelect from 'components/ParamSelect'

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
        ],
      },
      search: {
        timeType: 1,
        timeRange: [],
        paramTypes: [1, 2], // 1-实时 2-延时 3-CAN实时 3-CAN延时
        showErrorSatelliteTimeData: false, // 是否显示星时错误数据
        isShowInstructionInfo: false,
        accurateSatelliteTime: false, // 星时是否精确到毫秒值显示，仅在查询时间类型为星时时生效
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
  },
  beforeDestroy() {
    this.$EventBus.$off('switchLoading')
  },
  methods: {
    onParamSelectPopoverAfterEnter() {
      this.$refs.paramSelect.onParamSelectVisible()
    },
    /**
     * 参数Table查询
     */
    paramTableQuery() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      if (this.search.isShowInstructionInfo) {
        this.search.selectedParams.push({
          id: -1,
          paraName: '指令上注信息',
        })
      }
      store.commit('paramQuery/SET_SEARCH_CONDITION', this.search)
      store.commit('paramQuery/SET_DISPLAY_TYPE', 'table')
      this.$EventBus.$emit('onParamTableQuery')
    },
    /**
     * 参数Echarts查询
     */
    paramChartQuery() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      console.log(this.search, 'this.search')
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
      if (!this.search.paramTypes || this.search.paramTypes.length === 0) {
        this.$toastUtil.showMessage('未选择遥测类型！', 'error')
        return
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
}
</script>
<style rel="stylesheet/scss" lang="scss">
.param-query-search-bar__popover-content {
  height: 650px;
  width: 900px;
  overflow: hidden;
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
    width: 5vw;
    height: 100%;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    background-color: #f8f8f8;

    p {
      color: #515a6e;
      margin-left: 10%;
      font-size: 13px;
      font-weight: 600;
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
