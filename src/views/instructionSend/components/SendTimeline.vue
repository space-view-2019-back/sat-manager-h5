<!-- 指令选择框组件 -->
<template>
  <div class="send-time-line__main-container">
    <el-card shadow="never" :body-style="{padding:'0px'}">
      <div class="send-time-line__operation-container">
        <p>指令队列进度</p>
        <div v-if="permissions.includes(`${menu.id}:manage`)">
          <el-button v-if="queueStatus===1" type="plain" size="mini" @click="onSendStart">继续</el-button>
          <el-button v-if="queueStatus===2" type="plain" size="mini" @click="onSendPause">暂停</el-button>
          <!--<el-button  :disabled="queueStatus===0||queueStatus===3" type="plain" size="mini" @click="onSendFinish">停止</el-button>-->
        </div>
      </div>

      <div class="send-time-line__time-line-container">
        <el-timeline>
          <el-timeline-item v-for="item in insTimeline.data" :key="item.id"
                            :timestamp="item.updateTime?item.updateTime:'...'" placement="top"
                            :color="getColorByStatus(item.sendStatus)">
            <i v-if="item.sendStatus===0 && queueStatus!==0" class="el-icon-circle-close"
               @click="onRemoveIns(item.id)"/>
            <i v-else class="el-icon-remove-outline" style="cursor: default"/>
            <p v-html="`${item.description}<span style='color:green'>(发送次数${item.resendCount})</span>`"/>
            <div v-if="[0,43].indexOf(item.sendStatus)===-1">
              <!-- 指令前判 -->
              <div v-if="item.judgeLog && item.judgeLog.beforJudge"
                   class="send-time-line__judge-container">
                <p>指令前判：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.beforJudge" :key="index">
                    <span :style="{color:judgeItem.judgeStatus===2?'#e60000':'unset'}" v-html="judgeItem.description"/>
                    <!-- 0"处理中" 1"处理成功" 2"处理失败" -->
                      <i :class="{ 'el-icon-loading': judgeItem.judgeStatus===0
                        ,'el-icon-circle-check': judgeItem.judgeStatus===1
                        ,'el-icon-circle-close': judgeItem.judgeStatus===2}"/>
                  </span>
                </div>
              </div>
              <!--  指令发送 -->
              <div v-if="item.judgeLog && item.judgeLog.sendStation"
                   class="send-time-line__judge-container">
                <p>指令发送：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.sendStation" :key="index">
                    <span :style="{color:judgeItem.judgeStatus===2?'#e60000':'unset'}" v-html="judgeItem.description"/>
                      <i :class="{ 'el-icon-loading': judgeItem.judgeStatus===0
                        ,'el-icon-circle-check': judgeItem.judgeStatus===1
                        ,'el-icon-circle-close': judgeItem.judgeStatus===2}"/>
                  </span>
                </div>
              </div>
              <div v-if="item.judgeLog && item.judgeLog.afterJudge"
                   class="send-time-line__judge-container">
                <p>指令后判：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.afterJudge" :key="index">
                    <span :style="{color:judgeItem.judgeStatus===2?'#e60000':'unset'}" v-html="judgeItem.description"/>
                      <i :class="{ 'el-icon-loading': judgeItem.judgeStatus===0
                        ,'el-icon-circle-check': judgeItem.judgeStatus===1
                        ,'el-icon-circle-close': judgeItem.judgeStatus===2}"/>
                  </span>
                </div>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>
  </div>
</template>

<script>

