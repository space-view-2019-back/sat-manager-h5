<template>
  <div class="param-query__main-container">
    <el-collapse accordion value="searchForm" class="param-query__search-form-collapse"
                 @change="onSearchCollapseChange">
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true" class="param-query__search-form">
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="satelliteValue" clearable placeholder="请选择" @change="onSatelliteValueChange">
              <el-option v-for="item in satelliteOptions" :key="item.id"
                         :label="item.cnName" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
          <!-- 参数选择  参数元素量很大 不用时直接销毁dom 避免重绘渲染开销 -->
          <el-popover trigger="click" @hide="toggleParamTransfer" v-model="isShowParamTransferPopover">
            <wl-tree-transfer :title="['所有参数', '已选参数']" :defaultProps="{label:'label'}"
                              :from_data='paramTransferFromData' :to_data='paramTransferToData'
                              @addBtn='paramTransferAdd' @removeBtn='paramTransferRemove'
                              :style="[{'max-width':'800px'},{'max-height':'600px'}]"
                              width="100vw" height='100vh' filter transferOpenNode v-if="isShowParamTransfer">
            </wl-tree-transfer>
            <div :style="[{display: 'flex'},{'justify-content': 'center'}]">
              <el-button @click="isShowParamTransferPopover=false">确定</el-button>
            </div>
            <el-button style="margin-right: 10px" slot="reference" @click="toggleParamTransfer">选择参数</el-button>
          </el-popover>
          <!-- 入库时间 -->
          <el-form-item label="入库时间" v-if="timeFlag">
            <el-date-picker v-model="insertTimeValue" type="datetimerange" :picker-options="CommonTimePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- 星时 -->
          <el-form-item label="星上时间" v-else>
            <el-date-picker v-model="satelliteTimeValue" type="datetimerange" :picker-options="CommonTimePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- 入库时间/星上时间标志 -->
          <el-form-item>
            <el-switch v-model="isShowRawValue" active-color="darkseagreen" inactive-color="cornflowerblue"
                       active-text="显示源值" inactive-text="隐藏源值">
            </el-switch>
          </el-form-item>
          <!-- 入库时间/星上时间标志 -->
          <el-form-item>
            <el-switch v-model="timeFlag" active-color="darkseagreen" inactive-color="cornflowerblue"
                       active-text="入库时间" inactive-text="星上时间" @change="insertTimeValue=satelliteTimeValue=null">
            </el-switch>
          </el-form-item>
          <!-- 实时/延时标志 -->
          <el-form-item>
            <el-switch v-model="isDelay" active-color="darkseagreen" inactive-color="cornflowerblue"
                       active-text="延时" inactive-text="实时">
            </el-switch>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button type="primary" @click="QueryByCondition">查询</el-button>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <plx-table-grid ref="plTable" class="param-query__table"
                    stripe empty-text="无符合条件数据..." size="small"
                    :use-virtual="true" :excess-rows="0"
                    :max-height="tableMaxHeight" :header-drag-style="true"
                    :row-height="40" :row-class-name="paintRow"
                    v-loading="isQuerying"
                    element-loading-text="拼命加载中"
                    element-loading-spinner="el-icon-loading"
                    element-loading-background="rgba(255, 255, 255, 0.8)">
      <plx-table-column label="序号" align="center" min-width="60" key="-2"
                        prop="index" fixed="left" show-overflow-tooltip>
      </plx-table-column>

      <plx-table-column label="星上时间" align="center" min-width="160" key="-1"
                        prop="satelliteTime" fixed="left" show-overflow-tooltip>
      </plx-table-column>

      <plx-table-column v-for="(item,index) in tableColumn" :key="index" :label="item"
                        show-overflow-tooltip align="center" min-width="100">
        <template slot-scope="scope">
          <span v-text="getParaValue(scope.row,item)"></span>
        </template>
      </plx-table-column>
    </plx-table-grid>

    <!-- Pagination -->
    <div class="param-query__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="pageSize" :total="totalSize"
                     :current-page.sync="currentPage" @current-change="QueryByCondition"/>
    </div>
  </div>
</template>

