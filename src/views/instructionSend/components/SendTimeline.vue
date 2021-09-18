<!-- 指令选择框组件 -->
<template>
  <div class="send-time-line__main-container">
    <el-card shadow="never" :body-style="{padding:'0px'}">
      <div class="send-time-line__operation-container">
        <p>指令队列进度</p>
        <div v-if="permissions.includes(`${menu.id}:manage`)">
          <el-button
            v-if="queueStatus===enums.queueStatus.STOPPED.value"
            size="mini"
            type="plain"
            @click="onSendStart">
            继续
          </el-button>
          <el-button
            v-if="queueStatus===enums.queueStatus.STARTED.value"
            size="mini"
            type="plain"
            @click="onSendPause">
            暂停
          </el-button>
          <!--
          <el-button
            :disabled="[enums.queueStatus.INTERRUPTED.value,enums.queueStatus.NOT_START.value].indexOf(queueStatus)!==-1"
            size="mini"
            type="plain"
            @click="onSendFinish">
            停止
          </el-button>
          -->
        </div>
      </div>

      <div class="send-time-line__time-line-container">
        <el-timeline>
          <el-timeline-item
            placement="top"
            v-for="item in insTimeline.data"
            :key="item.id"
            :timestamp="item.updateTime?item.updateTime:'...'"
            :color="getColorByStatus(item.sendStatus)"
            :id="getInstructionSendStatusId(item.sendStatus)">

            <!-- 圈次未中止&&指令未开始发送则可以删除 -->
            <i
              v-if="queueStatus!==enums.queueStatus.INTERRUPTED.value &&
              item.sendStatus===enums.queueStatus.HANDLE_WAITING.value"
              class="el-icon-circle-close"
              @click="onRemoveIns(item.id)"/>
            <i
              v-else
              class="el-icon-remove-outline"
              style="cursor: default"/>

            <!-- 指令发送次数 -->
            <p v-html="`${item.description}<span style='color:green'>(发送次数${item.resendCount})</span>`"/>

            <!-- 指令参数判读显示 -->
            <div v-if="item.sendStatus!==enums.sendStatus.HANDLE_WAITING.value">
              <!-- 指令前判 -->
              <div v-if="item.judgeLog && item.judgeLog.beforJudge"
                   class="send-time-line__judge-container">
                <p>指令前判：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.beforJudge" :key="index">
                    <span
                      :style="{color:judgeItem.judgeStatus===enums.judgeStatus.FAIL.value?'#e60000':'unset'}"
                      v-html="judgeItem.description"/>
                      <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"/>
                  </span>
                </div>
              </div>

              <!--  指令发送 -->
              <div v-if="item.judgeLog && item.judgeLog.sendStation"
                   class="send-time-line__judge-container">
                <p>指令发送：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.sendStation" :key="index">
                    <span
                      :style="{color:judgeItem.judgeStatus===enums.judgeStatus.FAIL.value?'#e60000':'unset'}"
                      v-html="judgeItem.description"/>
                      <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"/>
                  </span>
                </div>
              </div>

              <!-- 指令后判 -->
              <div v-if="item.judgeLog && item.judgeLog.afterJudge"
                   class="send-time-line__judge-container">
                <p>指令后判：</p>
                <div>
                  <span v-for="(judgeItem,index) in item.judgeLog.afterJudge" :key="index">
                    <span
                      :style="{color:judgeItem.judgeStatus===enums.judgeStatus.FAIL.value?'#e60000':'unset'}"
                      v-html="judgeItem.description"/>
                      <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"/>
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
import store from 'store/store'
import { mapState } from 'vuex'
import enums from '../enums/enums'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import $ from '_jquery@3.6.0@jquery'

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
      enums: enums,
      isAutoFocus: true, // 否是自动聚焦到当前正发送指令
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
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
  async mounted () {
    this.startAutoFocusOnCurrentIns()
    this.smartSuspendAutoFocus()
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
      const url = `${this.$var.config.enableSecureWSS ? 'wss' : 'ws'}://${this.$var.baseUrl.webSocket}/infoWebSocket/${this.$fun.getUUID()}`
      this.stepWS.obj = new WebSocket(url)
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
    },
    /**
     * 获取指令前判、发送地面站、后判状态显示的样式
     */
    getInstructionJudgeStatusClass (judgeStatus) {
      let classMap = {}
      classMap[this.enums.judgeStatus.JUDGING.value] = 'el-icon-loading'
      classMap[this.enums.judgeStatus.SUCCESS.value] = 'el-icon-circle-check'
      classMap[this.enums.judgeStatus.FAIL.value] = 'el-icon-circle-close'
      return classMap[judgeStatus]
    },
    /**
     * 自动聚焦到当前正发送指令
     */
    startAutoFocusOnCurrentIns () {
      setInterval(() => {
        if (!this.isAutoFocus) {
          return
        }
        const timeLineContainer = $($('.send-time-line__time-line-container')[0])
        let scrollToContainer = timeLineContainer.find('#currentSendingInstruction')
        if (!scrollToContainer.length) {
          return
        }
        /* 自动聚焦 */
        timeLineContainer.animate({
          scrollTop: $(scrollToContainer).offset().top - $(timeLineContainer).offset().top + $(timeLineContainer).scrollTop()
        }, 200)
      }, 1000)
    },
    /**
     * 鼠标滚动发送进度栏时自动暂停
     */
    smartSuspendAutoFocus () {
      document.getElementsByClassName('el-timeline')[0]
        .addEventListener('wheel', () => {
          this.isAutoFocus = false
          if (this.autoFocusTimeoutId) {
            /* 暂停自动聚焦 */
            clearInterval(this.autoFocusTimeoutId)
            this.autoFocusTimeoutId = null
          }
          /* 开始自动聚焦启用计时器 */
          this.autoFocusTimeoutId = setTimeout(() => {
            /* 启用自动聚焦 */
            this.isAutoFocus = true
          }, 3000)
        })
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
    },
    /**
     * 获取各指令发送状态对应的类名
     */
    getInstructionSendStatusId () {
      return function (sendStatus) {
        if (sendStatus === 12) {
          return 'currentSendingInstruction'
        }
        return ''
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
      // setTimeout(() => {
      //   let testData = '{"queueStatus":0,"queueStatusDesc":"卫星出境，指令队列中止..","messageList":[{"id":"1437704318114181121","description":" 17103020指令块_在轨测控模块测控弧段内重启指令块","judgeStatus":null,"updateTime":"2021-09-16 09:17:32","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318114181121","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375426","description":"1700数据块_按文件号回放模式数据块","judgeStatus":null,"updateTime":"2021-09-16 09:17:38","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375426","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375427","description":"1700指令块_按文件号回放模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:17:43","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375427","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375428","description":"1702数据块_目标侧摆角和俯仰角设置数据块","judgeStatus":null,"updateTime":"2021-09-16 09:17:48","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375428","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375429","description":"1702指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:17:53","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375429","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375430","description":"1707数据块_目标侧摆角和俯仰角设置数据块","judgeStatus":null,"updateTime":"2021-09-16 09:17:59","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375430","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318118375431","description":"1707指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:18:04","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318118375431","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569729","description":"1710数据块_目标侧摆角和俯仰角设置数据块","judgeStatus":null,"updateTime":"2021-09-16 09:18:09","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569729","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569730","description":"1710指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:18:15","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569730","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569731","description":"我是发送中测试指令","judgeStatus":null,"updateTime":"2021-09-16 09:18:21","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569731","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":12,"resendCount":1},{"id":"1437704318122569732","description":"1712数据块_按文件号回放模式数据块","judgeStatus":null,"updateTime":"2021-09-16 09:18:27","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569732","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569733","description":"1712指令块_按文件号回放模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:18:33","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569733","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569734","description":"1713指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:18:39","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569734","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318122569735","description":"1716数据块_目标侧摆角和俯仰角设置数据块","judgeStatus":null,"updateTime":"2021-09-16 09:18:45","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318122569735","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318126764033","description":"1716指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:18:51","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318126764033","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318126764034","description":"1722数据块_按文件号回放模式数据块","judgeStatus":null,"updateTime":"2021-09-16 09:18:58","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318126764034","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1437704318126764035","description":"1722指令块_按文件号回放模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:20:21","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318126764035","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数","judgeStatus":2},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":2}]},"paramData":[],"sendStatus":32,"resendCount":6},{"id":"1437704318126764036","description":"1723数据块_目标侧摆角和俯仰角设置数据块","judgeStatus":null,"updateTime":"2021-09-16 09:21:47","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318126764036","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数","judgeStatus":2},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":2}]},"paramData":[],"sendStatus":32,"resendCount":6},{"id":"1437704318126764037","description":"1723指令块_记录模式指令块","judgeStatus":null,"updateTime":"2021-09-16 09:22:01","instructionSendType":1,"judgeLog":{"beforJudge":[{"id":"902","description":"待计算表达式：<br/>B15:程控指令允许执行标志 == 使能 <br/>【并且】((B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 B6:遥控通道位同步锁定 ==锁定 <br/>【并且】 X频段测控单元A电流 > 0.2 ) <br/>【或者】 (>>B7:遥控通道载波和伪码同步锁定 ==锁定 <br/>【并且】 >>B6:遥控通道位同步锁定 ==锁定  <br/>【并且】 X频段测控单元B电流 > 0.70)) <br/>预期计算结果：true","judgeStatus":1}],"sendStation":[{"id":"1437704318126764037","description":"指令发往地面站","judgeStatus":1}],"afterJudge":[{"id":"1401213402960887808","description":"XS013 上注指令接收计数+1","judgeStatus":1},{"id":"903","description":"待计算表达式：<br/>B7~B5:上注指令结果 == 上注帧正确 <br/>【并且】 B14~B12：程控数据块上注标志 == 成功 <br/>预期计算结果：true","judgeStatus":1}]},"paramData":[{"paraCode":"XS023","paraName":"B15:程控指令允许执行标志","rawValue":"01","paramValue":1.0,"paramValueDetail":"1-使能","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213432430067712"},{"paraCode":"YY005","paraName":"B7:遥控通道载波和伪码同步锁定","rawValue":"00","paramValue":0.0,"paramValueDetail":"0-失锁","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213387643289600"},{"paraCode":"YY006","paraName":"B6:遥控通道位同步锁定","rawValue":"00","paramValue":0.0,"paramValueDetail":"0-失锁","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213496879742976"},{"paraCode":"NS056","paraName":"X频段测控单元A电流","rawValue":"0F","paramValue":0.31045882754466114,"paramValueDetail":"0.3105A","satelliteTime":"2021-09-16 09:21:57","insertTime":"2021-09-16 09:22:00","paramId":"1401213506405007360"},{"paraCode":"YY017","paraName":">>B7:遥控通道载波和伪码同步锁定","rawValue":"01","paramValue":1.0,"paramValueDetail":"1-锁定","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213500717531136"},{"paraCode":"YY018","paraName":">>B6:遥控通道位同步锁定","rawValue":"01","paramValue":1.0,"paramValueDetail":"1-锁定","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213395780239360"},{"paraCode":"NS057","paraName":"X频段测控单元B电流","rawValue":"25","paramValue":0.7469627196955331,"paramValueDetail":"0.7470A","satelliteTime":"2021-09-16 09:21:57","insertTime":"2021-09-16 09:22:00","paramId":"1401213488277225472"},{"paraCode":"XS013","paraName":"上注指令接收计数","rawValue":"06","paramValue":6.0,"paramValueDetail":"6","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213402960887808"},{"paraCode":"XS015","paraName":"B7~B5:上注指令结果","rawValue":"00","paramValue":0.0,"paramValueDetail":"0-上注帧正确","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213486310096896"},{"paraCode":"XS031","paraName":"B14~B12：程控数据块上注标志","rawValue":"00","paramValue":0.0,"paramValueDetail":"0-成功","satelliteTime":"2021-09-16 09:21:58","insertTime":"2021-09-16 09:22:01","paramId":"1401213502210703360"}],"sendStatus":41,"resendCount":1},{"id":"1438312556853571586","description":"下传程控数据块","judgeStatus":null,"updateTime":"2021-09-16 09:23:31","instructionSendType":5,"judgeLog":{"beforJudge":[],"sendStation":[{"id":"1438312556853571586","description":"发送至地面站","judgeStatus":1}],"afterJudge":[]},"paramData":[],"sendStatus":41,"resendCount":1},{"id":"1438312590340894721","description":"下传程控指令","judgeStatus":null,"updateTime":"2021-09-16 09:23:39","instructionSendType":5,"judgeLog":{"beforJudge":[],"sendStation":[{"id":"1438312590340894721","description":"发送至地面站","judgeStatus":1}],"afterJudge":[]},"paramData":[],"sendStatus":41,"resendCount":1}]}'
      //   this.handleStepWSMessage(testData)
      // }, 800)

      /* 获取页面指令进度与实时判读遥测数据 */
      this.getInsList()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.send-time-line {
  &__main-container {
    margin-left: 4px;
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

        #currentSendingInstruction {
          .el-timeline-item__wrapper > .el-timeline-item__content {
            & > p, & > div {
              background: #ffd4bf;
            }
          }
        }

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
