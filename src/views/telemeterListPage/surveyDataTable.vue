<template>
  <div>
    <!-- <el-table :data="contentList"
              style="width: 100%"
              :row-key="getRowKeys"
              :expand-row-keys="expands"
              @expand-change="expandSelect"
              max-height="550">
      <el-table-column type="expand">
        <template slot-scope="props">
          <el-form label-position="left"
                   inline
                   class="demo-table-expand">
            <div class="middleLineCard">
              <div>
                <chartList :childList.sync="childList"></chartList>
              </div>
              <div>
                <el-card class="box-card">
                  <div v-for="o in 4"
                       :key="o"
                       class="text item">
                    {{'列表内容 ' + o }}
                  </div>
                </el-card>
              </div>
            </div>

          </el-form>
        </template>
      </el-table-column>
      <el-table-column label="参数代号"
                       prop="paraCode"
                       width="80px">
      </el-table-column>
      <el-table-column label="参数名"
                       prop="paraName">
      </el-table-column>
      <el-table-column label="源码值"
                       prop="rawValue">
      </el-table-column>
      <el-table-column label="工程值"
                       prop="paramValueDetail">
      </el-table-column>
      <el-table-column label="星上时间"
                       prop="satelliteTime">
      </el-table-column>
      <el-table-column label="更新时间"
                       prop="insertTime">
      </el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button @click="handleClick(scope.row)"
                     type="text"
                     size="small">订阅</el-button>
          <el-button type="text"
                     size="small">编辑</el-button>
        </template>
      </el-table-column>
    </el-table> -->
    <u-table :data="contentList"
             style="width: 100%"
             :row-key="getRowKeys"
             :expand-row-keys="expands"
             @expand-change="expandSelect"
             max-height="550"
             beautifyTable
             :use-virtual="true"
             :row-height="20">
      <u-table-column type="expand">
        <template slot-scope="props">
          <el-form label-position="left"
                   inline
                   class="demo-table-expand">
            <div class="middleLineCard">
              <div>
                <surveyDataTableChart :devicePressure="childlist"
                                      :dataTime="dataTime"
                                      ref="childChart"></surveyDataTableChart>
              </div>
              <div>
                <el-card class="box-card">
                  <div v-for="o in 5"
                       :key="o.id"
                       class="text item">
                    {{'列表内容 ' + o }}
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
          <el-button @click="handleClick(scope.row)"
                     type="text"
                     size="small">订阅</el-button>
          <el-button type="text"
                     size="small">编辑</el-button>
        </template>
      </u-table-column>
    </u-table>
    <div ref="con"></div>
  </div>
</template>

<script>
// 中间table栏
import surveyDataTableChart from './surveyDataTableChart'
export default {
  props: {
    satePage: {
      type: Array,

    },
    //列表每一行数据
    tableMapList: {
      type: [Array, Object]
    }
  },
  components: {
    surveyDataTableChart,

  },
  data () {
    return {
      tableData: [],
      getRowKeys (row) { // 行数据的Key
        return row.id
      },
      expands: [], // 通过该属性设置Table目前的展开行，需要设置row-key属性才能使用，该属性为展开行的keys数组
      childlist: [],
      /* WebSocket */
      websocket: {
        obj: null,
        heartbeatIntervalId: null
      },
      contentList: [],
      category: null,
      paramIdBParamMap: {},
      dataTime: []
    }
  },
  methods: {
    handleClick (val) {
    },

    // table每次只能展开一行
    expandSelect (row, expandedRows) {
      this.expands = []
      if (expandedRows.length > 0) {
        row ? this.expands.push(row.id) : ''
      }
      // this.childlist = row.list
      // console.log(row);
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
      const url = 'ws://192.168.10.107:7000/sat-information/infoWebSocket/' + uuid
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
      let arr = {
        "params": "1234", "type": "changeParam"
      }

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
        this.websocket_send(JSON.stringify({ "type": "heart" }))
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
      let _this = this
      try {
        let _data = JSON.parse(data)
        _this.$set(_this.paramIdBParamMap[_data.paramId], 'rawValue', _data.rawValue)
        _this.$set(_this.paramIdBParamMap[_data.paramId], 'paramValueDetail', _data.paramValueDetail)
        _this.$set(_this.paramIdBParamMap[_data.paramId], 'satelliteTime', _data.satelliteTime)
        _this.$set(_this.paramIdBParamMap[_data.paramId], 'insertTime', _data.insertTime)
        //console.log(typeof (this.paramIdBParamMap[_data.paramId].rawValue));
        let chartData = [_data.satelliteTime, _data.rawValue];
        _this.childlist.push(Number(_this.paramIdBParamMap[_data.paramId].rawValue))
        let time = _this.paramIdBParamMap[_data.paramId].satelliteTime.slice(12, 19)
        _this.dataTime.push(time)
        let childChartRef = this.$refs.childChart
        //  !childChartRef && this.$refs.childChart.appendData(0, chartData)
      } catch (error) {
        console.log(error);
      }

    },
    //断掉心跳链接
    stopWebSocketHeartBeat () {
      if (this.websocket.heartbeatIntervalId) {
        clearInterval(this.websocket.heartbeatIntervalId)
        this.websocket.heartbeatIntervalId = null
      }
    },
  },
  created () {
    this.initWebSocket();
  },

  watch: {
    satePage: {
      handler (val) {
        if (!val || !this.websocket.obj) {
          return
        }
        console.log(val);
        this.websocket_send(JSON.stringify({ "params": JSON.stringify(val), "type": "changeParam" }))
      },
      immediate: true
    },
    tableMapList: {
      handler (val) {
        if (!val) {
          return
        }

        this.contentList = val
        val.forEach((element, index) => {
          this.paramIdBParamMap[element.id] = this.contentList[index]
        });
        // console.log(this.paramIdBParamMap);
      },
      immediate: true
    }
  },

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
.echartsCotainer {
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