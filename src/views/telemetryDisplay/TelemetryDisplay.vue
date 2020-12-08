<template>
  <div class="telemetry-display__main-container">
    <el-form :inline="true" class="telemetry-display__search-form">
      <el-form-item label="参数代号/名称">
        <el-select filterable remote clearable default-first-option placeholder="请输入关键词"
                   :loading="search.loading" v-model="search.content"
                   @clear="clearSearchCondition" :remote-method="getSearchOptions"
                   v-elSelectLoadMore="loadMoreParaSearchOption">
          <el-option v-for="item in search.optionsDisplay" :key="item" :label="item" :value="item"/>
        </el-select>
      </el-form-item>
    </el-form>

    <u-table ref="plTable" class="telemetry-display__table"
             stripe empty-text="暂无数据..." size="small"
             :data="table.data" use-virtual :excess-rows="0"
             :max-height="table.height" header-drag-style
             :row-height="40" :border="false"
             :data-changes-scroll-top="false"
             beautifyTable :row-class-name="paintRow">
      <u-table-column label="序号" align="center" min-width="50">
        <template slot-scope="scope">
          <span v-text="getTableIndex(scope)"></span>
        </template>
      </u-table-column>

      <u-table-column label="参数代号" align="center" min-width="70">
        <template slot-scope="scope">
          <span>{{ scope.row.paraCode }}</span>
        </template>
      </u-table-column>

      <u-table-column label="参数名" align="center" min-width="200">
        <template slot-scope="scope">
          <span>{{ scope.row.paraName }}</span>
        </template>
      </u-table-column>

      <u-table-column label="源码值" align="center" min-width="60">
        <template slot-scope="scope">
          <span>{{ scope.row.rawValueHex }}</span>
        </template>
      </u-table-column>

      <u-table-column label="工程值" align="center" min-width="60">
        <template slot-scope="scope">
          <span>{{ scope.row.paraValue }}</span>
        </template>
      </u-table-column>

      <u-table-column label="星上时间" align="center" min-width="80">
        <template slot-scope="scope">
          <span>{{ scope.row.satelliteTime }}</span>
        </template>
      </u-table-column>

      <u-table-column label="更新时间" align="center" min-width="80">
        <template slot-scope="scope">
          <span>{{ scope.row.dataUpdateTime }}</span>
        </template>
      </u-table-column>
    </u-table>

    <!-- Pagination -->
    <div class="telemetry-display__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="table.page.size" :total="table.page.total"
                     :current-page.sync="table.page.current"
                     @current-change="initPageDataByUrl"/>
    </div>
  </div>
</template>

<script>
import ParamModel from 'api/ParamModel'

