<template>
  <div class="param-data-table__main-container">
    <!-- 指令搜索框 -->
    <div class="param-data-table__search-container">
      <p>参数查询</p>
      <el-input v-model="table.queryCondition" @input="debounceQueryParamByName" placeholder="请输入参数名称"/>
    </div>

    <u-table ref="paramTable" size="mini" use-virtual beautifyTable
             :border='false' :height="table.height" :row-height="30"
             :row-class-name="markErrorParam" show-body-overflow="tooltip"
             :data-changes-scroll-top="false" class="param-data-table__table">
      <u-table-column label="序号" type="index" align="center" width="60"/>
      <u-table-column label="参数代号" prop="paraCode" align="center" width="70"/>
      <u-table-column label="参数名" prop="paraName" align="center" min-width="100"/>
      <u-table-column label="源码值" prop="rawValue" align="center" width="80"/>
      <u-table-column label="工程值" prop="paramValueDetail" align="center" min-width="60"/>
      <u-table-column label="星上时间" prop="satelliteTime" align="center" width="135"/>
      <u-table-column label="更新时间" prop="insertTime" align="center" width="135"/>
      <u-table-column label="操作" align="center" width="180">
        <template slot-scope="scope">
          <div style="height: 30px;">
            <el-button type="text" v-if="!scope.row.isSubscribed" @click="subscribeSingleParam(scope.row)">订阅
            </el-button>
            <el-button type="text" v-else @click="unsubscribeSingleParam(scope.row)">取消订阅</el-button>
            <el-button type="text" :disabled="true">组订阅</el-button>
            <el-button type="text" :disabled="true">监控</el-button>
          </div>
        </template>
      </u-table-column>
    </u-table>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import globalFunction from 'utils/globalFunction'

