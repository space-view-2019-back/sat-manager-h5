<template>
  <div>
    <div class="header">
      <ConstellationHeader @sendSatelliteId="sendSatelliteId"/>
      <div class="realTimeTelemetry">
        <div class="left">
          <p>实时遥测速览</p>
        </div>
        <div class="right">
          <u-table :data="tableData"
                   beautifyTable
                   highlight-current-row
                   inverse-current-row
                   header-drag-style
                   :border="true">
            <u-table-column prop="name"
                            :borderLine="false"
                            label="名字">
            </u-table-column>
            <u-table-column prop="sex"
                            :borderLine="false"
                            label="性别">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="操作">
              <el-button type="text">订阅</el-button>
              <el-button type="text">编辑</el-button>
            </u-table-column>
          </u-table>
        </div>
        <div class="progress">
          <p>
            实时遥测进度及帧质量</p>

        </div>
        <div class="right">
          <div id="myChartSheet"
               ref="myChartSheet"
               style="width:600px;height:190px"></div>
        </div>
      </div>
    </div>
    <!-- 底部三列表格 -->
    <div class="bottom">
      <!-- 左侧指令选择 -->
      <div class="insChose">
        <el-card class="box-card">
          <div class="container">
            <div class="leftList">
              <ul>
                <li v-for="(item,index) in Object.keys(parameterList)"
                    :key="index"
                    @click="getCurrentIns(item,index)"
                    :class="{active:activeTrue===index}">
                  <p>{{ item }}</p>
                </li>
              </ul>
            </div>
            <div class="line"></div>
            <div class="rightList">
              <div class="rightHeader">
                <span>指令查询:</span>
                <el-input placeholder="请输入"></el-input>
                <el-button size="small"
                           type="primary">搜索
                </el-button>
              </div>
              <el-divider></el-divider>
              <div class="rightBottom">
                <el-table :data="insList"
                          @row-dblclick="handleClick"
                >
                  <el-table-column prop="code"
                                   label="指令代号"
                                   width="100"
                  >
                  </el-table-column>
                  <el-table-column prop="name"
                                   label="指令名称"
                                   width="180"
                  >
                  </el-table-column>
                  <el-table-column prop="content"
                                   label="指令数据">
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      <!-- 快速指令序列 -->
      <div class="fastCommand">
        <el-card class="box-card">
          <div class="card_header">
            <span>快速指令序列</span>
            <el-select v-model="value" placeholder="请选择">
              <el-option
                v-for="item in options"
                :key="item.id"
                :label="item.label"
                :value="item.label"
              >
                <el-tooltip class="item" effect="dark" :content="item.explaination" placement="top">
                  <span>{{ item.label }}</span>
                </el-tooltip>
              </el-option>
            </el-select>
          </div>
          <div class="card_bottom">

            <u-table :data="fastSequenceList"
                     beautifyTable
                     highlight-current-row
                     inverse-current-row
                     header-drag-style
                     :border="true">
              <u-table-column type="index"
                              label="序号"
                              :borderLine="false">
              </u-table-column>
              <u-table-column prop="code"
                              label="指令代号"
                              :borderLine="false">
              </u-table-column>
              <u-table-column prop="name"
                              :borderLine="false"
                              label="指令名称">
              </u-table-column>
              <u-table-column prop="content"
                              :borderLine="false"
                              :resizable="false"
                              label="指令数据">
              </u-table-column>
            </u-table>

          </div>
          <div class="card_queue">
            <span class="option">队列选项:</span>
            <el-radio v-model="radio"
                      label="1">插入队列当前位置
            </el-radio>
            <el-radio v-model="radio"
                      label="2">追加至当前队列
            </el-radio>
          </div>
          <div class="operation">
            <el-button size="mini" slot="reference" @click="dialogVisible=true">保存为快速序列</el-button>
            <el-button size="mini" @click="setEmpty">置空</el-button>
            <el-button size="mini"
                       type="primary"
                       @click="insertIns()"
                       v-loading.fullscreen.lock="fullscreenLoading">发送
            </el-button>
          </div>
        </el-card>

      </div>
      <!-- 指令队列进度 -->
      <div class="queueInstruction">
        <el-card class="box-card">
          <div style="height: 490px;overflow:auto">
            <div class="head">
              <p>指令队列进度</p>
              <div>
                <el-button size="mini"
                           v-if="isShow"
                           @click="suspendInsSending">暂停
                </el-button>
                <el-button size="mini"
                           v-else
                           @click="resumeInsSending">开始
                </el-button>
                <el-button size="mini" @click="stopInsSending">终止</el-button>
              </div>
            </div>
            <div>
              <SendTimeLine :isShow="isShow"></SendTimeLine>
            </div>
          </div>
        </el-card>
      </div>
    </div>
    <div>
      <el-dialog
        title="输入指令组名称及描述"
        :visible="dialogVisible"
        width="50%">
        <el-form ref="form" :model="formTableList" label-width="90px">
          <el-form-item label="指令组名称">
            <el-input v-model="formTableList.insTableName"></el-input>
          </el-form-item>
          <el-form-item label="指令组描述">
            <el-input type="textarea" v-model="formTableList.insTabledesc" maxlength="200"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveFastSeq">确 定</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>
