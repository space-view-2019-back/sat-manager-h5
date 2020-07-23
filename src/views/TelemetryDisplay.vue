<template>
  <div class="telemetry-display__main-container">
    <el-form :inline="true" class="telemetry-display__search-form">
      <el-form-item label="参数代号/名称">
        <el-select filterable remote clearable default-first-option placeholder="请输入关键词" @clear="clearSearchCondition"
                   v-model="paraSearchValue" :remote-method="remoteGetSearchOptions" :loading="paraSearchLoading"
                   v-elSelectLoadMore="loadMoreParaSearchOption">
          <el-option v-for="(item,index) in paraSearchOptionsDisplay"
                     :key="index" :label="item.label" :value="item.value"/>
        </el-select>
      </el-form-item>
    </el-form>

    <pl-table ref="plTable" class="telemetry-display__table"
              stripe empty-text="暂无数据..." size="small"
              :data="tableDataDisplay" :use-virtual="true" :excess-rows="0"
              :max-height="tableMaxHeight" :header-drag-style="true"
              :row-height="40" :row-class-name="paintRow">
      <pl-table-column label="序号" align="center" min-width="50">
        <template slot-scope="scope">
          <span>{{ (currentPage-1)*pageSize+scope.$index+1 }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="参数代号" align="center" min-width="70">
        <template slot-scope="scope">
          <span>{{ scope.row.paraCode }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="参数名" align="center" min-width="200">
        <template slot-scope="scope">
          <span>{{ scope.row.paraName }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="源码值" align="center" min-width="60">
        <template slot-scope="scope">
          <span>{{ scope.row.rawValueHex }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="工程值" align="center" min-width="60">
        <template slot-scope="scope">
          <span>{{ scope.row.paraValue }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="星上时间" align="center" min-width="80">
        <template slot-scope="scope">
          <span>{{ scope.row.satelliteTime }}</span>
        </template>
      </pl-table-column>

      <pl-table-column label="更新时间" align="center" min-width="80">
        <template slot-scope="scope">
          <span>{{ scope.row.dataUpdateTime }}</span>
        </template>
      </pl-table-column>
    </pl-table>

    <!-- Pagination -->
    <div class="telemetry-display__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="pageSize" :total="totalSize"
                     :current-page.sync="currentPage" @current-change="initPageDataByUrl"/>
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
        /* 参数搜索所用参数 */
        paraSearchLoading: false,
        paraSearchValue: '',
        paraSearchOptionsAllBackup: [],
        paraSearchOptionsBackup: [],
        paraSearchOptionsDisplay: [],
        paraSelectPageSize: 8,
        paraSelectDisplaySize: 8,
        /* DataTable所用参数 */
        tableDataBackup: [],
        tableDataDisplay: [],
        paraCodeParamMap: {}, // key为paraCode,value为paramObj的Map
        /* Pagination所用参数 */
        pageSize: 400,
        totalSize: 0,
        currentPage: 1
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
      initPageDataByUrl () {
        const { satelliteId, packageCode } = this.$route.params
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getTelemetryPaging`, {
            satelliteId: satelliteId,
            paraCode: packageCode,
            current: this.currentPage,
            size: this.pageSize
          })
          .then(response => {
            const page = response.data
            this.totalSize = page.total
            this.tableDataDisplay = this.tableDataBackup = page.records
            this.transferParamListToMap()
            this.getHistoryData()
            this.initSearchOptions()
            this.clearSearchCondition()
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 将paramList转换成key为paraCode的paraCodeParamMap
       */
      transferParamListToMap () {
        this.paraCodeParamMap = {}
        this.tableDataBackup.forEach(value => {
          this.paraCodeParamMap[value.paraCode] = value
        })
      },
      /**
       * 获取历史数据
       */
      getHistoryData () {
        const { satelliteId } = this.$route.params
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getHistoryByCondition`, {
            satelliteId: satelliteId
          })
          .then(response => {
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 初始化paraCode搜索框选项
       */
      initSearchOptions () {
        const { satelliteId, packageCode } = this.$route.params
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getParamSearchOptions`, {
            satelliteId: satelliteId,
            paraCode: packageCode
          })
          .then(response => {
            this.paraSearchOptionsAllBackup = response.data
            this.paraSearchOptionsBackup = this.paraSearchOptionsAllBackup
            this.paraSearchOptionsDisplay = this.paraSearchOptionsBackup.slice(0, this.paraSelectPageSize)
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 搜索框输入paraCode触发
       */
      remoteGetSearchOptions (condition) {
        condition = condition.trim()
        if (!condition) {
          this.paraSearchOptionsBackup = this.paraSearchOptionsAllBackup
          this.paraSearchOptionsDisplay = this.paraSearchOptionsBackup.slice(0, this.paraSelectPageSize)
          return
        }
        this.paraSearchLoading = true
        const { satelliteId, packageCode } = this.$route.params
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getParamSearchOptions`, {
            satelliteId: satelliteId,
            paraCodeType: packageCode,
            paraCode: condition.toUpperCase().split('_')[0]
          })
          .then(response => {
            this.paraSearchOptionsBackup = response.data
            this.paraSearchOptionsDisplay = this.paraSearchOptionsBackup.slice(0, this.paraSelectPageSize)
            this.paraSearchLoading = false
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 清除搜索框内容
       */
      clearSearchCondition () {
        this.paraSearchValue = ''
        this.remoteGetSearchOptions(this.paraSearchValue)
      },
      /**
       * 参数代号/名称搜索框懒加载
       */
      loadMoreParaSearchOption () {
        this.paraSelectDisplaySize += this.paraSelectPageSize
        this.paraSearchOptionsDisplay = this.paraSearchOptionsBackup.slice(0, this.paraSelectDisplaySize)
      },
      /**
       * 根据条件给table中某row上色
       */
      paintRow ({ row, rowIndex }) {
        if (this.tableDataDisplay[rowIndex].exceedThreshold) {
          return 'row--warning'
        }
      },
      /**
       * websocket接收到的后端消息处理
       */
      handleWebSocketMessage (message) {
        if (!this.$fun.isJsonString(message)) {
          return
        }
        this.$fun.parseJsonToObj(message).forEach((value) => {
          let { paraCode, rawValueHex, paraValueWithUnit, minValue, maxValue, isExceedThreshold, satelliteTime, dataUpdateTime } = value
          let param = this.paraCodeParamMap[paraCode]
          if (param) {
            /* 设置源码值、设置工程值、星时 */
            param.rawValueHex = rawValueHex
            param.satelliteTime = satelliteTime.replace('T', ' ')
            param.dataUpdateTime = dataUpdateTime.replace('T', ' ')
            /* 门限异常标志、工程值 */
            param.exceedThreshold = isExceedThreshold
            param.paraValue = isExceedThreshold ? `${paraValueWithUnit}(${minValue},${maxValue})` : paraValueWithUnit
          }
        })
      },
      /**
       * 初始化WebSocket
       */
      initWebSocket () {
        if (this.websocket) {
          this.websocket.close()
          this.websocket = undefined
        }
        const { satelliteId, packageCode } = this.$route.params
        const uuid = this.$fun.getUUID()
        let serverPath = this.$var.baseUrl.satManager
        if (serverPath.includes('http') && serverPath.includes('://')) {
          serverPath = serverPath.substring(serverPath.indexOf('://') + 1)
        }
        const url = 'ws://' + serverPath + '/infoWebSocket/satManager_' + satelliteId + '_' + packageCode + '_' + uuid
        this.websocket = new WebSocket(url)
        this.websocket.onmessage = this.websocket_onmessage
        this.websocket.onopen = this.websocket_onopen
        this.websocket.onerror = this.websocket_onerror
        this.websocket.onclose = this.websocket_close
      },
      /**
       * 连接建立之后执行回调函数
       */
      websocket_onopen () {
        this.$fun.showNotification('提示', '与服务器连接成功，遥测数据显示正常！', 'success', 800)
        this.startWebSocketHeartBeat()
      },
      /**
       * 连接建立失败重连
       */
      websocket_onerror () {
        this.$fun.showNotification('错误', 'WebSocket断开连接，遥测数据显示异常！')
        this.initWebSocket()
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
        this.websocket.send(Data)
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
        this.webSocketHeartBeatIntervalId = setInterval(() => {
          this.websocket_send('satManager heart beat...')
        }, 30000)
      },
      /**
       * 停止WebSocket与后端的长连接心跳
       */
      stopWebSocketHeartBeat () {
        if (this.webSocketHeartBeatIntervalId) {
          clearInterval(this.webSocketHeartBeatIntervalId)
          this.webSocketHeartBeatIntervalId = undefined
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
          this.paraSelectDisplaySize = this.paraSelectPageSize
          this.stopWebSocketHeartBeat()
          this.initWebSocket()
          this.initPageDataByUrl()
        })
      },
      /**
       * 监听 参数代号/名称 搜索框
       */
      paraSearchValue (oldValue, newValue) {
        let condition = this.paraSearchValue.trim()
        if (!condition) {
          this.tableDataDisplay = this.tableDataBackup
          return this.tableDataBackup
        }
        condition = condition.split('_')[0].toUpperCase()
        let result = []
        let resultParam = this.paraCodeParamMap[condition]
        if (resultParam) {
          result.push(resultParam)
          this.tableDataDisplay = result
          return
        }
        const { satelliteId, packageCode } = this.$route.params
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getTelemetry`, {
            satelliteId: satelliteId,
            paraCode: condition,
            paraCodeType: packageCode
          })
          .then(response => {
            resultParam = response.data[0]
            this.tableDataDisplay = []
            this.tableDataDisplay.push(resultParam)
            this.paraCodeParamMap[resultParam.paraCode] = resultParam
            result.push(resultParam)
            this.tableDataDisplay = result
          })
          .catch(error => {
            console.log(error)
          })
      }
    }
  }
</script>

<style>
  .telemetry-display__table {
    width: 100%;
  }

  /* 搜索表单 */
  .telemetry-display__search-form {
    display: flex;
    justify-content: center;
  }

  /* 分页栏容器 */
  .telemetry-display__pagination-container {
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
