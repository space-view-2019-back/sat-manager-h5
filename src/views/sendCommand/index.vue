<template>
  <div>
    <div class="header">
      <PublicHeader></PublicHeader>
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
      <div class="putItAway">
        <div class="icon">
          <i class="el-icon-arrow-up"
             :class="isTurn?'el-icon-arrow-down':'el-icon-arrow-up'"
             @click="isTurn = !isTurn"></i>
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
            <div class="lineType"></div>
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
            <el-select v-model="value"
                       placeholder="请选择">
              <el-option-group v-for="group in options"
                               :key="group.label"
                               :label="group.label">
                <el-option v-for="item in group.options"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-option-group>
            </el-select>
          </div>
          <div class="card_bottom">

            <u-table :data="tableData"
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
                              :borderLine="false"
              width="80">
              </u-table-column>
              <u-table-column prop="name"
                              :borderLine="false"
                              label="指令名称"
              width="250">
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
            <el-radio v-model="insertType"
                      label="1">插入队列当前位置
            </el-radio>
            <el-radio v-model="insertType"
                      label="2">追加至当前队列
            </el-radio>
          </div>
          <div class="operation">
            <el-button size="mini">保存为快速序列</el-button>
            <el-button size="mini"
                       type="primary"
                       @click="emptyInsert">置空
            </el-button>
            <el-button size="mini"
                       type="primary"
                       @click="insertIns"
                       v-loading.fullscreen.lock="fullscreenLoading"
                       :disabled="defInsert">发送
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
                           @click="suspendInsSending"
                           :disabled="suspendIns">暂停
                </el-button>
                <el-button size="mini"
                           v-else
                           @click="resumeInsSending">开始
                </el-button>
                <el-button size="mini" @click="stopInsSending">终止</el-button>
              </div>
            </div>
            <div>
              <div class="block">
                <!-- 页面右下角时间线-->
                <Timeline>
                  <TimelineItem v-for="(item,index) in activities" :key="index"
                                :color="item.sendStatus ===41?'blue':item.sendStatus ===32?'blue':'grey'">
                    <Icon
                      :type="item.sendStatus=== 41 ?'md-radio-button-off':item.sendStatus ===32?'md-radio-button-off':'ios-close-circle-outline'"
                      slot="dot"/>
                    <div v-if="item.sendStatus === 41">
                      <p class="title">{{ item.updateTime }}</p>
                      <p>{{ item.description }}</p>
                    </div>
                    <!--  删除元素-->
                    <div v-else-if="item.sendStatus ===0" class="deleteParentDom">
                      <p @click="deleteInsCom(item)" class="deleteDom">删除</p>
                      <p>{{ item.description }}</p>
                    </div>
                    <div v-else-if="item.sendStatus === 32">
                      <p class="">{{ item.description }}</p>
                      <div class="prejudgment">
                        <div class="prejudgement-title">指令前判：</div>
                        <div class="prejudgement-content"><span>{{ item.description }}</span>
                          <Icon type="ios-loading" style="margin-left:5px;animation:rotating 1.2s linear infinite "
                                color="blue"/>
                          <br/>
                        </div>
                      </div>
                      <p class="prejudgment">
                        指令发送:
                        <span>{{ item.description }}</span>
                        <Icon type="md-checkmark" style="margin-left:5px "/>
                      </p>
                      <p class="prejudgment">
                        指令后判:
                        <span>{{ item.description }}</span>
                        <Icon type="md-checkmark" style="margin-left:5px "/>
                      </p>
                    </div>
                    <div v-else>
                      <p>{{ item.description }}</p>
                    </div>
                  </TimelineItem>
                </Timeline>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>
<script>
/**
 * 指令发送页面
 */
import * as echarts from 'echarts'
import PublicHeader from 'components/PublicHeader'
import SendCommand from 'api/sendCommand'
// import vuedraggable from 'vuedraggable'

