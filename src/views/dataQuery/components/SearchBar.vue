<template>
  <div class="main-container">
    <div class="description">
      <p>查询条件：</p>
    </div>

    <div class="search-container">
      <el-form size="small" :inline="true">
        <!-- 型号卫星 -->
        <el-form-item
          :label="`${nameComponentMaps[selected.name].abbrName}选择`"
          v-if="nameComponentMaps[selected.name]?.isShowSatellite"
        >
          <el-popover
            placement="bottom-start"
            :visible-arrow="false"
            trigger="click"
            @hide="hidePopover"
          >
            <CommonThreeTree
              v-if="nameComponentMaps[selected.name].name === '参数查询'"
              :isLazyLoading="nameComponentMaps[selected.name].isLazyLoading"
              :lazyLoadingApi="nameComponentMaps[selected.name].lazyLoadingApi"
              :tree="paramTree"
              :tabName="selected.name"
              title="卫星"
              ref="commonThreeTreeRef"
            />
            <div class="OrderTree" v-else-if="isOrderRelationSearch">
              <!-- 指令树 -->
              <OrderTree
                title="参数"
                checkBoxText="指令选择"
                name="指令"
                :isLazyLoading="nameComponentMaps[selected.name].isLazyLoading"
                :lazyLoadingApi="nameComponentMaps[selected.name].lazyLoadingApi"
                :tabName="selected.name"
                ref="OrderTree"
              />

              <!-- 遥测树 -->
              <OrderTree
                title="参数"
                name="指令"
                checkBoxText="遥测参数"
                :isLazyLoading="nameComponentMaps[selected.name].isLazyLoading"
                :lazyLoadingApi="nameComponentMaps[selected.name].telemeterApi"
                :tabName="selected.name"
                ref="TelemeterTree"
              />
            </div>

            <CommonDoubleTree
              v-else
              :isLazyLoading="nameComponentMaps[selected.name].isLazyLoading"
              :lazyLoadingApi="nameComponentMaps[selected.name].lazyLoadingApi"
              :title="nameComponentMaps[selected.name].abbrName"
              :tree="commonTree"
              ref="commonDoubleTreeRef"
            />
            <el-button
              :type="!!selectedKeys.length ? 'primary' : ''"
              :plain="!!selectedKeys.length"
              slot="reference"
              size="small"
            >
              {{ `${nameComponentMaps[selected.name].abbrName}选择` }}
            </el-button>
          </el-popover>
        </el-form-item>

        <!-- 入库时间/星上时间标志 -->
        <el-form-item
          label="入库时间:"
          :style="[{ 'margin-right': '0px' }, { 'margin-top': '1px' }]"
          v-if="nameComponentMaps[selected.name]?.isShowTime"
        >
          <el-select
            v-model="search.timeType"
            placeholder="时间类型"
            style="width: 110px"
            v-if="nameComponentMaps[selected.name]?.isShowTimeType"
          >
            <el-option :key="1" label="星上时间" :value="1" />
            <el-option :key="2" label="入库时间" :value="2" />
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="" v-if="nameComponentMaps[selected.name]?.isShowTime">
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

        <!-- 关联秒值 -->
        <el-form-item
          label="关联秒值(s):"
          v-if="
            nameComponentMaps[selected.name]?.isShowAssociatedSeconds ||
            isOrderRelationSearch
          "
        >
          <el-input-number
            style="width: 100px"
            v-model="search.associatedSeconds"
            controls-position="right"
            :min="1"
            :max="9999"
          ></el-input-number>
        </el-form-item>

        <!-- 实时/延时 -->
        <el-form-item
          label="实时/延时:"
          v-if="nameComponentMaps[selected.name]?.isShowTelemetryType"
        >
          <el-select v-model="search.frameType" style="width: 105px">
            <el-option :key="1" label="全部" :value="null" />
            <el-option :key="2" label="实时遥测" :value="48" />
            <el-option :key="3" label="延时遥测" :value="49" />
          </el-select>
        </el-form-item>

        <!-- 关联指令信息 -->
        <el-form-item
          v-if="nameComponentMaps[selected.name]?.isShowAssociatedInstruction"
        >
          <el-checkbox v-model="search.associatedIns">关联指令信息</el-checkbox>
        </el-form-item>

        <!-- 查询选项 -->
        <el-form-item
          label="查询选项:"
          v-if="nameComponentMaps[selected.name]?.isShowQueryOptions"
        >
          <el-checkbox v-model="search.telemetryBag">遥测包数据</el-checkbox>
        </el-form-item>
      </el-form>

      <!-- 右侧功能按钮 -->
      <div class="search-container-btns">
        <el-button
          v-if="nameComponentMaps[selected.name]?.isShowQuery"
          size="small"
          type="primary"
          icon="el-icon-s-grid"
          :loading="loading.table"
          @click="paramTableQuery"
        >
          查询
        </el-button>
        <el-button
          size="small"
          type="primary"
          icon="el-icon-s-data"
          :loading="loading.chart"
          @click="paramChartQuery"
          v-if="nameComponentMaps[selected.name]?.isShowChartQuery"
        >
          曲线查询
        </el-button>
        <el-button
          size="small"
          type="primary"
          icon="el-icon-share"
          :loading="loading.export"
          @click="paramChartExport"
          v-if="nameComponentMaps[selected.name]?.isShowExport"
        >
          数据导出
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import CommonThreeTree from 'components/CommonThreeTree'
import CommonDoubleTree from 'components/CommonDoubleTree'
import BaiscModel from 'api/sat-ait/BaiscModel'
import { nameComponentMaps } from '../config/nameComponentMaps'
import PackageModel from 'api/sat-ait/PackageModel'
import { uniqBy } from 'lodash'
import { searchData } from '../mockData/index'
import OrderTree from './OrderTree'

