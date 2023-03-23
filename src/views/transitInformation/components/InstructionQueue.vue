<template>
  <div class="instruction-queue__container">
    <el-timeline>
      <el-timeline-item
        placement="top"
        v-for="(item, index) in insTimeline.data"
        :key="item.id"
        :timestamp="item.updateTime ? item.updateTime : '...'"
        :class="getClass(insTimeline.data, index)"
        :id="getInstructionSendStatusId(item.processing)"
      >
        <!-- 指令发送次数 -->
        <div class="send-time">
          <p>
            {{
              `${item.description}
         (发送次数${item.resendCount})
          `
            }}
          </p>
          <i class="icon" :class="getInstructionJudgeStatusClass(item.sendStatus)" />
        </div>
      </el-timeline-item>
    </el-timeline>

    <web-socket ref="webSocket" :pageName="'[指令队列]'" @reconnect="reconnectSocket" />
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
  props: {
    currentPlan: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    currentPlan: {
      async handler(newValue, oldValue) {
        if (!newValue || !newValue.satelliteId || !newValue.id) return
        this.getInsList()
        this.subscribePlanWSData(newValue.id)
      },
      immediate: true,
      deep: true,
    },
  },
  data() {
    return {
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
    this.subscribePlanWSData(this.currentPlan?.id)
    /* 获取页面指令进度与实时判读遥测数据 */
    this.getInsList()
  },
  beforeDestroy() {
    this.isExit = true
  },
  methods: {
    /* webSocket发生重连 */
    reconnectSocket() {
      this.subscribePlanWSData(this.currentPlan?.id)
    },
    /**
     * 用于页面刷新时，恢复页面状态
     */
    getInsList() {
      if (!this.currentPlan || !this.currentPlan.id) return
      InstructionModel.getInsList(this.currentPlan.id)
    },
    /**
     * 数据接收
     */
    onWSMessage(data) {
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
    getInstructionJudgeStatusClass(sendStatus) {
      if (sendStatus === 41) return 'el-icon-success' // 判断成功
      if ([14, 24, 34].includes(sendStatus)) return 'el-icon-error' // 判断失败
      if (sendStatus !== 0) return 'el-icon-loading' // 判断中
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
          const timeLineContainer = $($('.instruction-queue__container')[0])
          let scrollToContainer = timeLineContainer.find('#currentSendingInstruction')
          if (!scrollToContainer.length) {
            await this.$threadUtil.sleep(300)
            continue
          }
          const scrollTop =
            $(scrollToContainer).offset().top -
            $(timeLineContainer).offset().top +
            $(timeLineContainer).scrollTop() -
            8
          /* 自动聚焦 */
          timeLineContainer.parent().animate(
            {
              scrollTop: scrollTop,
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
      if (!planId) return
      /* 通知后端页面订阅卫星 */
      let connectKey = {
        type: 'instruction',
        params: planId,
      }
      this.$refs.webSocket?.sendMessage(JSON.stringify(connectKey))
    },
  },
  computed: {
    getColorByStatus() {
      return function (status) {
        if ([0, 43].indexOf(status) === -1) {
          return 'rgb(56,160,255)'
        }
        return 'rgb(255,255,255)'
      }
    },
    getClass() {
      return function (array, index) {
        const currentItem = array[index]
        const nextItem = array[index + 1 < array.length ? index + 1 : array.length - 1]
        let classes = ''
        if (currentItem.sendStatus !== 0 && nextItem.sendStatus !== 0) {
          classes = 'active-node active-line'
        } else if (currentItem.sendStatus !== 0 && nextItem.sendStatus === 0) {
          classes = 'active-node no-active-line'
        } else {
          /* 获取前一个元素 */
          classes = 'no-active-node no-active-line'
        }
        return classes
      }
    },
    /**
     * 获取各指令发送状态对应的类名
     */
    getInstructionSendStatusId() {
      return function (processing) {
        if (processing) {
          return 'currentSendingInstruction'
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.instruction-queue__container {
  padding: 8px;
  .send-time {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #fff;
    .icon {
      font-size: 16px;
      vertical-align: 0;
      margin: 0;
      width: 16px;
      height: 16px;
    }
  }
  /* 判断内容详情框 */

  // #currentSendingInstruction {
  //   .el-timeline-item__wrapper > .el-timeline-item__content {
  //     & > p,
  //     & > div {
  //       background: rgba($color: #fff, $alpha: 0.1);
  //     }
  //   }
  // }

  ::v-deep .el-timeline-item__timestamp {
    color: #fff;
  }
}
</style>