export default {
  components: {
    PublicHeader
    // vuedraggable
  },
  data () {
    return {
      isTurn: false, // 头部显示
      tableData: [], // 快速指令列表
      value: '', // 快速队列序列选择
      options: [{
        label: '热门城市',
        options: [{
          value: 'Shanghai',
          label: '上海'
        }, {
          value: 'Beijing',
          label: '北京'
        }]
      }, {
        label: '城市名',
        options: [{
          value: 'Chengdu',
          label: '成都'
        }, {
          value: 'Shenzhen',
          label: '深圳'
        }, {
          value: 'Guangzhou',
          label: '广州'
        }, {
          value: 'Dalian',
          label: '大连'
        }]
      }], // 快速队列列表
      insertType: '2', // 队列选项
      isShow: false, // 指令队列进度暂停或开始
      fullscreenLoading: false, // 点击发送快速指令遮罩层
      parameterList: {}, // 底部选择指令
      activeTrue: 0, // 指令选项
      insList: [], // 已选择指令列表
      defInsert: false, // 禁止发送点击
      suspendIns: false, // 禁止暂停点击
      activities: null, // 指令队列
      /* WebSocket */
      websocket: {
        obj: null,
        heartbeatIntervalId: null
      }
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
            data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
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
            data: [10, 52, 200, 334, 390, 330, 220]
          }
        ]
      })
    },
    // 左侧指令列表点击
    handleClick (tab) {
      this.tableData.push(tab)
    },
    // 获取卫星指令
    async queryInstruction () {
      let res = await SendCommand.queryInstruction()
      console.log(res)
    },
    // 遥感参数查询
    async paramData () {
      let res = await SendCommand.paramData()
      console.log(res)
    },
    // 暂停发送指令
    async suspendInsSending (satelliteId) {
      let res = await SendCommand.suspendInsSending(1)
      if (res.status) {
        this.$message({
          message: '暂停成功',
          type: 'success'
        })
        this.defInsert = false
        this.isShow = !this.isShow
      } else {
        this.$message.error('暂停失败')
      }
    },
    // 开始发送指令
    async resumeInsSending (satelliteId) {
      let res = await SendCommand.resumeInsSending(1)
      if (res.status) {
        this.initWebSocket()
        this.$message({
          message: '重新开始发送',
          type: 'success'
        })
        this.defInsert = true
        this.isShow = !this.isShow
      } else {
        this.$message.error('重新开始失败')
      }
    },
    // 终止发送指令
    async stopInsSending (satelliteId) {
      let res = await SendCommand.stopInsSending(1)
      if (res.status) {
        this.$message({
          message: '成功终止发送',
          type: 'success'
        })
        this.defInsert = true
        this.suspendIns = true
        this.stopWebSocketHeartBeat()
      } else {
        this.$message.error('终止失败')
      }
    },
    // 根据卫星ID获取指令组
    async queryInstructionGroupBySatelliteId (satelliteId) {
      let res = await SendCommand.queryInstructionGroupBySatelliteId(1)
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
      // this.tableData
      if (this.tableData.length !== 0) {
        let conTableData = JSON.stringify(this.tableData)
        let res = await SendCommand.insertIns(1, this.insertIns, conTableData)
        if (res.data.status) {
          this.$message({
            message: '发送指令成功',
            type: 'success'
          })
        }
      } else {
        this.$message.error('当前未选取指令,请获取后重新发送')
      }
    },
    // 获取指令发送队列
    async getInsList () {
      let res = await SendCommand.getInsList(1)
      this.activities = res.data.info.queueData
    },
    // 删除指令
    async deleteInsCom (item) {
      let id = item.id
      let res = await SendCommand.removeIns(1, id)
      if (res.status) {
        this.$message({
          message: '删除成功',
          type: 'success'
        })
        await this.getInsList()
      } else {
        this.$message.error('删除失败')
      }
    },
    // 置空快速指令队列
    emptyInsert () {
      this.tableData = []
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
      this.$toastUtil.showNotification('提示', '全局消息推送服务连接成功！', 'success', 800)
      let connectKey = {
        params: '1',
        type: 'instruction'
      }
      this.websocket_send(JSON.stringify(connectKey))
      this.startWebSocketHeartBeat()
    },
    /**
     * 连接建立失败重连
     */
    websocket_onerror () {
      this.$toastUtil.showNotification('错误', '全局消息推送服务断开连接！')
      setTimeout(() => {
        this.initWebSocket()
      }, 3000)
    },
    /**
     * 数据接收
     */
    websocket_onmessage (e) {
      console.log(e)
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
    }
  },
  mounted () {
    this.drawLine()
  },
  created () {
    this.queryInstruction()
    // this.queryInsGroupBySatId()
    this.paramData()
    this.queryInstructionGroupBySatelliteId()
    this.getInsList()
    // 进来让发送按钮置灰
    this.defInsert = true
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
        justify-content: flex-start;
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
        .lineType {
          width: 0.2vw;
          background-color: #d6d6d6;
          height: 57vh;
        }
        .rightList {
          width: 25vw;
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

.title {
  color: rgba(85, 85, 85, 0.647058823529412);
}

.deleteParentDom {
  position: relative;
}

.deleteDom {
  position: absolute;
  left: -1.5vw;
  border-radius: 50%;
  opacity: 0;
  z-index: 1000;
  cursor: pointer;
}

.prejudgment {
  color: rgba(85, 85, 85, 0.647058823529412);
  font-size: 12px;
  width: 70%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.prejudgment {
  display: flex;
}

@keyframes rotating {
  to {
    transform: rotate(0)
  }
  from {
    transform: rotate(360deg)
  }
}
</style>
