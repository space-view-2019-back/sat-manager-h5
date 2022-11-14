<template>
  <div class="instruction-queue__container">
    <el-timeline>
      <el-timeline-item
        placement="top"
        v-for="(item, index) in insTimeline.data"
        :key="item.id"
        :timestamp="item.updateTime ? item.updateTime : '...'"
        :class="getClass(index)"
        :id="getInstructionSendStatusId(item.processing)"
      >
        <!-- 指令发送次数 -->
        <p class="send-time">
          {{
            `${item.description}
         (发送次数${item.resendCount})
          `
          }}
        </p>
        <!-- 指令参数判读显示 -->
        <div>
          <!-- 指令前判 -->
          <div
            v-if="item.judgeLog && item.judgeLog.beforJudge"
            class="send-time-line__judge-container"
          >
            <p>指令前判：</p>
            <div>
              <span v-for="(judgeItem, index) in item.judgeLog.beforJudge" :key="index">
                <span v-html="judgeItem.description" />
                <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)" />
              </span>
            </div>
          </div>

          <!--  指令发送 -->
          <div
            v-if="item.judgeLog && item.judgeLog.sendStation"
            class="send-time-line__judge-container"
          >
            <p>指令发送：</p>
            <div>
              <span v-for="(judgeItem, index) in item.judgeLog.sendStation" :key="index">
                <span v-html="judgeItem.description" />
                <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)" />
              </span>
            </div>
          </div>

          <!-- 指令后判 -->
          <div
            v-if="item.judgeLog && item.judgeLog.afterJudge"
            class="send-time-line__judge-container"
          >
            <p>指令后判：</p>
            <div>
              <span v-for="(judgeItem, index) in item.judgeLog.afterJudge" :key="index">
                <span v-html="judgeItem.description" />
                <i :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)" />
              </span>
            </div>
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>

    <web-socket ref="webSocket" :pageName="'[过境信息]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import $ from 'jquery'
import WebSocket from 'components/WebSocket'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  components: {
    WebSocket,
  },
  data() {
    return {
      currentPlan: {
        id: '1584428934869708802',
      },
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
        heartBeatIntervalId: null,
      },
      /**
       * 指令队列进度数据
       */
      insTimeline: {
        data: [],
      },
    }
  },
  async mounted() {
    this.startAutoFocusOnCurrentIns()
    this.smartSuspendAutoFocus()
    /* 订阅对应圈次WebSocket数据 */
    await this.$threadUtil.sleep(1000)
    this.subscribePlanWSData(this.currentPlan.id)
    /* 获取页面指令进度与实时判读遥测数据 */
    this.getInsList()
  },
  beforeDestroy() {
    this.isExit = true
  },
  methods: {
    /* webSocket发生重连 */
    reconnectSocket() {
      this.subscribePlanWSData(this.currentPlan.id)
    },
    /**
     * 用于页面刷新时，恢复页面状态
     */
    getInsList() {
      if (!this.currentPlan.id) {
        return
      }
      InstructionModel.getInsList(this.currentPlan.id)
    },
    /**
     * 数据接收
     */
    onWSMessage(data) {
      console.log('data:', data)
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
     * 获取指令前判、发送地面站、后判状态显示的样式
     */
    getInstructionJudgeStatusClass(judgeStatus) {
      return 'el-icon-success'
      // let classMap = {}
      // classMap[this.enums.judgeStatus.JUDGING.value] = 'el-icon-loading'
      // classMap[this.enums.judgeStatus.SUCCESS.value] = 'el-icon-circle-check'
      // classMap[this.enums.judgeStatus.FAIL.value] = 'el-icon-circle-close'
      // return classMap[judgeStatus]
    },
    /**
     * 自动聚焦到当前正发送指令
     */
    async startAutoFocusOnCurrentIns() {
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
          timeLineContainer.animate(
            {
              scrollTop:
                $(scrollToContainer).offset().top -
                $(timeLineContainer).offset().top +
                $(timeLineContainer).scrollTop(),
            },
            100
          )
        }
        await this.$threadUtil.sleep(300)
      }
    },
    /**
     * 鼠标滚动发送进度栏时自动暂停
     */
    smartSuspendAutoFocus() {
      document.getElementsByClassName('el-timeline')[0].addEventListener('wheel', () => {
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
    subscribePlanWSData(planId) {
      console.log(planId)
      /* 通知后端页面订阅卫星 */
      let connectKey = {
        type: 'instruction',
        params: planId,
      }
      this.$refs.webSocket.sendMessage(JSON.stringify(connectKey))
    },
  },
  computed: {
    ...mapState({
      // currentPlan: (state) => state.instructionSend.currentPlan,
    }),
    getColorByStatus() {
      return function (status) {
        if ([0, 43].indexOf(status) === -1) {
          return 'rgb(56,160,255)'
        }
        return 'rgb(255,255,255)'
      }
    },
    getClass() {
      return function (index) {
        let classes = ''
        if (index < 2) {
          classes = 'active-node active-line'
        } else if (index < 2 + 1) {
          classes = 'active-node no-active-line'
        } else {
          classes = 'no-active-node no-active-line'
        }
        return classes
      }
      // return function (status) {
      //   if ([0, 43].indexOf(status) === -1) {
      //     return 'active-node'
      //   }
      //   return 'no-active-node'
      // }
    },
    /**
     * 获取各指令发送状态对应的类名
     */
    getInstructionSendStatusId() {
      return function (processing) {
        if (processing) {
          return 'currentSendingInstruction'
        }
        return ''
      }
    },
  },
  watch: {},
}
</script>

<style lang="scss" scoped>
.instruction-queue__container {
  padding: 8px;
  overflow-y: scroll;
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

  #currentSendingInstruction {
    .el-timeline-item__wrapper > .el-timeline-item__content {
      & > p,
      & > div {
        background: #ffd4bf;
      }
    }
  }

  .el-timeline-item {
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
  /deep/.el-timeline-item__timestamp {
    color: #fff;
  }
  .el-timeline-item__content {
    /* 指令描述 */
    & > p {
      font-size: 13px;
      color: #fff;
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
    color: #fff;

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
</style>
