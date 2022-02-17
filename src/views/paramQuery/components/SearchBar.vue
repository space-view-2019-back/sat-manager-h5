<template>
  <div class="param-query-search-bar__main-container">
    <div>
      <p>查询条件：</p>
    </div>
    <div class="param-query-search-bar__search-container">
      <el-form size="small" :inline="true">
        <el-form-item label="查询参数:">
          <el-popover placement="bottom-start" title="查询参数选择" trigger="click"
                      :visible-arrow="false"
                      class="param-query-search-bar__popover"
                      popper-class="param-query-search-bar__popover-content"
                      @after-enter="onParamSelectPopoverAfterEnter">
            <ParamSelect :satellite="satellite" ref="paramSelect"/>
            <el-button slot="reference">参数选择</el-button>
          </el-popover>
        </el-form-item>
        <!-- 入库时间/星上时间标志 -->
        <el-form-item label="查询时间:" :style="[{'margin-right': '0px'},{'margin-top': '1px'}]">
          <el-select v-model="search.timeType" placeholder="时间类型" style="width: 110px">
            <el-option :key="1" label="星上时间" :value="1"/>
            <el-option :key="2" label="入库时间" :value="2"/>
          </el-select>
        </el-form-item>
        <!-- 时间选择器 -->
        <el-form-item label="">
          <el-date-picker style="width: 340px" v-model="search.timeRange" type="datetimerange"
                          :picker-options="timePickerOptions"
                          range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                          class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss"/>
        </el-form-item>
        <!-- 遥测类型 -->
        <el-form-item label="遥测类型:">
          <el-select v-model="search.dataType" placeh.param-query__constellation-containerolder="遥测类型"
                     style="width: 110px">
            <el-option :key="1" label="全部遥测" :value="1"/>
            <el-option :key="2" label="实时遥测" :value="2"/>
            <el-option :key="3" label="延时遥测" :value="3"/>
          </el-select>
        </el-form-item>
        <!-- 查询选项 -->
        <el-form-item label="查询选项:">
          <el-checkbox v-model="search.isShowRawValue">源码值</el-checkbox>
          <el-checkbox v-model="search.isShowInstructionInfo">关联指令信息</el-checkbox>
        </el-form-item>
        <el-form-item label="">
          <el-button
            size="small"
            type="primary"
            :loading="loading.table"
            @click="paramTableQuery">
            参数查询
          </el-button>
          <el-button
            size="small"
            type="primary"
            :loading="loading.chart"
            @click="paramChartQuery">
            曲线查询
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import ParamSelect from './ParamSelect'
import store from 'store/store'

export default {
  components: {
    ParamSelect
  },
  data () {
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
          this.$fun.generateShortcut('近1月', 'month', 1)
        ]
      },
      search: {
        timeType: 1,
        timeRange: [],
        dataType: 1, // 1-全部 2-实时 3-延时
        isShowRawValue: false,
        isShowInstructionInfo: false
      },
      loading: {
        table: false,
        chart: false
      }
    }
  },
  mounted () {
    this.$EventBus.$on('switchLoading', (type, status) => {
      this.switchLoading(type, status)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('switchLoading')
  },
  methods: {
    onParamSelectPopoverAfterEnter () {
      this.$refs.paramSelect.onParamSelectVisible()
    },
    /**
     * 参数Table查询
     */
    paramTableQuery () {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      if (this.search.isShowInstructionInfo) {
        this.search.selectedParams.push({
          id: -1,
          paraName: '指令上注信息'
        })
      }
      store.commit('paramQuery/SET_SEARCH_CONDITION', this.search)
      store.commit('paramQuery/SET_DISPLAY_TYPE', 1)
      this.$EventBus.$emit('onParamTableQuery')
    },
    /**
     * 参数Echarts查询
     */
    paramChartQuery () {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.selectedParams = this.$refs.paramSelect.getSelectedParams()
      store.commit('paramQuery/SET_SEARCH_CONDITION', this.search)
      store.commit('paramQuery/SET_DISPLAY_TYPE', 2)
      store.dispatch('paramQuery/setIsShowGroup', true)
      this.$EventBus.$emit('onParamChartQuery')
    },
    /**
     * 检验查询条件
     */
    checkSearchCondition () {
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
    switchLoading (type, status) {
      if (!['table', 'chart'].includes(type)) {
        return
      }
      this.loading[type] = status
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.paramQuery.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.param-query-search-bar {
  &__main-container {
    display: flex;
    flex-shrink: 0;
    flex-wrap: nowrap;
    align-items: center;
    //box-shadow: 0 0 1px 0 rgba(0, 0, 0, .1);
    border: 1px solid #ebeef5;
    background-color: #FFF;

    & > div:nth-of-type(1) {
      background-color: #f8f8f8;
      height: 100%;
      width: 85px;
      display: flex;
      align-items: center;

      p {
        color: #515a6e;
        margin-left: 10%;
        font-size: 13px;
        font-weight: 600;
      }
    }

    & > .param-query-search-bar__search-container {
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
            margin-right: 10px !important;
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

  &__popover-content {
    height: 650px;
    width: 900px;
    overflow: hidden;

    .el-tabs__item {
      font-size: 12px !important;
    }

    /* 隐藏Table全选框 */
    .el-table__header-wrapper {
      .el-checkbox {
        display: none;
      }
    }
  }
}
</style>
