<template>
  <div>
    <vxe-grid
      ref="xGrid"
      v-bind="tableOptions"
      :merge-cells="mergeCells"
      :height="getTableHeight"
      :loading="tableLoading"
      @scroll="onScroll"
    >
      <!-- 参数名称 -->
      <template #parameterName="{ row, column }">
        <!-- 表体 -->
        <div class="param-keys" :class="[row.TOTAL_TYPE[0], typeConfig[row.totalType]]">
          <!-- 主键 -->
          <div class="major-key">
            <div>
              <el-tag size="mini" style="border-radius: 20px">
                <div v-if="row.totalType === 1"></div>
                {{ typeConfig[row.totalType] }} {{ getValidInfo(row.validInfo) }}
              </el-tag>
            </div>
            <div>
              {{ getParamName(row.paramId) }}
              <img
                @click="showChart(row)"
                src="~@/assets/images/icon/chart.png"
                alt=""
                style="width: 14px; cursor: pointer"
              />
            </div>
          </div>
          <!-- 副关联参数 row.joinParamList -->

          <div class="relevance" v-if="row.joinParamList && row.joinParamList.length">
            <span v-for="item in row.joinParamList" :key="item.paramDesc">
              [ {{ getParamName(item.paramId) }} ]
              <br />
            </span>
          </div>
        </div>
      </template>

      <!-- 统计类型 -->
      <template #statisticalType="{ row }">
        <div>
          {{ menu[row.TOTAL_TYPE] }}
        </div>
      </template>

      <template #text="{ row, column }">
        <div class="value_list" :class="[row.TOTAL_TYPE[0]]">
          <div v-for="(item, index) in row[column.field]" :key="index">
            <span v-if="!row.footerName">{{ item }}</span>
          </div>
        </div>
      </template>

      <template #empty>
        <div class="empty">
          <img src="~@/assets/images/background/empty.png" style="width: 40%" />
          <div class="empty-text">暂无统计信息，请选择“统计参数”进行查询</div>
        </div>
      </template>
    </vxe-grid>

    <vxe-grid
      height="170"
      empty-text=" "
      :columns="tableOptions.columns"
      :row-config="{ height: '100' }"
      :data="footData"
      :border="true"
      align="center"
      :show-header="false"
      :merge-cells="mergeFooter()"
      class="foot-grid"
      v-if="tableOptions.data.length"
    >
      <template #parameterName="{ row, column }">
        <!-- 表尾 -->
        <div class="custom-footer">
          {{ menu[row.footerName] }}
        </div>
      </template>

      <template #text="{ row, column }">
        <div>
          <EditText
            :type="row.footerName === 'EXCEPTION_PARAM' ? 'number' : 'string'"
            :footerData="row"
            :text="row[column.field]"
            :reportInfo="reportInfo"
            @change="changeErrorText(row, column, $event)"
          />
        </div>
      </template>
    </vxe-grid>

    <!-- 图表数据 -->
    <el-dialog width="50%" class="chart-d" :visible.sync="chartVisible" title="">
      <template #title="{ close }">
        <div class="chart-header">
          <h4>
            {{ getParamName(search.paramId) }}
            <div class="loading" v-if="chartLoading">
              <i class="el-icon-loading"></i>
              加载中
            </div>
          </h4>
        </div>
      </template>
      <Charts
        :paramIdMapping="paramIdMapping"
        :satellite="satellite"
        :search="search"
        :charData="chartData"
        :title="getParamName(search.paramId)"
        :chartVisible="chartVisible"
        :getParamName="getParamName"
        @closeChartLoaded="chartLoading = false"
      />
    </el-dialog>
  </div>
</template>

<script>
import heightMinix from 'utils/heightMinix'
import monitor from 'api/sat-basic/monitor'
import globalFunction from 'utils/globalFunction'
import EditText from './EditText'
import Charts from './Charts.vue'
import { typeConfig, menu } from './config'
import ParamQueryChart from 'views/paramQuery/components/ParamQueryChart.vue'
import store from 'store/store'
import { mapState } from 'vuex'

