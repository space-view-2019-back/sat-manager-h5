<template>
  <div>
    <u-table :data="paramTable.paramList"
             style="width: 100%"
             :row-key="getRowKeys"
             :expand-row-keys="expands"
             @expand-change="expandSelect"
             max-height="550"
             beautifyTable
             :use-virtual="true"
             :row-height="20"
             :data-changes-scroll-top="false">
      <u-table-column type="expand">
        <template slot-scope="props">
          <el-form label-position="left"
                   inline
                   class="demo-table-expand">
            <div class="middleLineCard">
              <div>
                <TelemetryDataTableChart
                  :devicePressure="childList"
                  :dataTime="dataTime"
                  ref="childChart"/>
              </div>
              <div>
                <el-card class="box-card" shadow="false">
                  <div v-for="o in 5"
                       :key="o.id"
                       class="text item">
                    {{ '列表内容 ' + o }}
                  </div>
                </el-card>
              </div>
            </div>
          </el-form>
        </template>
      </u-table-column>
      <u-table-column label="参数代号"
                      prop="paraCode"
                      width="80px">
      </u-table-column>
      <u-table-column label="参数名"
                      prop="paraName">
      </u-table-column>
      <u-table-column label="源码值"
                      prop="rawValue"
                      width="80px">
      </u-table-column>
      <u-table-column label="工程值"
                      prop="paramValueDetail"
                      width="80px">
      </u-table-column>
      <u-table-column label="星上时间"
                      prop="satelliteTime">
      </u-table-column>
      <u-table-column label="更新时间"
                      prop="insertTime">
      </u-table-column>
      <u-table-column label="操作">
        <template slot-scope="scope">
          <el-button @click="subscribe(scope.row)"
                     type="text"
                     size="small">订阅
          </el-button>
        </template>
      </u-table-column>
    </u-table>
  </div>
</template>

<script>
/* 单参详情echarts */
import TelemetryDataTableChart from './telemetryListChart'
import dateUtil from 'utils/dateUtil'
import satSatellite from 'api/sat_satellite/SatelliteModel'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'

export default {
  components: {
    TelemetryDataTableChart
  },
  props: {
    subscribeChartList: {
      type: Object
    }
  },
  data () {
    return {
      getRowKeys (row) { // 行数据的Key
        return row.id
      },
      expands: [], // 通过该属性设置Table目前的展开行，需要设置row-key属性才能使用，该属性为展开行的keys数组
      childList: [],
      /* WebSocket */
      websocket: {
        obj: null,
        heartbeatIntervalId: null
      },
      dataTime: [],

      /* 参数table数据 */
      paramTable: {
        paramList: [], // 参数列表，由父组件传入
        paramIdParamMap: {} // id-paramId value-param对象
      },
      // 当前展开列表id
      openListId: '',
      /* 点击展开列表当前时间 */
      openTableTime: '',
      //  建立长链接后获取当前时间
      setLinkTime: '',
      searchTimeRange: []
    }
  },
  created () {
    this.initWebSocket()
  },
  methods: {
    // 订阅参数
    subscribe (val) {
      if (this.subscribeChartList.subscribeCodes.indexOf(val.id) === -1) {
        this.subscribeChartList.subscribeCodes.push(val.id)
        this.subscribeChartList.subscribeChartMap[val.id] = []
        this.subscribeChartList.subscribeChartTime[val.id] = []
        this.subscribeChartList.subscribeTitle.push(val.paraName)
      }
    },
    // table每次只能展开一行
    async expandSelect (row, expandedRows) {
      this.expands = []
      if (expandedRows.length > 0) {
        row ? this.expands.push(row.id) : this.expands.push('')
        this.openListId = row.id
        this.openTableTime = dateUtil.format(new Date(), 'yyyy-MM-dd HH:mm:ss')
        this.childList = []
        this.dataTime = []

        await this.telemetryPlan()
        await this.teleQueryParam()
      }
    },
    /**
     * 初始化WebSocket
     */
    initWebSocket () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const uuid = this.$fun.getUUID()
      const url = 'ws://192.168.10.108:7000/sat-information/infoWebSocket/' + uuid
      this.websocket.obj = new WebSocket(url, 'chat')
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
    websocket_close () {
      this.stopWebSocketHeartBeat()
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWebSocketHeartBeat () {
      this.websocket.heartbeatIntervalId = setInterval(() => {
        this.websocket_send(JSON.stringify({ type: 'heart' }))
      }, 3000)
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
    // 接受到的后端数据处理
    handleWebSocketMessage (data) {
      data = this.$objectUtil.isJsonString(data)
      if (!data) {
        return
      }
      let paramIdParamMap = this.paramTable.paramIdParamMap
      let paramId = data.paramId
      this.$set(paramIdParamMap[paramId], 'rawValue', data.rawValue)
      this.$set(paramIdParamMap[paramId], 'paramValueDetail', data.paramValueDetail)
      this.$set(paramIdParamMap[paramId], 'satelliteTime', data.satelliteTime)
      this.$set(paramIdParamMap[paramId], 'insertTime', data.insertTime)
      this.$set(paramIdParamMap[paramId], 'paramValue', data.paramValue)
      if (this.openListId && this.openListId === data.paramId) {
        this.childList.push(paramIdParamMap[this.openListId].paramValue)
        this.dataTime.push(paramIdParamMap[this.openListId].satelliteTime)
      }
      if (this.subscribeChartList.subscribeCodes.indexOf(paramId) !== -1) {
        this.subscribeChartList.subscribeChartMap[paramId].push(data.paramValue)
        this.subscribeChartList.subscribeChartTime[paramId].push(data.satelliteTime)
      }
    },
    /**
     * 父组件选中遥测参数改变时调用此函数
     */
    changeParamList (paramList) {
      /* 表格数据变更与对象映射变更 */
      this.paramTable.paramList = paramList
      let paramIdArr = []
      this.paramTable.paramIdParamMap = {}
      paramList.forEach(param => {
        // 建立id和对象的映射
        let id = param.id
        this.paramTable.paramIdParamMap[id] = param
        paramIdArr.push(id)
      })

      /* 通知后端页面订阅参数变更 */
      let connectKey = {
        type: 'param',
        params: paramIdArr.join(',')
      }
      this.websocket_send(JSON.stringify(connectKey))
    },
    /*
    * 获取卫星过境时间
    * */
    async telemetryPlan (satelliteId) {
      let res = await satSatellite.telemetryPlan(1)
      this.setLinkTime = res.data.info.scheduledStartTime
    },
    /*
    * 遥测参数查询
    * */
    async teleQueryParam () {
      let res = await ParamDataModel.queryOneParam(this.openListId, 2, 2, [this.setLinkTime, this.openTableTime], false, 1)
      let satelliteTimeParamDataMap = res.data.info
      let satelliteTimeArr = Object.keys(satelliteTimeParamDataMap)
      for (let len = satelliteTimeArr.length, i = len - 1; i > 0; i--) {
        this.dataTime.unshift(satelliteTimeArr[i])
        this.childList.unshift(satelliteTimeParamDataMap[satelliteTimeArr[i]].paramValue)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 90px;
  color: #99a9bf;
}

.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 50%;
}

.echartsContainer {
  display: flex;
  width: 100%;
  min-height: 300px;

  .mainChartDom {
    //border: 1px solid #000;
  }
}

.text {
  font-size: 14px;
}

.item {
  padding: 18px 0;
}

.box-card {
  width: 480px;
  display: inline-block;
}

.middleLineCard {
  display: flex;
  align-items: center;
}
</style>