export default {
  components: {
    CommonThreeTree,
    CommonDoubleTree,
    OrderTree,
  },
  props: {
    selected: {
      type: Object,
      default: () => {
        return {
          className: '数据查询',
          name: '参数关联',
          isInOrbit: true,
        }
      },
    },
  },
  watch: {
    selected: {
      handler: function () {
        /* 切换或初始化tab时 */
        this.initTab()
      },
      deep: true,
    },
  },
  data() {
    return {
      nameComponentMaps,
      selectedKeys: [],
      paramTree: [],
      commonTree: [],
      commonTreeCheckedLeafKeys: [],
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
        tabName: '', //选择的模块
        isInOrbit: true, // true-在轨 false-测试
        timeRange: [], // 入库时间
        associatedIns: false, // 关联指令信息
        telemetryBag: false, // 遥测包数据
        associatedSeconds: 30, // 关联秒值
        selectedKeys: [],
        pkgOptions: [],
        satelliteOptions: [],
        frameType: 48, // 1-全部 2-实时 3-延时
      },
      loading: {
        selectLoading: false,
        table: false,
        chart: false,
        export: false,
      },
      orderTree: {
        orderTree: [],
        telemeterTree: [],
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
    initTab() {
      this.selectedKeys = []
      this.commonTreeCheckedLeafKeys = []
      this.commonTree = []
      this.getStyleBatchSateliteList()
    },
    /**
     * 遥测包树
     */
    async getStyleBatchSateliteList() {
      try {
        const api = this.nameComponentMaps[this.selected.name].getListApi
        if (!api) return
        const res = await BaiscModel[api]()
        if (res?.data?.status) {
          this.commonTree = res.data.info
        }
      } catch (e) {
        console.error(e)
      }
    },
    /**
     * 隐藏选择框时，获取已选key
     */
    async hidePopover() {
      // 指令关联查询
      if (this.nameComponentMaps[this.selected.name].name === '指令关联查询') {
        this.orderTree.orderTree = this.$refs.OrderTree.getAllLeafCheckedKeys()
        this.orderTree.telemeterTree = this.$refs.TelemeterTree.getAllLeafCheckedKeys()
        return
      }

      if (this.selected.name === '参数查询') {
        this.selectedKeys = this.$refs.commonThreeTreeRef.getAllLeafCheckedKeys()
      } else {
        /* 其他查询 */
        this.selectedKeys = this.$refs.commonDoubleTreeRef.getAllLeafCheckedKeys()
      }
    },
    /**
     * 条件校检
     */
    checkSearchCondition() {
      let paramsCanBeNull = nameComponentMaps[this.selected.name].paramsCanBeNull
      if (!paramsCanBeNull && !this.selectedKeys.length && !this.isOrderRelationSearch) {
        this.$toastUtil.showMessage('未选择待查询参数!', 'error')
        return false
      }

      if (
        (this.isOrderRelationSearch && !this.orderTree.orderTree.length) ||
        !this.orderTree.telemeterTree.length
      ) {
        if (!this.orderTree.orderTree.length && !this.orderTree.telemeterTree.length) {
          this.$toastUtil.showMessage('未选择明确的指令参数!', 'error')
        } else {
          if (!this.orderTree.orderTree.length) {
            this.$toastUtil.showMessage('未选择明确的指令参数!', 'error')
          }
          if (!this.orderTree.telemeterTree.length) {
            this.$toastUtil.showMessage('未选择明确的遥测参数!', 'error')
          }
        }
        return false
      }

      if (
        nameComponentMaps[this.selected.name]?.isShowTime &&
        this.search.timeRange.length !== 2
      ) {
        this.$toastUtil.showMessage('未选择待查询时间范围!', 'error')
        return false
      }
      return true
    },
    /**
     * 参数Table查询
     */
    async paramTableQuery() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.tabName = this.selected.name
      this.search.isInOrbit = this.selected.isInOrbit
      this.search.selectedKeys = [...this.selectedKeys]
      this.search.orderTree = JSON.parse(JSON.stringify(this.orderTree))
      console.log(this.search)
      /* 列过滤所需的options */
      this.$EventBus.$emit('onParamTableQuery', this.search)
    },
    /**
     * 参数Echarts查询
     */
    paramChartQuery() {
      // if (!this.checkSearchCondition()) {
      //   return;
      // }
      // this.search.tabName = this.selected.name;
      // this.search.selectedParams = this.$refs.paramSelect.getSelectedParams();

      store.commit('dataQuery/SET_SEARCH_CONDITION', searchData)
      store.commit('dataQuery/SET_DISPLAY_TYPE', 'chart')
      store.dispatch('dataQuery/setIsShowGroup', true)
      this.$EventBus.$emit('onParamChartQuery')
    },
    /**
     * 遥测参数历史数据导出
     */
    paramChartExport() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.tabName = this.selected.name
      this.search.selectedKeys = this.$refs.commonSelectRef.getAllLeafCheckedKeys()
      this.$EventBus.$emit('openParamDataExportDialog', this.search)
    },
    switchLoading(type, status) {
      if (!['table', 'chart', 'export'].includes(type)) {
        return
      }
      this.loading[type] = status
    },
  },
  computed: {
    isOrderRelationSearch() {
      return this.nameComponentMaps[this.selected.name].name === '指令关联查询'
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss"></style>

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
    min-width: 78px;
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
    align-items: center;
    justify-content: space-between;
    width: calc(100% - 85px);

    & > form {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      flex-shrink: 0;
      flex: 1;
      .el-form-item {
        margin-bottom: 0 !important;
        margin-left: 10px;

        .el-checkbox {
          margin-right: 18px !important;
        }
      }
    }

    .search-container-btns {
      margin-right: 10px;
    }
  }
}
</style>

<style>
.OrderTree {
  display: flex;
}
</style>