export default {
  mixins: [heightMinix],
  props: ['pageHeight', 'satellite'],
  components: {
    EditText,
    Charts,
    ParamQueryChart,
  },
  data() {
    return {
      menu,
      typeConfig,
      chartVisible: false,
      chartLoading: false,
      chartData: {},
      verdictInfeedPadding: 0,
      onePadding: 0,
      paramIdMapping: {},
      reportInfo: {},
      tableOptions: {
        border: true,
        resizable: true,
        showOverflow: true,
        height: 600 - 270,
        align: 'left',
        columns: [],
        data: [],
        'row-config': {
          height: '40',
        },
      },
      typeName: {
        min: '最小值',
        max: '最大值',
        average: '平均值',
      },
      footData: [],
      search: {},
    }
  },

  methods: {
    getValidInfo(validInfo) {
      return validInfo?.split(',')?.join('-')
    },
    /* 获取参数名称 */
    getParamName(id) {
      try {
        if (!id) return
        const [name, index] = this.paramIdMapping[id]?.split('@')
        const value = this.packageNameBParamsMaps[name][index - 1]
        return value.paraCode + '_' + value.paraName
      } catch (error) {}
    },
    /* 该更异常结论文本 */
    changeErrorText: globalFunction.debounce(async function (row, column, value) {
      if (value.trim() === row[column.field].trim()) {
        return
      }
      const total = this.tableDataRes.length
      for (let i = total - 3; i < total; i++) {
        // 当前索引
        const current = this.tableDataRes[i]
        // 判断是否对应
        if (current[0].valueList[0] === row.footerName) {
          // 循环内部数组
          current.forEach((item, index) => {
            const keys = Object.keys(item)
            if (keys.includes(column.field)) {
              item.valueList[0] = value
            }
          })
        }
      }
      this.init(this.tableDataRes)

      // 保存表格
      this.reportInfo.id && this.saveTable()
    }, 200),

    /* 保存表格 */
    async saveTable() {
      await monitor.updateReport({
        id: this.reportInfo.id,
        totalDetailList: this.tableDataRes,
      })
    },

    /**
     * 显示图表
     */
    showChart(row) {
      this.search.paramId = row.paramId
      this.chartData = row
      this.chartLoading = true
      this.chartVisible = true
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
     * 设置边距
     */
    setVerdictInfeedPadding() {
      const width =
        document.querySelector('.vxe-table--body-wrapper table tbody>tr>td')
          ?.clientWidth || 0

      const padding =
        width -
          document.querySelector('.vxe-table--body-wrapper table tbody>tr>td>div')
            ?.clientWidth || 0

      this.verdictInfeedPadding = (this.tableOptions.columns.length - 1) * padding + 'px'
      this.onePadding = padding + 'px'
      if (padding === 0) {
        setTimeout(() => {
          this.setVerdictInfeedPadding()
        }, 10)
      }
    },
    /* 合并表尾 */
    mergeFooter() {
      const infeed = this.tableOptions.columns.length

      // 异常参数
      const errorParameter = { row: 0, col: 0, rowspan: 0, colspan: 2 }
      // 异常判断
      const errorVerdict = { row: 1, col: 0, rowspan: 0, colspan: 2 }
      // 异常结论
      const errorAnalysis = [
        { row: 2, col: 0, rowspan: 0, colspan: 2 },
        { row: 2, col: 2, rowspan: 0, colspan: infeed - 2 },
      ]
      return [errorParameter, errorVerdict, ...errorAnalysis]
    },
    async getList(query) {
      store.commit('healthMonitor/SET_TABLE_LOADING', true)
      this.reportInfo = {}
      const res = await monitor.queryReportDetail(query)
      if (res.data.status) {
        this.setData(res.data.info)
        this.$EventBus.$emit('tableDataSaveData', res.data.info)
        this.setScroll()
      }
    },
    setScroll() {
      this.$nextTick(() => {
        const tableBodyS = document.querySelectorAll(
          '.vxe-table--body-wrapper.body--wrapper'
        )
        tableBodyS.forEach((body, index) => {
          if (index > 1) {
            return
          }

          function setScrollLeft(e) {
            const scrollLeft = e.target?.scrollLeft
            if (index === 0) {
              tableBodyS[1].scrollLeft = scrollLeft
            } else {
              tableBodyS[0].scrollLeft = scrollLeft
            }
          }

          body.addEventListener('scroll', (e) => {
            setScrollLeft(e)
          })
        })
      })
    },
    async getTableInfo(reportId) {
      store.commit('healthMonitor/SET_TABLE_LOADING', true)
      const res = await monitor.getReportDetail({ reportId })
      if (res.data.status) {
        this.setData(res.data.info)
      }
      this.setScroll()
    },
    setData(data) {
      this.tableDataRes = data
      this.init(data)
    },
    init(data) {
      this.tableOptions.columns = []
      this.tableOptions.data = []
      this.footData = []
      const titles = []
      this.obj = {}
      if (!data || !Array.isArray(data)) {
        store.commit('healthMonitor/SET_TABLE_LOADING', false)
        return
      }
      data.forEach((item, item_index) => {
        /* 设置表头 */
        if (!item_index) {
          item.forEach((header) => {
            const [title] = header.valueList
            titles.push(title)
            let column
            if (title === 'PARAM_INFO') {
              column = {
                title: menu[title],
                field: title,
                width: 200,
                fixed: 'left',
                slots: { default: 'parameterName' },
              }
            } else if (title === 'TOTAL_TYPE') {
              column = {
                title: menu[title],
                field: title,
                width: 200,
                fixed: 'left',
                slots: { default: 'statisticalType' },
              }
            } else {
              column = {
                title,
                field: title,
                minWidth: 100,
                align: 'center',
                slots: { default: 'text' },
              }
            }
            this.tableOptions.columns.push(column)
          })
        } else {
          /* 设置数据 */
          let index = 0
          item.forEach((data) => {
            /* 设置表尾 */
            if (data.isFoot) {
              // 处理合并少一行异常
              if (titles[index] === 'TOTAL_TYPE') {
                index++
              }
              const value = data.valueList[0]
              data[titles[index]] = value
              this.obj['isFoot'] = true
              if (!index) {
                this.obj['footerName'] = value
              } else {
                this.obj[titles[index]] = value
              }
            }

            /* 设置表体 */
            if (!data.isFoot) {
              if (data.paramInfo && !data.valueList) {
                this.obj = { ...data.paramInfo }
              } else if (!data.paramInfo && data.valueList && data.valueList.length > 0) {
                if (index === 0) {
                  index++
                  this.obj = { paramInfo: {} }
                }
                const value = data.valueList
                const keyName = titles[index]
                this.obj[keyName] = value
              }
            }

            /* 自增 */
            index++
          })
          if (this.obj.isFoot) {
            this.footData.push(JSON.parse(JSON.stringify(this.obj)))
          } else {
            this.tableOptions.data.push(JSON.parse(JSON.stringify(this.obj)))
          }
        }
      })

      this.setClassName()
      store.commit('healthMonitor/SET_TABLE_LOADING', false)
    },
    onScroll() {
      this.setClassName()
    },
    setClassName() {
      clearTimeout(this.setClassNameTimer)
      this.setClassNameTimer = setTimeout(() => {
        function setValueList(data, value) {
          data.forEach((node) => {
            node.parentNode.style.maxHeight = value
            node.parentNode.style.height = 'auto'
            node.parentNode.parentNode.style.height = value
          })
        }
        setValueList(document.querySelectorAll('.value_list.MAX'), '40px')
        setValueList(document.querySelectorAll('.value_list.MIN'), '40px')
        setValueList(document.querySelectorAll('.value_list.AVG'), '40px')

        setValueList(document.querySelectorAll('.LAST_COUNT'), '80px')
        setValueList(document.querySelectorAll('.STATUS_RATIO'), '80px')

        setValueList(document.querySelectorAll('.param-keys.MAX'), '120px')
      }, 50)
    },
  },
  computed: {
    ...mapState({
      tableLoading: (state) => state.healthMonitor.tableLoading,
    }),
    getTableHeight() {
      const height = document.querySelector('.search-bar-container')?.clientHeight || 60
      const total = this.tableOptions.data.length
      const basicHeight = this.innerHeight - (height + 105 + this.pageHeight)
      if (!total) {
        return basicHeight
      }
      const typeList = this.tableOptions.data
        .map((i) => i.totalType)
        .filter((i) => i && (i == 2 || i == 3)).length
      // if ((total + 1 + typeList * 2) * 48 < basicHeight - 200) {
      //   return (total + 1 + typeList * 2) * 48
      // }
      return this.innerHeight - (height + 250 + this.pageHeight)
    },

    mergeCells() {
      // 参数名称合并参数 row第几行 col第几列  rowspan 合并几行 colspan合并几列
      // const parameterCell = { row: 0, col: 0, rowspan: 3, colspan: 1 }

      const cellsArr = []
      // 记录开始的索引
      let startIndex = -1

      this.tableOptions.data.forEach((item, index) => {
        if (item.paramId && startIndex === -1) {
          startIndex = index
        } else if (item.paramId && startIndex !== -1) {
          const end = index - startIndex
          cellsArr.push({ row: startIndex, col: 0, rowspan: end, colspan: 1 })
          startIndex = index
        }

        if (index === this.tableOptions.data.length - 1) {
          cellsArr.push({ row: startIndex, col: 0, rowspan: index + 1, colspan: 1 })
          startIndex = -1
        }
      })

      return cellsArr
    },
  },
  mounted() {
    this.$EventBus.$on('monitorQueryList', (search) => {
      this.search = search
      this.getList(search)
    })
    this.$EventBus.$on('paramIdMapping', (paramIdMapping, packageNameBParamsMaps) => {
      this.paramIdMapping = paramIdMapping
      this.packageNameBParamsMaps = packageNameBParamsMaps
    })
    this.$EventBus.$on('showTableInfo', (data) => {
      this.reportInfo = data
      const reportCondition = JSON.parse(data.reportCondition)
      this.search = reportCondition
      this.getTableInfo(data.id)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('monitorQueryList')
    this.$EventBus.$off('paramIdMapping')
    this.$EventBus.$off('showTableInfo')
  },
  watch: {
    satellite() {
      if (this.satellite?.id) {
        this.tableOptions.data = []
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .vxe-table--main-wrapper {
  // position: relative;
}
::v-deep .vxe-grid {
  .vxe-table--body-wrapper {
    // position: static;
  }
}

::v-deep .custom-footer {
  text-align: center;
}

::v-deep .chart-header {
  h4 {
    display: flex;
    font-size: 18px;
    .loading {
      display: flex;
      align-items: center;
      color: #3390ff;
      font-size: 14px;
    }

    i {
      margin-left: 20px;
      margin-right: 10px;
      color: #3390ff;
      font-size: 16px;
    }
  }
}

::v-deep tr td {
  &:nth-child(1) {
    height: 100%;
    .vxe-cell {
      overflow-y: scroll !important;
      &::-webkit-scrollbar {
        width: 0;
        height: 0;
      }
      // height: 80%;
      // max-height: 80% !important;
      .param-keys {
        height: 100%;
        overflow-y: auto;
        div {
          width: 100%;
          white-space: initial !important;
        }
      }
    }
  }
  .vxe-cell {
    // max-height: 120px !important;
    .value_list {
      // max-height: 100%;
      overflow-y: auto;
    }
  }
}

:deep(.el-dialog__body) {
  padding-top: 0;
}

::v-deep .empty {
  font-style: normal;
  font-weight: 500;
  font-size: 16px;
  line-height: 24px;
  text-align: center;
  color: #909399;
  user-select: none;
  font-family: revert;
  .empty-text {
    margin-top: 20px;
  }
}

::v-deep(.foot-grid) {
  .vxe-body--column {
    padding: 0;
  }
}
</style>