export default {
  data () {
    return {
      /* WebSocket */
      websocket: {
        obj: null,
        heartbeatIntervalId: null
      },
      /* 参数搜索所用参数 */
      search: {
        loading: false,
        content: '',
        optionsBackup: [],
        optionsDisplay: [],
        page: {
          size: 8,
          current: 1
        }
      },
      /* DataTable所用参数 */
      table: {
        height: '800px',
        data: [],
        paraCodeParamMap: {}, // key为paraCode,value为paramObj的Map
        page: {
          size: 400,
          current: 1,
          total: 1
        }
      }
    }
  },
  created () {
    this.initWebSocket()
    this.initPageDataByUrl()
  },
  mounted () {
    this.initTableHeight()
  },
  methods: {
    /**
     * 根据路由参数初始化页面数据
     */
    async initPageDataByUrl () {
      await this.getParamsByCondition()
      this.transferParamListToMap()
      this.getHistoryData()
      await this.getSearchOptions()
      this.clearSearchCondition()
    },
    /**
     * 获取页面上显示的BParams
     */
    async getParamsByCondition (condition = null) {
      if (!condition) {
        const { satelliteId, paraCodeType } = this.$route.params
        condition = {
          satelliteId,
          paraCodeType
        }
      }
      let promise = await ParamModel.getParamByConditionPaging(condition, this.table.page)
      const page = promise.data
      this.table.page.total = page.total
      this.table.data = page.records
    },
    /**
     * 将paramList转换成key为paraCode的paraCodeParamMap
     */
    transferParamListToMap () {
      this.table.paraCodeParamMap = {}
      this.table.data.forEach(value => {
        this.table.paraCodeParamMap[value.paraCode] = value
      })
    },
    /**
     * 获取历史数据
     */
    getHistoryData () {
      const { satelliteId } = this.$route.params
      ParamModel.getHistoryByCondition(satelliteId)
    },
    /**
     * 搜索框输入paraCode触发
     */
    async getSearchOptions (condition = '') {
      condition = condition.trim()
      this.search.loading = true
      const { satelliteId, paraCodeType } = this.$route.params
      let promise = await ParamModel.getParamSelectOptions(satelliteId, paraCodeType, condition.toUpperCase().split('_')[0])
      this.search.optionsBackup = promise.data.info
      this.search.optionsDisplay = this.search.optionsBackup.slice(0, this.search.page.size)
      this.search.loading = false
    },
    /**
     * 清除搜索框内容
     */
    clearSearchCondition () {
      this.search.content = ''
      this.getSearchOptions()
    },
    /**
     * 参数代号/名称搜索框懒加载
     */
    loadMoreParaSearchOption () {
      ++this.search.page.current
      this.search.optionsDisplay = this.search.optionsBackup.slice(0, this.search.page.current * this.search.page.size)
    },
    /**
     * 根据条件给table中某row上色
     */
    paintRow ({ row, rowIndex }) {
      if (this.table.data[rowIndex].errorFlag) {
        return 'row--warning'
      }
    },
    /**
     * websocket接收到的后端消息处理
     */
    handleWebSocketMessage (message) {
      if (!this.$objectUtil.isJsonString(message)) {
        return
      }
      this.$objectUtil.parseJsonToObj(message).forEach((value) => {
        let { paraCode, rawValueHex, paraValueWithUnit, minValue, maxValue, errorFlag, satelliteTime, dataUpdateTime } = value
        let param = this.table.paraCodeParamMap[paraCode]
        if (param) {
          /* 设置源码值、设置工程值、星时 */
          param.rawValueHex = rawValueHex
          param.satelliteTime = satelliteTime
          param.dataUpdateTime = dataUpdateTime
          /* 门限异常标志、工程值 */
          param.errorFlag = errorFlag
          param.paraValue = paraValueWithUnit

          switch (errorFlag) {
            case 1:
              param.paraValue += `(${minValue},${maxValue})`
              break
            case 2:
              param.paraValue += '(状态错误)'
              break
            case 3:
              param.paraValue += '(随时间变化错误)'
              break
            default:
          }
        }
      })
    },
    /**
     * 初始化WebSocket
     */
    initWebSocket () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const { satelliteId, paraCodeType } = this.$route.params
      const uuid = this.$fun.getUUID()
      let serverPath = this.$var.baseUrl.satManager
      if (serverPath.includes('http') && serverPath.includes('://')) {
        serverPath = serverPath.substring(serverPath.indexOf('://') + 1)
      }
      const url = 'ws://' + serverPath + '/infoWebSocket/satManager_' + satelliteId + '_' + paraCodeType + '_' + uuid
      this.websocket.obj = new WebSocket(url)
      this.websocket.obj.onmessage = this.websocket_onmessage
      this.websocket.obj.onopen = this.websocket_onopen
      this.websocket.obj.onerror = this.websocket_onerror
      this.websocket.obj.onclose = this.websocket_close
    },
    /**
     * 连接建立之后执行回调函数
     */
    websocket_onopen () {
      this.$toastUtil.showNotification('提示', '与服务器连接成功，遥测数据显示正常！', 'success', 800)
      this.startWebSocketHeartBeat()
    },
    /**
     * 连接建立失败重连
     */
    websocket_onerror () {
      this.$toastUtil.showNotification('错误', 'WebSocket断开连接，遥测数据显示异常！')
      setTimeout(() => {
        this.initWebSocket()
      }, 3000)
    },
    /**
     * 数据接收
     */
    websocket_onmessage (e) {
      this.handleWebSocketMessage(e.data)
    },
    /**
     * 数据发送
     */
    websocket_send (Data) {
      this.websocket.obj.send(Data)
    },
    /**
     * 断开连接
     */
    websocket_close (e) {
      this.stopWebSocketHeartBeat()
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWebSocketHeartBeat () {
      this.websocket.heartbeatIntervalId = setInterval(() => {
        this.websocket_send('satManager heart beat...')
      }, 30000)
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopWebSocketHeartBeat () {
      if (this.websocket.heartbeatIntervalId) {
        clearInterval(this.websocket.heartbeatIntervalId)
        this.websocket.heartbeatIntervalId = null
      }
    },
    /**
     * 初始化table最大高度
     */
    initTableHeight () {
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
      let searchFormHeight = document.getElementsByClassName('telemetry-display__search-form')[0].offsetHeight
      const pageHeaderHeight = 50 // Header高度
      const paginationHeight = 32 // 分页栏高度
      const others = 50 // 余量
      this.tableMaxHeight = (clientHeight - pageHeaderHeight - paginationHeight - searchFormHeight - others) + 'px'
    }
  },
  watch: {
    /**
     * 监视路由跳转，从而根据路由参数重新初始化页面数据
     */
    '$route' (to, from) {
      this.$nextTick(() => {
        this.search.page.current = 1
        this.stopWebSocketHeartBeat()
        this.initWebSocket()
        this.initPageDataByUrl()
      })
    },
    /**
     * 监听 参数代号/名称 搜索框
     */
    async 'search.content' (newValue, oldValue) {
      let paraCode = this.search.content.trim().split('_')[0].toUpperCase()
      const { satelliteId, paraCodeType } = this.$route.params
      let condition = {
        satelliteId,
        paraCode,
        paraCodeType
      }
      await this.getParamsByCondition(condition)
    }
  },
  computed: {
    getTableIndex () {
      return function (scope) {
        return (this.table.page.current - 1) * this.table.page.size + scope.$index + 1
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.telemetry-display {
  &__table {
    width: 100%;
    /* 选中栏样式 */
    .el-table__body tr.current-row > td {
      background: #ebeef5 !important;
    }

    /* row warning样式 */
    .el-table .row--warning td {
      background: rgba(255, 0, 0, 0.63) !important;
    }
  }

  /* 搜索表单 */
  &__search-form {
    display: flex;
    justify-content: center;
  }

  /* 分页栏容器 */
  &__pagination-container {
    display: flex;
    margin-top: 20px;
    justify-content: center;
  }
}
</style>
