<!-- 指令选择框组件 -->
<template>
  <div class="send-time-line__main-container">
    <el-card shadow="never" :body-style="{padding:'0px'}">
      <div class="send-time-line__operation-container">
        <p>指令队列进度</p>
        <div v-if="auth('manage',$route,satellite)">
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
            :id="getInstructionSendStatusId(item.processing)">

            <!-- 圈次未中止&&指令未开始发送则可以删除 -->
            <i
              v-if="queueStatus!==enums.queueStatus.INTERRUPTED.value &&
              item.sendStatus===enums.sendStatus.HANDLE_WAITING.value"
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

    <web-socket ref="webSocket" :pageName="'[指令发送]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import enums from '../enums/enums'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import $ from 'jquery'
import WebSocket from 'components/WebSocket'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  components: {
    WebSocket
  },
  data () {
    return {
      enums: enums,
      isAutoFocus: true, // 是否自动聚焦到当前正发送指令
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
      isExit: false, // 是否退出自动聚焦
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
  async mounted () {
    this.startAutoFocusOnCurrentIns()
    this.smartSuspendAutoFocus()
  },
  beforeDestroy () {
    this.isExit = true
  },
  methods: {
    // webSocket发生重连
    reconnectSocket() {
      this.subscribePlanWSData(this.currentPlan.id)
    },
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
     * 数据接收
     */
    onWSMessage (data) {
      if (!data) {
        return
      }
      /* 获取当前圈次指令发送状态 */
      this.queueStatus = data.queueStatus
      store.commit('instructionSend/SET_QUEUE_STATUS', this.queueStatus)

      /* 给指令队列进度Table赋值 */
      this.insTimeline.data = data.messageList
      /* 实时判读遥测速览Table赋值 */
      if (data.paramData) {
        store.commit('instructionSend/SET_JUDGE_PARAM_DATA', data.paramData)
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
    async startAutoFocusOnCurrentIns () {
      while (true) {
        if (this.isExit) {
          break
        }

        if (this.isAutoFocus) {
          const timeLineContainer = $($('.send-time-line__time-line-container')[0])
          let scrollToContainer = timeLineContainer.find('#currentSendingInstruction')
          if (!scrollToContainer.length) {
            await this.$threadUtil.sleep(300)
            continue
          }
          /* 自动聚焦 */
          timeLineContainer.animate({
            scrollTop: $(scrollToContainer).offset().top - $(timeLineContainer).offset().top + $(timeLineContainer).scrollTop()
          }, 100)
        }

        await this.$threadUtil.sleep(300)
      }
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
    },
    /**
     * 订阅当前圈次WebSocket数据
     */
    subscribePlanWSData (planId) {
      /* 通知后端页面订阅卫星 */
      let connectKey = {
        type: 'instruction',
        params: planId
      }
      this.$refs.webSocket.sendMessage(JSON.stringify(connectKey))
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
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
      return function (processing) {
        if (processing) {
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

      /* 订阅对应圈次WebSocket数据 */
      this.subscribePlanWSData(newVal.id)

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