<script>

import * as echarts from 'echarts'
import ConstellationHeader from 'components/ConstellationHeader'
import SendTimeLine from './components/sendTimeLine'
import SendCommand from 'api/sendCommand'
import subscribe from 'api/sat-user/subscribe.js'
import telemetryFrame from 'api/sat-telemetry/telemetryFrame'
import satellite from 'api/sat-information/satellite'
import dateUtil from 'utils/dateUtil'

export default {
  components: {
    ConstellationHeader,
    SendTimeLine
  },
  data () {
    return {
      formTableList: {
        insTableName: '',
        insTabledesc: ''
      }, // 弹窗表单
      dialogVisible: false, // 弹窗显示
      satelliteId: 1,
      isTurn: false, // 头部显示
      tableData: [], // 快速指令列表
      fastSequenceList: [], // 快速指令列表
      value: '', // 快速队列序列选择
      options: null, // 快速队列列表
      radio: '1', // 队列选项
      isShow: true, // 指令队列进度暂停或开始
      fullscreenLoading: false, // 点击发送快速指令遮罩层
      parameterList: {}, // 底部选择指令
      activeTrue: 0, // 指令选项
      insList: [], // 已选择指令列表
      /* WebSocket */
      websocket: {
        progressWebsocket: null,
        heartbeatIntervalId: null
      },
      paramIdParamMap: {},
      searchTimeRange: [] // 当前卫星过境时间  获取当前时间
    }
  },
  methods: {
    // 实时遥测进度柱状图
    drawLine () {
      let myChart = echarts.init(document.getElementById('myChartSheet'))
      myChart.setOption({
        color: ['#1890FF'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data: [],
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '直接访问',
            type: 'bar',
            barWidth: '60%',
            data: []
          }
        ]
      })
    },
    changeListMeb (val) {
      console.log(val)
    },
    // 查询快速序列列表
    async querySequenceList () {
      let res = await SendCommand.querySequenceList(this.satelliteId)
      this.options = res.data.info
      console.log(this.options[0].label)
    },
    // 左侧指令列表点击
    handleClick (tab) {
      this.fastSequenceList.push(tab)
    },
    // 获取卫星指令
    async queryInstruction () {
      let res = await SendCommand.queryInstruction()
      console.log(res)
    },
    // 遥感参数查询

    // 暂停发送指令
    async suspendInsSending () {
      let res = await SendCommand.suspendInsSending(this.satelliteId)
      if (res.status) {
        this.isShow = !this.isShow
      } else {
        this.$message.error('暂停失败')
      }
    },
    // 开始发送指令
    async resumeInsSending () {
      let res = await SendCommand.resumeInsSending(this.satelliteId)
      if (res.status) {
        this.isShow = !this.isShow
      } else {
        this.$message.error('发送指令失败')
      }
    },
    // 终止发送指令
    async stopInsSending () {
      let res = await SendCommand.stopInsSending(this.satelliteId)
      if (res.status) {
      } else {
        this.$message.error('终止失败')
      }
    },
    // 根据卫星ID获取指令组
    async queryInstructionGroupBySatelliteId () {
      let res = await SendCommand.queryInstructionGroupBySatelliteId(this.satelliteId)
      let result = res.data
      if (result.status) {
        this.parameterList = result.info
        this.insList = Object.values(this.parameterList)[0]
      } else {
        this.$message.error('获取指令组失败')
      }
    },
    // 点击获取当前指令组下指令
    getCurrentIns (item, index) {
      this.activeTrue = index
      this.insList = this.parameterList[item]
    },
    // 插入指令到指令队列
    async insertIns () {
      // 判断是暂停还是开始状态 暂停中可以发送
      if (this.isShow && this.fastSequenceList !== []) {
        let res = await SendCommand.insertIns(this.satelliteId, this.fastSequenceList).catch(() => {
        })
      } else {
        this.$message.error('当前队列进行中，请暂停后发送')
      }
    },
    // 置空数据
    setEmpty () {
      this.fastSequenceList = []
    },
    // 获取卫星id
    sendSatelliteId (data) {
      this.satelliteId = data
    },
    // 保存快速序列
    async saveFastSeq () {
      this.dialogVisible = false
      if (this.fastSequenceList.length > 0) {
        let insList = []
        this.fastSequenceList.map(item => {
          insList.push(item.id)
        })
        await subscribe.addQuickSequence(insList, this.satelliteId)
          .then(res => {
            if (res.data.status) {
              this.setEmpty()
            }
          })
      } else {
        this.$message('当前没有选中任何指令')
      }
    },
    /**
     * 初始化WebSocket
     */
    initWebSocket () {
      if (this.websocket.progressWebsocket) {
        this.websocket.progressWebsocket.close()
        this.websocket.progressWebsocket = undefined
      }
      const uuid = this.$fun.getUUID()
      let serverPath = this.$var.baseUrl.satManager
      if (serverPath.includes('://')) {
        serverPath = serverPath.substring(serverPath.indexOf('://') + 3)
      }
      const url = 'ws://' + serverPath + '/sat-information/infoWebSocket/' + uuid
      this.websocket.progressWebsocket = new WebSocket(url, 'chat')
      this.websocket.progressWebsocket.onmessage = this.onProgressWSMessage
      this.websocket.progressWebsocket.onopen = this.onProgressWSOpen
      this.websocket.progressWebsocket.onerror = this.onProgressWSError
      this.websocket.progressWebsocket.onclose = this.onProgressWSClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onProgressWSOpen () {
      this.$toastUtil.showNotification('提示', '与服务器连接成功，指令发送显示正常', 'success', 800)
      this.startWebSocketHeartBeat()
    },
    /**
     * 连接建立失败重连
     */
    onProgressWSError () {
      this.$toastUtil.showNotification('错误', 'WebSocket断开连接，指令发送显示异常！')
      setTimeout(() => {
        this.initWebSocket()
      }, 3000)
    },
    /**
     * 数据接收
     */
    onProgressWSMessage (e) {
      this.handleProgressWSMessage(e.data)
    },
    /**
     * 断开连接
     */
    onProgressWSClose () {
      this.stopWebSocketHeartBeat()
    },
    /**
     * 数据发送
     */
    sendWSMessage (wsObj, message) {
      wsObj.send(message)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWebSocketHeartBeat () {
      this.websocket.heartbeatIntervalId = setInterval(() => {
        this.sendWSMessage(JSON.stringify({ type: 'heart' }))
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
    handleProgressWSMessage (data) {
      data = this.$objectUtil.isJsonString(data)
      if (!data) {
        return
      }
      console.log(data)
    },
    // 获取刷新页面后遥测帧数据
    async telemetryFrameQuery () {
      this.searchTimeRange.push(dateUtil.getNowTime())
      let res = await telemetryFrame.telemetryFrameQuery(this.satelliteId, 2, this.searchTimeRange)
      console.log(res)
    },
    // 获取当前卫星过境时间
    async telemetryPlan () {
      let res = await satellite.telemetryPlan(this.satelliteId)
      if (res.data.info) {
        this.searchTimeRange.push(res.data.info)
      }
    }

  },
  mounted () {
    this.drawLine()
  },
  created () {
    // this.queryInstruction()
    // this.queryInsGroupBySatId()
    this.queryInstructionGroupBySatelliteId()
    this.initWebSocket()
    this.querySequenceList()
    this.telemetryPlan()
    this.telemetryFrameQuery()
  },
  watch: {
    value: {
      handler (val) {
        this.options.map(item => {
          let key = item.label
          if (val === key) {
            this.fastSequenceList = item.instructionList
          }
        })
      },
      immediate: false
    }
  }

}
</script>
<style lang="less" scoped>
.header {
  width: 100%;
  height: 313px;

  .realTimeTelemetry {
    width: 100%;
    border: 1px solid #eaeaea;
    display: flex;
    height: 190px;
    border-top: none;

    .left {
      min-width: 100px;
      min-height: 190px;
      background-color: rgb(240, 243, 246);
      display: flex;
      align-items: center;
      justify-content: center;

      p {
        width: 80%;
        font-weight: 600;
      }
    }

    .right {
      height: 190px;
      overflow-y: auto;
      width: 50%;
    }

    .progress {
      min-width: 160px;
      min-height: 190px;
      background-color: rgb(240, 243, 246);
      display: flex;
      align-items: center;
      justify-content: center;

      p {
        width: 90%;
        font-weight: 600;
      }

      .right {
        width: auto;
      }
    }
  }
}

.bottom {
  width: 100%;
  height: 100%;
  display: flex;
  margin-top: 10px;
  //左侧指令选择列表
  .insChose {
    width: 36.8%;

    .box-card {
      min-height: 57vh;

      /deep/ .el-card__body {
        padding: 0;
      }

      .container {
        display: flex;

        .leftList {
          ul {
            height: 57vh;
            overflow-y: auto;

            li {
              min-width: 120px;
              height: 50px;
              text-align: center;
              line-height: 50px;
              color: rgb(46, 45, 45);
              border-bottom: 1px solid #2e2d2d17;
            }

            .active {
              color: #409eff;
              background: #ecf5ff;
              border-left: 3px solid #3a8ee6;
            }
          }

        }

        .rightList {
          flex: 1;

          .rightHeader {
            display: flex;
            justify-content: space-around;
            width: 100%;
            height: 60px;
            align-items: center;

            /deep/ .el-input {
              width: 220px;
              height: 32px;
              line-height: 32px;
            }

            /deep/ .el-input__inner {
              height: 32px;
              line-height: 32px;
            }
          }

          /deep/ .el-divider--horizontal {
            margin: 0;
          }

          .rightBottom {
            margin-top: 7px;
            height: auto;
            overflow-y: auto;
            max-height: 50vh;
          }
        }

        .line {
          width: 2px;
          background-color: #d6d6d6;
          height: 57vh;
        }
      }
    }
  }

  //快速指令序列
  .fastCommand {
    width: 38%;

    .box-card {
      width: 100%;
      min-height: 57vh;
      margin-left: 7px;

      .card_header {
        span {
          margin-right: 10px;
        }

        /deep/ .el-input__inner {
          height: 32px;
          line-height: 32px;
        }

        /deep/ .el-select .el-input .el-select__caret {
          line-height: 32px;
        }
      }

      .card_bottom {
        margin-top: 10px;
        height: 40vh;
        overflow-y: auto;
      }

      .card_queue {
        margin-top: 15px;
        margin-bottom: 20px;

        .option {
          margin-right: 20px;
        }
      }

      .operation {
        float: right;
      }
    }
  }

  //指令队列进度
  .queueInstruction {
    width: 25%;
    margin-left: 10px;

    .box-card {
      width: 100%;
      min-height: 57vh;

      .head {
        width: 100%;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
  }
}
</style>