import { mapState } from 'vuex'
import store from 'store/store'
import InstructionModel from 'api/sat-instruction/InstructionModel'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      /**
       * 圈次状态
       * 0-中止 1-暂停 2-正常 3-未过境
       */
      queueStatus: 0,
      /**
       * 指令发送状态与实时遥测 WebSocket
       */
      stepWS: {
        obj: null,
        heartBeatIntervalId: null
      },
      /**
       * 指令队列进度数据
       */
      insTimeline: {
        data: []
      }
    }
  },
  created () {
    this.initStepWS()
  },
  methods: {
    /**
     * 用于页面刷新时，恢复页面状态
     */
    getInsList () {
      if (!this.currentPlan.id) {
        return
      }
      InstructionModel.getInsList(this.currentPlan.id)
    },
    /**
     * 初始化Frame WebSocket
     */
    initStepWS () {
      if (this.stepWS.obj) {
        this.stepWS.obj.close()
        this.stepWS.obj = null
      }
      const uuid = this.$fun.getUUID()
      let serverPath = this.$var.baseUrl.satManager
      if (serverPath.includes('://')) {
        serverPath = serverPath.substring(serverPath.indexOf('://') + 3)
      }
      const url = 'wss://' + serverPath + '/sat-information/infoWebSocket/' + uuid
      this.stepWS.obj = new WebSocket(url, 'chat')
      this.stepWS.obj.onopen = this.onStepWSOpen
      this.stepWS.obj.onclose = this.onStepWSClose
      this.stepWS.obj.onerror = this.onStepWSError
      this.stepWS.obj.onmessage = this.onStepWSMessage
    },
    /**
     * 连接建立之后执行回调函数
     */
    onStepWSOpen () {
      this.$toastUtil.showNotification('提示', '与服务器连接成功，遥测帧显示正常', 'success', 800)
      this.startStepWSHeartBeat()
    },
    /**
     * 连接建立失败重连
     */
    onStepWSError () {
      this.$toastUtil.showNotification('错误', 'WebSocket断开连接，指令发送显示异常！')
      setTimeout(() => {
        this.initStepWS()
      }, 3000)
    },
    /**
     * 数据接收
     */
    onStepWSMessage (e) {
      this.handleStepWSMessage(e.data)
    },
    /**
     * 断开连接
     */
    onStepWSClose () {
      this.stopStepWSHeartBeat()
    },
    /**
     * 数据发送
     */
    sendStepWSMessage (message) {
      this.stepWS.obj.send(message)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startStepWSHeartBeat () {
      this.stepWS.heartBeatIntervalId = setInterval(() => {
        this.sendStepWSMessage(JSON.stringify({ type: 'heart' }))
      }, 3000)
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopStepWSHeartBeat () {
      if (this.stepWS.heartbeatIntervalId) {
        clearInterval(this.stepWS.heartbeatIntervalId)
        this.stepWS.heartbeatIntervalId = null
      }
    },
    /**
     * 接受到的后端数据处理
     */
    handleStepWSMessage (data) {
      data = this.$objectUtil.isJsonString(data)
      if (!data) {
        return
      }
      /* 获取当前圈次指令发送状态 */
      this.queueStatus = data.queueStatus
      store.commit('instructionSend/SET_QUEUE_STATUS', this.queueStatus)

      /* 给指令队列进度Table赋值 */
      this.insTimeline.data = data.messageList
      /* 实时判读遥测速览Table赋值 */
      let currentData = this.insTimeline.data.find(item => {
        return !!item.paramData && item.paramData.length
      })
      if (currentData) {
        store.commit('instructionSend/SET_JUDGE_PARAM_DATA', currentData.paramData)
      }
    },
    /**
     * 指令发送继续
     */
    async onSendStart () {
      this.$EventBus.$emit('refreshSelectedInsTable')
      await InstructionModel.resumeInsSending(this.currentPlan.id)
      this.queueStatus = 2
    },
    /**
     * 指令发送暂停
     */
    async onSendPause () {
      this.$EventBus.$emit('refreshSelectedInsTable')
      await InstructionModel.suspendInsSending(this.currentPlan.id)
      this.queueStatus = 1
    },
    /**
     * 指令发送中止
     */
    async onSendFinish () {
      await InstructionModel.stopInsSending(this.currentPlan.id)
      this.queueStatus = 0
    },
    /**
     * 删除指令
     */
    async onRemoveIns (insId) {
      /* 暂停圈次 */
      let suspendPromise = await InstructionModel.suspendInsSending(this.currentPlan.id)
      if (!suspendPromise.data.status) {
        return
      }

      /* 删除指令 */
      let promise = await InstructionModel.removeIns(this.currentPlan.id, insId)
      if (promise.data.status) {
        /* 指令删除成功 */
        this.$toastUtil.showMessage('指令删除成功！', 'success')
        let index = this.insTimeline.data.findIndex(item => {
          return item.id === insId
        })
        this.insTimeline.data.splice(index, 1)
      }
    }
  },
  computed: {
    ...mapState({
      currentPlan: state => state.instructionSend.currentPlan
    }),
    getColorByStatus () {
      return function (status) {
        if ([0, 43].indexOf(status) === -1) {
          return 'rgb(56,160,255)'
        }
        return 'rgb(255,255,255)'
      }
    }
  },
  watch: {
    currentPlan (newVal, oldVal) {
      if (!newVal) {
        /* 无对应圈次清空数据 */
        this.insTimeline.data = []
        this.queueStatus = 0
        return
      }

      let planId = newVal.id
      /* 通知后端页面订阅卫星 */
      let connectKey = {
        type: 'instruction',
        params: planId
      }
      this.sendStepWSMessage(JSON.stringify(connectKey))

      /* !!!!!!!!!!!!!测试数据 */
      // let testData = '[{"id":"1","description":"256 程控指令块（顺序回放数传-精河站-1,起始时间：2021-04-28 00:23:07）","sendStatus":12,"updateTime":"2021-05-20 16:04:29","queueStatus":2,"judgeLog":{"beforJudge":[{"id":"1352055691396911104","description":"YY005 >>B7：测控A载波锁定状态(锁定)","sendStatus":2,"updateTime":"2021-05-20 16:04:14","queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055729363750912","description":"YY006 >>B6：测控A遥控副载波锁定状态(锁定)","sendStatus":2,"updateTime":"2021-05-20 16:04:21","queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055684765716480","description":"YY013 >>B7：测控A接收本振锁定状态(锁定)","sendStatus":2,"updateTime":"2021-05-20 16:04:29","queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055722996797440","description":"YY014 >>B6：测控A发射本振锁定状态","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055938353336320","description":"YY021 >>B7：测控B载波锁定状态","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055711537958912","description":"YY022 >>B6：测控B遥控副载波锁定状态","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055668416319488","description":"YY029 >>B7：测控B接收本振锁定状态","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055707226214400","description":"YY030 >>B6：测控B发射本振锁定状态","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null}],"sendStation":[{"id":"1","description":"指令发往地面站","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null}],"afterJudge":[{"id":"1352055668617646080","description":"XS014 B7~B5:上注指令结果","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055708635500544","description":"XS012 上注指令接收计数","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"1352055729044983808","description":"XS022 B14~B12：程控上注标志","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null}]},"paramData":[{"paraCode":"YY005","paraName":">>B7：测控A载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055691396911104"},{"paraCode":"YY006","paraName":">>B6：测控A遥控副载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055729363750912"},{"paraCode":"YY013","paraName":">>B7：测控A接收本振锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:41:10","insertTime":"2021-05-20 16:04:20","paramId":"1352055684765716480"},{"paraCode":"YY005","paraName":">>B7：测控A载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055691396911104"},{"paraCode":"YY006","paraName":">>B6：测控A遥控副载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055729363750912"},{"paraCode":"YY013","paraName":">>B7：测控A接收本振锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:41:10","insertTime":"2021-05-20 16:04:20","paramId":"1352055684765716480"},{"paraCode":"YY005","paraName":">>B7：测控A载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055691396911104"},{"paraCode":"YY006","paraName":">>B6：测控A遥控副载波锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:43:18","insertTime":"2021-05-20 16:02:02","paramId":"1352055729363750912"},{"paraCode":"YY013","paraName":">>B7：测控A接收本振锁定状态","rawValue":"01","paramValue":1,"paramValueDetail":"1-锁定","satelliteTime":"2021-04-27 22:41:10","insertTime":"2021-05-20 16:04:20","paramId":"1352055684765716480"}]},{"id":"2","description":"256 数据块1--程控指令块1(起始时间：2021/04/28 02:26:14）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"3","description":"256 数据块2--程控数据块2(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 02:26:14）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"4","description":"256 数据块1--程控指令块3(起始时间：2021/04/28 03:55:54）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"5","description":"256 数据块2--程控数据块4(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 03:55:54）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"6","description":"256 数据块1--程控指令块5(起始时间：2021/04/28 05:37:53）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"7","description":"256 数据块2--程控数据块6(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 05:37:53）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"8","description":"256 数据块1--程控指令块7(起始时间：2021/04/28 07:04:03）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"9","description":"256 数据块2--程控数据块8(视频成像指令模板，起始时间：2021/04/28 07:04:03）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"10","description":"256 数据块1--程控指令块9(起始时间：2021/04/28 08:37:46）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"11","description":"256 数据块2--程控数据块10(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 08:37:46）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"12","description":"256 程控指令块（顺序回放数传-七台河站-1,起始时间：2021-04-28 10:12:12）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"13","description":"256 数据块1--程控指令块11(起始时间：2021/04/28 11:57:33）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"14","description":"256 数据块2--程控数据块12(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 11:57:33）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"15","description":"256 程控指令块（视频回放数传-精河站-1,起始时间：2021-04-28 13:22:31）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"16","description":"256 数据块1--程控指令块13(起始时间：2021/04/28 14:55:25）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"17","description":"256 数据块2--程控数据块14(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 14:55:25）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"18","description":"256 数据块1--程控指令块15(起始时间：2021/04/28 16:41:52）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"19","description":"256 数据块2--程控数据块16(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 16:41:52）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"20","description":"256 数据块1--程控指令块17(起始时间：2021/04/28 18:18:13）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"21","description":"256 数据块2--程控数据块18(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 18:18:13）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"22","description":"256 数据块1--程控指令块19(起始时间：2021/04/28 19:44:13）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"23","description":"256 数据块2--程控数据块20(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 19:44:13）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"24","description":"256 数据块1--程控指令块21(起始时间：2021/04/28 21:32:02）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"25","description":"256 数据块2--程控数据块22(凝视成像存储不下传（图像）指令模板，起始时间：2021/04/28 21:32:02）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null},{"id":"26","description":"256 程控指令块（顺序回放数传-郑州站,起始时间：2021-04-28 22:23:12）","sendStatus":0,"updateTime":null,"queueStatus":2,"judgeLog":null,"paramData":null}]'
      // this.handleStepWSMessage(testData)

      /* 获取页面指令进度与实时判读遥测数据 */
      this.getInsList()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.send-time-line {
  &__main-container {
    height: 100%;

    .el-card, .el-card__body {
      height: 100%;
    }

    .send-time-line {
      /* 指令进度操作框 */
      &__operation-container {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 10%;
        padding: 0 4% 0 4%;

        p {
          font-size: 16px;
          font-weight: bold;
          color: #5A5A5A;
        }
      }

      /* 指令进度Timeline */
      &__time-line-container {
        padding: 0 4% 2% 4%;
        height: 88%;
        overflow-y: scroll;

        .el-timeline-item {
          padding: 0 0 2% 0;
          position: relative;

          /* 删除队列指令按钮 */
          .el-timeline-item__content > i:nth-of-type(1) {
            position: absolute;
            left: -2px;
            top: 2px;
            color: lightslategray;
            cursor: pointer;
          }
        }

        .el-timeline-item__content {
          /* 指令描述 */
          & > p {
            font-size: 13px;
            color: saddlebrown;
          }

          /* 指令判断状态 */
          & > div {
            font-size: 12px;
            color: gray;
          }
        }

        /* 判断内容详情框 */
        .send-time-line__judge-container {
          display: flex;

          p {
            font-weight: bold;
            width: 17%;
          }

          div {
            width: 73%;

            & > span {
              display: flex;
              justify-content: space-between;

              .el-icon-loading {
                height: 11px;
                width: 12px;
              }
            }
          }
        }
      }

    }
  }
}
</style>