export default {
  data () {
    return {
      table: {
        queryCondition: '',
        data: [],
        height: 300,
        paramIdParamMap: {}, // key-paramId,value-data中的数据，建立索引
        updateTableDataIntervalId: null
      },
      websocket: {
        obj: null,
        heartBeatIntervalId: null,
        reconnectIntervalId: null
      }
    }
  },
  mounted () {
    this.initParamTableHeight()
    this.initWS()
    this.updateTableData()
  },
  beforeDestroy () {
    this.stopWSHeartBeat()
    this.stopWSReconnect()
    this.stopUpdateTableData()
  },
  methods: {
    recoverySelectedPackages () {
      let satellite = this.$storageUtil.getSessionStorage('satellite')
      let packageInfo = this.$storageUtil.getSessionStorage('selectedPackageNames')
      if (packageInfo && packageInfo.satelliteId === satellite.id) {
        this.$EventBus.$emit('setSelectedPackages', packageInfo.selectedPackageNames || [])
      } else {
        this.$EventBus.$emit('setSelectedPackages', [])
      }
    },
    /**
     * 对参数名称查询遥测参数函数做防抖处理
     */
    debounceQueryParamByName: globalFunction.debounce(
      function () {
        this.queryParamByCondition()
      }, 500),
    /**
     * 根据参数名称查询对应遥测参数
     */
    queryParamByCondition () {
      if (!this.table.queryCondition) {
        this.setParamTableData(this.displayParams)
        this.changeWSSubscribedParam()
        this.buildParamIdParamMap()
        return
      }

      let resultParams = []
      Object.values(this.packageNameBParamsMap).forEach(params => {
        let searchResult = params.filter((param) => {
          return param.paraName.indexOf(this.table.queryCondition) !== -1 ||
            param.paraCode.indexOf(this.table.queryCondition) !== -1
        })
        if (searchResult) {
          resultParams = resultParams.concat(searchResult)
        }
      })
      this.setParamTableData(resultParams)
      this.changeWSSubscribedParam()
      this.buildParamIdParamMap()
    },
    /**
     * 标记paramTable中错误参数
     */
    markErrorParam (row) {
      if (this.table.data[row.rowIndex].errorFlag) {
        return 'error-param-row'
      }
    },
    /**
     * 初始化paramTable高度
     */
    initParamTableHeight () {
      this.$nextTick(() => {
        const searchContainerHeight = 60
        this.table.height = document.getElementsByClassName('param-data-table__main-container')[0].clientHeight - searchContainerHeight
      })
    },
    /**
     * 设置paramTable数据
     */
    setParamTableData (tableData) {
      this.table.data = tableData
      this.$refs.paramTable.reloadData(tableData)
    },
    /**
     * table中expand change事件
     */
    onExpandChange (prop) {
      store.commit('realTimeDisplay/SET_CURRENT_EXPAND_PARAM', prop.row)
    },
    /**
     * 建立key-paramId,value-param对象的索引
     */
    buildParamIdParamMap () {
      this.table.data.forEach(param => {
        this.table.paramIdParamMap[param.id] = param
      })
    },
    /**
     * 初始化WebSocket
     */
    initWS () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const uuid = this.$fun.getUUID()
      let serverPath = this.$var.baseUrl.satManager
      if (serverPath.includes('://')) {
        serverPath = serverPath.substring(serverPath.indexOf('://') + 3)
      }
      const url = 'ws://' + serverPath + '/sat-information/infoWebSocket/' + uuid
      this.websocket.obj = new WebSocket(url, 'chat')
      this.websocket.obj.onmessage = this.onWSMessage
      this.websocket.obj.onopen = this.onWSOpen
      this.websocket.obj.onerror = this.onWSError
      this.websocket.obj.onclose = this.onWSClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen () {
      this.recoverySelectedPackages()
      this.$toastUtil.showNotification('提示', '与服务器连接成功，遥测数据显示正常！', 'success', 800)
      this.changeWSSubscribedParam()
      this.stopWSReconnect() // 断开重连
      this.startWSHeartBeat() // 开启心跳
    },
    /**
     * 连接建立失败重连
     */
    onWSError () {
      this.$toastUtil.showNotification('错误', 'WebSocket断开连接，遥测数据显示异常！')
    },
    /**
     * 数据接收
     */
    onWSMessage (e) {
      this.handleWSMessage(e.data)
    },
    /**
     * 断开连接
     */
    onWSClose () {
      this.stopWSHeartBeat()
      this.startReconnectWS()
    },
    /**
     * 数据发送
     */
    sendWSMessage (Data) {
      this.websocket.obj.send(Data)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWSHeartBeat () {
      this.websocket.heartBeatIntervalId = setInterval(() => {
        this.sendWSMessage(JSON.stringify({ type: 'heart' }))
      }, 3000)
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopWSHeartBeat () {
      if (this.websocket.heartBeatIntervalId) {
        clearInterval(this.websocket.heartBeatIntervalId)
        this.websocket.heartBeatIntervalId = null
      }
    },
    /**
     * 开始重连WebSocket
     */
    startReconnectWS () {
      this.stopWSReconnect()
      this.websocket.reconnectIntervalId = setInterval(() => {
        this.initWS()
      }, 3000)
    },
    /**
     * 停止WebSocket重连
     */
    stopWSReconnect () {
      if (this.websocket.reconnectIntervalId) {
        clearInterval(this.websocket.reconnectIntervalId)
        this.websocket.reconnectIntervalId = null
      }
    },
    /**
     * 处理WebSocket接收到的数据
     */
    handleWSMessage (data) {
      data = this.$objectUtil.isJsonString(data)
      if (!data) {
        return
      }
      let paramIdParamMap = this.table.paramIdParamMap
      let paramId = data.paramId
      paramIdParamMap[paramId].rawValue = data.rawValue
      paramIdParamMap[paramId].paramValueDetail = data.paramValueDetail
      paramIdParamMap[paramId].satelliteTime = data.satelliteTime
      paramIdParamMap[paramId].insertTime = data.insertTime
      paramIdParamMap[paramId].paramValue = data.paramValue

      /* 判断当前参数是否被订阅 */
      if (this.subscribedParamIds.indexOf(paramId) !== -1) {
        this.subscribedParamsMap[paramId] = paramIdParamMap[paramId]
        store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', this.subscribedParamsMap)
      }
    },
    /**
     * 修改通过WebSocket订阅的参数，此方法一定要放在setParamTableData之后
     */
    changeWSSubscribedParam () {
      let params = this.$objectUtil.deepClone(this.table.data)
      /* 清除原有订阅参数 */
      let clearKey = {
        type: 'param',
        params: '',
        clearParams: true
      }
      this.sendWSMessage(JSON.stringify(clearKey))

      /* 参数拆分 */
      let smallGroup = this.$arrayUtil.splitToFixedLength(params, 200)
      smallGroup.forEach(params => {
        let paramIds = params.map(param => {
          return param.id
        }).join(',')

        let subscribeKey = {
          type: 'param',
          params: paramIds,
          clearParams: false
        }
        this.sendWSMessage(JSON.stringify(subscribeKey))
      })
    },
    /**
     * 定时批量更新表格数据
     */
    updateTableData () {
      this.table.updateTableDataIntervalId = setInterval(() => {
        this.setParamTableData(this.table.data)
      }, 330)
    },
    /**
     * 停止更新表格数据
     */
    stopUpdateTableData () {
      clearInterval(this.table.updateTableDataIntervalId)
      this.table.updateTableDataIntervalId = null
    },
    /**
     * 订阅单个遥测参数
     */
    subscribeSingleParam (param) {
      /* 加入订阅队列中 */
      let cloneSubscribedParamIds = this.$objectUtil.deepClone(this.subscribedParamIds)
      let cloneSubscribedParamsMap = this.$objectUtil.deepClone(this.subscribedParamsMap)
      this.$set(param, 'isSubscribed', true)

      let cloneParam = this.$objectUtil.deepClone(param)
      cloneSubscribedParamIds.push(param.id)
      cloneSubscribedParamsMap[param.id] = cloneParam

      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', cloneSubscribedParamIds)
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', cloneSubscribedParamsMap)
    },
    /**
     * 取消订阅单个遥测参数
     */
    unsubscribeSingleParam (param) {
      let cloneSubscribedParamIds = this.$objectUtil.deepClone(this.subscribedParamIds)
      let cloneSubscribedParamsMap = this.$objectUtil.deepClone(this.subscribedParamsMap)
      this.$delete(param, 'isSubscribed')

      let index = cloneSubscribedParamIds.findIndex(item => {
        return item === param.id
      })
      cloneSubscribedParamIds.splice(index, 1)

      delete cloneSubscribedParamsMap[param.id]

      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', cloneSubscribedParamIds)
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', cloneSubscribedParamsMap)
    },
    /**
     * 页面显示参数变更时，恢复已订阅参数状态（将其 订阅->取消订阅）
     */
    resumeSubscribedSingleParam () {
      this.subscribedParamIds.forEach(subscribedParamId => {
        this.table.paramIdParamMap[subscribedParamId].isSubscribed = true
      })
    }
  },
  computed: {
    ...mapState({
      displayParams: state => state.realTimeDisplay.displayParams,
      packageNameBParamsMap: state => state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    })
  },
  watch: {
    displayParams (newValue, oldValue) {
      let newParams = this.$objectUtil.deepClone(newValue)
      this.setParamTableData(newParams)
      this.changeWSSubscribedParam()
      this.buildParamIdParamMap()
      this.resumeSubscribedSingleParam()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.param-data-table__main-container {
  .param-data-table {
    /* 搜索框 */
    &__search-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 60px;

      & > p {
        width: 60px;
        font-size: 13px;
        font-weight: bold;
        color: #515a6e;
      }

      & > .el-input {
        width: 40%;
      }
    }

    /* 表格 */
    &__table {
      width: 100%;
      /* 选中栏样式 */
      .el-table__body tr.current-row > td {
        background: #ebeef5 !important;
      }

      /* row warning样式 */
      .el-table .error-param-row td {
        background: #ffb2b2 !important
      }
    }
  }
}
</style>