<script>
  export default {
    data () {
      return {
        websocket: undefined,
        tableMaxHeight: '800px',
        webSocketHeartBeatIntervalId: undefined,
        /* 卫星搜索所用参数 */
        satelliteOptions: [],
        satelliteValue: null,
        /* 入库时间/星时搜索共用参数 */
        CommonTimePickerOptions: {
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
        /* 入库时间搜索所用参数 */
        insertTimeValue: null,
        /* 星时搜索所用参数 */
        satelliteTimeValue: null,
        /* 是否显示源码值 */
        isShowRawValue: false,
        /* 星上时间(f)/入库时间(t)标志 */
        timeFlag: false,
        /* 实时(f)/延时标志(t)搜索所用参数 */
        isDelay: false,
        /* 参数穿梭框所用参数 */
        isShowParamTransferPopover: false,
        isShowParamTransfer: false,
        paramTransferFromData: [], // 包含所有level数据
        paramTransferToData: [],
        /* 是否正在查询标志 */
        isQuerying: false,
        /* DataTable所用参数 */
        tableColumn: null,
        tableData: [],
        /* Pagination所用参数 */
        pageSize: 500,
        totalSize: 0,
        currentPage: 1
      }
    },
    created () {
      this.initSatelliteOptions()
      this.initParamTransferData(1)
    },
    mounted () {
      this.initTable()
    },
    methods: {
      /**
       * toggle参数穿梭框显示
       */
      toggleParamTransfer () {
        if (this.isShowParamTransfer) {
          setTimeout(() => {
            this.isShowParamTransfer = !this.isShowParamTransfer
          }, 200)
        } else {
          this.isShowParamTransfer = !this.isShowParamTransfer
        }
      },
      /**
       * 搜索框条件查询
       */
      QueryByCondition () {
        if (this.isQuerying) {
          this.$fun.showMessage('查询中，请稍后！', 'error')
          return
        }
        if (!(this.satelliteValue && this.paramTransferToData.length !== 0 &&
          ((!this.timeFlag && this.satelliteTimeValue && this.satelliteTimeValue.length) ||
            (this.timeFlag && this.insertTimeValue && this.insertTimeValue.length)))) {
          this.$fun.showMessage('查询条件未设置完全!', 'error')
          this.isQuerying = false
          return
        }
        this.isQuerying = true
        let selectedParams = []
        this.paramTransferToData.forEach(item => {
          item.children.forEach(childItem => {
            selectedParams.push(childItem.label)
          })
        })
        this.tableColumn = selectedParams
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getParamDataPaging`, {
            paraCodeArr: selectedParams.map(item => {
              return item.split('_')[0]
            }),
            'param.satelliteId': this.satelliteValue,
            'param.isDelay': this.isDelay,
            satelliteTimeRange: this.satelliteTimeValue,
            insertTimeRange: this.insertTimeValue,
            current: this.currentPage,
            size: this.pageSize
          })
          .then(response => {
            let page = response.data
            let records = page.records
            if (!records || !records.length) {
              this.$fun.showMessage('无符合条件数据...', 'error')
              this.tableData = []
              this.$refs.plTable.reloadData(this.tableData)
              this.isQuerying = false
              return
            }
            this.totalSize = page.total
            let data = records[0]
            /* 处理后端返回对象为el-table所需格式 */
            let tableDataList = []
            let tableData = null
            let loopCount = 1
            for (let key in data) {
              tableData = {}
              tableData.index = (this.currentPage - 1) * this.pageSize + loopCount++
              tableData.satelliteTime = key
              data[key].forEach(item => {
                tableData[item.paraName] = item
              })
              tableDataList.push(tableData)
            }
            this.tableData = tableDataList
            this.$refs.plTable.reloadData(this.tableData)
            this.isQuerying = false
          })
          .catch(error => {
            this.isQuerying = false
            console.log(error)
          })
      },
      /**
       * 初始化satellite搜索框选项
       */
      initSatelliteOptions () {
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/satellite/getSatellites`)
          .then(response => {
            this.satelliteOptions = response.data
            /* 默认选中第一个option */
            this.satelliteValue = this.satelliteOptions[0].id
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * satellite搜索框选项值改变回调函数
       */
      onSatelliteValueChange () {
        this.initParamTransferData(this.satelliteValue)
      },
      /**
       * 初始化参数穿梭框数据
       */
      initParamTransferData (satelliteId) {
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getParamSearchTreeOptions`, {
            satelliteId: satelliteId
          })
          .then(response => {
            this.paramTransferToData = []
            let respData = response.data
            let paramTransferData = []
            let loopCount = 1
            for (let pkgInfo in respData) {
              let level1 = {}
              level1.id = loopCount.toString()
              level1.pid = 0
              level1.label = pkgInfo
              let level1Child = []
              respData[pkgInfo].forEach((item, index) => {
                let level2 = {}
                level2.id = loopCount + '-' + (index + 1)
                level2.pid = loopCount.toString()
                level2.label = item.paraCode + '_' + item.paraName
                level2.children = []
                level1Child.push(level2)
              })
              level1.children = level1Child
              paramTransferData.push(level1)
              loopCount++
            }
            this.paramTransferFromData = paramTransferData
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 监听参数穿梭框组件添加
       */
      paramTransferAdd (fromData, toData, obj) {
        this.paramTransferToData = toData
      },
      /**
       * 监听参数穿梭框组件移除
       */
      paramTransferRemove (fromData, toData, obj) {
        this.paramTransferToData = toData
      },
      /**
       * 根据条件给table中某row上色
       */
      paintRow ({ row, rowIndex }) {
        if (this.tableData[rowIndex].exceedThreshold) {
          return 'row--warning'
        }
      },
      /**
       * 初始化table最大高度
       */
      initTable () {
        this.calcTableHeight()
        window.onresize = () => {
          this.calcTableHeight()
        }
      },
      /**
       * 计算table高度
       */
      calcTableHeight () {
        let clientHeight = document.body.clientHeight
        let searchFormHeight = document.getElementsByClassName('el-collapse')[0].offsetHeight
        const pageHeaderHeight = 50 // Header高度
        const paginationHeight = 32 // 分页栏高度
        const others = 53 // 余量
        this.tableMaxHeight = (clientHeight - pageHeaderHeight - paginationHeight - searchFormHeight - others) + 'px'
        /* table高度发生变化后 重新布局及重载数据 避免表格布局、数据显示错乱问题 */
        this.$refs.plTable.doLayout()
        this.$refs.plTable.reloadData([])
        this.$refs.plTable.reloadData(this.tableData)
      },
      /**
       * 搜索条件Collapse toggle时回调
       */
      onSearchCollapseChange (activeName) {
        setTimeout(() => {
          this.calcTableHeight()
        }, 500)
      }
    },
    computed: {
      /**
       * 获取table显示的paraValue
       */
      getParaValue () {
        return function (rowData, item) {
          let paraNameIndex = item.indexOf('_') + 1
          const paraName = item.substr(paraNameIndex)
          let paramData = rowData[paraName]
          if (!paramData) {
            return ''
          }
          let paraValue = paramData.paraValue
          if (this.isShowRawValue) {
            paraValue = `${paraValue}(${paramData.rawValue})`
          }
          return paraValue
        }
      }
    }
  }
</script>

<style>
  .param-query__table {
    width: 100%;
  }

  .param-query__search-form-collapse {
    padding-bottom: 0 !important;
  }

  /* 搜索表单 */
  .param-query__search-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* 限制时间选择框的宽度 */
  .el-picker-panel {
    max-width: 100vw;
    overflow: scroll;
  }

  /* 时间选择框长度 */
  .el-date-editor--datetimerange.el-input__inner {
    width: 420px !important;
  }

  /* 分页栏容器 */
  .param-query__pagination-container {
    display: flex;
    margin-top: 20px;
    justify-content: center;
  }

  /* 选中栏样式 */
  .el-table__body tr.current-row > td {
    background: #ebeef5 !important;
  }

  /* row warning样式 */
  .el-table .row--warning td {
    background: rgba(255, 0, 0, 0.63) !important;
  }
</style>
