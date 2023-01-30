<template>
  <div class="main-container">
    <div class="description">
      <p>查询条件：</p>
    </div>

    <div class="search-container">
      <el-form size="small" :inline="true">
        <!-- 型号卫星 -->
        <el-form-item
          :label="`${componentMaps[selected.name].abbrName}选择`"
          v-if="componentMaps[selected.name]?.isShowSatellite"
        >
          <el-popover
            placement="bottom-start"
            :visible-arrow="false"
            trigger="click"
            @hide="hidePopover"
          >
            <CommonThreeTree
              v-if="componentMaps[selected.name].isMultipleQueryTree"
              :tabName="selected.name"
              :lazyLoadingApi="componentMaps[selected.name].lazyLoadingApi"
              :isInOrbit="selected.isInOrbit"
              :isSatelliteId="componentMaps[selected.name].isSatelliteId"
              title="参数"
              ref="commonThreeTreeRef"
            />
            <div class="OrderTree" v-else-if="isOrderRelationSearch">
              <!-- 指令树 -->
              <OrderTree
                title="参数"
                :checkBoxText="`${componentMaps[selected.name].abbrName}选择`"
                :name="componentMaps[selected.name].abbrName"
                :isLazyLoading="componentMaps[selected.name].isLazyLoading"
                :lazyLoadingApi="componentMaps[selected.name].lazyLoadingApi"
                :tabName="selected.name"
                ref="OrderTree"
              />

              <!-- 遥测树 -->
              <OrderTree
                title="参数"
                :name="componentMaps[selected.name].abbrName"
                checkBoxText="遥测参数"
                :isLazyLoading="componentMaps[selected.name].isLazyLoading"
                :lazyLoadingApi="componentMaps[selected.name].telemeterApi"
                :tabName="selected.name"
                ref="TelemeterTree"
              />
            </div>
            <DoubleTreeMainKey
              v-else-if="selected.name === '参数关联查询'"
              :isLazyLoading="componentMaps[selected.name].isLazyLoading"
              :lazyLoadingApi="componentMaps[selected.name].lazyLoadingApi"
              :title="componentMaps[selected.name].abbrName"
              :tree="commonTree"
              ref="DoubleTreeMainKeyRef"
            />
            <CommonDoubleTree
              v-else
              :isLazyLoading="componentMaps[selected.name].isLazyLoading"
              :lazyLoadingApi="componentMaps[selected.name].lazyLoadingApi"
              :title="componentMaps[selected.name].abbrName"
              :tree="commonTree"
              ref="commonDoubleTreeRef"
            />
            <el-button
              :type="!!selectedKeys.length ? 'primary' : ''"
              :plain="!!selectedKeys.length"
              slot="reference"
              size="small"
            >
              {{ `${componentMaps[selected.name].abbrName}选择` }}
            </el-button>
          </el-popover>
        </el-form-item>

        <!-- 入库时间/星上时间标志 -->
        <el-form-item
          label="入库时间:"
          :style="[{ 'margin-right': '0px' }, { 'margin-top': '1px' }]"
          v-if="componentMaps[selected.name]?.isShowTime"
        >
          <el-select
            v-model="search.timeType"
            placeholder="时间类型"
            style="width: 110px"
            v-if="componentMaps[selected.name]?.isShowTimeType"
          >
            <el-option :key="1" label="星上时间" :value="1" />
            <el-option :key="2" label="入库时间" :value="2" />
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="" v-if="componentMaps[selected.name]?.isShowTime">
          <el-date-picker
            style="width: 340px; margin-top: 2px"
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
            componentMaps[selected.name]?.isShowAssociatedSeconds || isOrderRelationSearch
          "
        >
          <el-input-number
            style="width: 100px"
            v-model="search.joinTime"
            controls-position="right"
            :min="1"
            :max="6000"
          ></el-input-number>
        </el-form-item>

        <!-- 实时/延时 -->
        <el-form-item
          label="实时/延时:"
          v-if="componentMaps[selected.name]?.isShowTelemetryType"
        >
          <el-select v-model="search.frameType" style="width: 105px">
            <el-option :key="1" label="全部" :value="null" />
            <el-option :key="2" label="实时遥测" :value="48" />
            <el-option :key="3" label="延时遥测" :value="49" />
          </el-select>
        </el-form-item>

        <!-- 正常/异常 -->
        <el-form-item label="正常/异常:" v-if="componentMaps[selected.name]?.isShowError">
          <el-select v-model="search.error" style="width: 105px">
            <el-option :key="1" label="全部" value="" />
            <el-option :key="2" label="正常" :value="false" />
            <el-option :key="3" label="异常" :value="true" />
          </el-select>
        </el-form-item>

        <!-- 关联指令信息 -->
        <el-form-item v-if="componentMaps[selected.name]?.isShowAssociatedInstruction">
          <el-checkbox v-model="search.associatedIns">关联指令信息</el-checkbox>
        </el-form-item>

        <!-- 查询选项 -->
        <el-form-item
          label="查询选项:"
          v-if="componentMaps[selected.name]?.isShowQueryOptions"
        >
          <el-checkbox v-model="search.telemetryBag">遥测包数据</el-checkbox>
        </el-form-item>

        <!-- 查询选项 -->
        <el-form-item v-if="componentMaps[selected.name]?.isAccurate">
          <el-checkbox v-model="search.accurate">星时精确到毫秒值</el-checkbox>
        </el-form-item>
      </el-form>

      <!-- 右侧功能按钮 -->
      <div class="search-container-btns">
        <el-button
          v-if="componentMaps[selected.name]?.isShowQuery"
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
          v-if="componentMaps[selected.name]?.isShowChartQuery"
        >
          曲线查询
        </el-button>
        <el-button
          size="small"
          type="primary"
          icon="el-icon-share"
          :loading="loading.export"
          @click="paramChartExport"
          v-if="componentMaps[selected.name]?.isShowExport"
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
import CommonDoubleTree from 'components/CommonDoubleTree'
import BaiscModel from 'api/sat-ait/BaiscModel'
import { nameComponentMaps, InOrbitComponentMaps } from '../config/nameComponentMaps'
import PackageModel from 'api/sat-ait/PackageModel'
import { uniqBy } from 'lodash'
import { searchData } from '../mockData/index'
import OrderTree from './OrderTree'
import CommonThreeTree from './CommonThreeTree.vue'
import DoubleTreeMainKey from './DoubleTreeMainKey'

export default {
  components: {
    CommonThreeTree,
    CommonDoubleTree,
    OrderTree,
    DoubleTreeMainKey,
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
        timeType: 1, //星上时间
        joinTime: 30, // 关联秒值
        selectedKeys: [],
        pkgOptions: [],
        satelliteOptions: [],
        frameType: 48, // 1-全部 2-实时 3-延时
        error: '', // true-正常/false-异常
        mainGuidList: [],
        subGuidList: [],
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
        const api = this.componentMaps[this.selected.name].getListApi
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
      if (this.componentMaps[this.selected.name].name === '指令关联查询') {
        this.orderTree.orderTree = this.$refs.OrderTree.getAllLeafCheckedKeys()
        this.orderTree.telemeterTree = this.$refs.TelemeterTree.getAllLeafCheckedKeys()
        return
      }

      if (this.selected.name === '参数查询') {
        this.search.checkTreeNode = this.$refs.commonThreeTreeRef.checkTreeNode
        if (this.selected.isInOrbit) {
          this.search.satelliteId = this.$refs.commonThreeTreeRef.getOldSatelliteId()
          // this.selectedKeys = this.$refs.commonDoubleTreeRef.getAllLeafCheckedKeys()
          // this.selectedKeys = [{ id: '1401213451648368640', label: 'BD001_有效通道数n' }, { id: '1401213513325608960', label: 'BD002_内部电压标志' }]
        } else {
          this.search.satelliteId = this.$refs.commonThreeTreeRef.getOldSatelliteId()
          this.selectedKeys = this.$refs.commonThreeTreeRef.getAllLeafCheckedKeys()
          this.$EventBus.$emit(
            'onQueryTree',
            this.$refs.commonThreeTreeRef.getTreeQuery()
          )
        }
      } else if (this.selected.name === '参数关联查询') {
        let [mainGuidList, subGuidList] =
          this.$refs.DoubleTreeMainKeyRef.getMainGuidListAndSubGuidList()
        this.search.mainGuidList = mainGuidList
        this.search.subGuidList = subGuidList
        this.selectedKeys = [...mainGuidList, ...subGuidList]
      } else {
        /* 其他查询 */
        this.selectedKeys = this.$refs.commonDoubleTreeRef.getAllLeafCheckedKeys()
      }
    },

    /**
     * 条件校检
     */
    checkSearchCondition() {
      let paramsCanBeNull = this.componentMaps[this.selected.name].paramsCanBeNull
      if (!paramsCanBeNull && !this.selectedKeys.length && !this.isOrderRelationSearch) {
        this.$toastUtil.showMessage('未选择待查询参数!', 'error')
        return false
      }

      // 收集卫星唯一ID
      if (this.componentMaps[this.selected.name]?.isSatelliteId) {
        if (!this.search.satelliteId) {
          this.$toastUtil.showMessage('未选择待查询参数!', 'error')
          return false
        }
      }

      // 参数关联查询校检mainGuidList和subGuidList必须都为非空
      if (
        this.selected.name === '参数关联查询' &&
        (!this.search.mainGuidList.length || !this.search.subGuidList.length)
      ) {
        this.$toastUtil.showMessage('未设置主参数!', 'error')
        return false
      }

      // 指令关联查询判断条件
      if (this.isOrderRelationSearch && !this.orderTree.orderTree.length) {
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
        this.componentMaps[this.selected.name]?.isShowTime &&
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
      this.search.tabName = this.selected.name
      this.search.isInOrbit = this.selected.isInOrbit
      this.search.selectedKeys = [...this.selectedKeys]
      this.search.orderTree = JSON.parse(JSON.stringify(this.orderTree))

      store.commit('dataQuery/SET_SEARCH_CONDITION', searchData)
      store.commit('dataQuery/SET_DISPLAY_TYPE', 'chart')
      store.dispatch('dataQuery/setIsShowGroup', true)
      this.$EventBus.$emit('onParamChartQuery', this.search)
    },
    /**
     * 遥测参数历史数据导出
     */
    paramChartExport() {
      if (!this.checkSearchCondition()) {
        return
      }
      this.search.tabName = this.selected.name
      this.search.isInOrbit = this.selected.isInOrbit
      this.search.selectedKeys = [...this.selectedKeys]
      this.search.orderTree = JSON.parse(JSON.stringify(this.orderTree))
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
      return this.componentMaps[this.selected.name]?.name === '指令关联查询'
    },
    componentMaps() {
      if (this.selected.isInOrbit) {
        return InOrbitComponentMaps
      }
      return nameComponentMaps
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
