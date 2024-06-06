<template>
  <div class="instruction-queue__container" :class="identify">
    <div class="title">指令队列进度</div>
    <div
      class="scroll-container"
      @mouseover="isAutoFocus = false"
      @mouseout="isAutoFocus = true"
    >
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
            <span class="color-brown description">{{ item.description }}</span>
            <span class="color-cyan">(发送次数{{ item.resendCount }})</span>
          </div>

          <!-- 指令前判 -->
          <div v-if="item?.judgeLog?.beforJudge" class="send-time-line__judge-container">
            <p class="color-brown">指令前判：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.beforJudge"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <i
                class="item-icon"
                :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"
              />
            </div>
          </div>

          <!--  指令发送 -->
          <div v-if="item?.judgeLog?.sendStation" class="send-time-line__judge-container">
            <p class="color-brown">指令发送：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.sendStation"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <i
                class="item-icon"
                :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"
              />
            </div>
          </div>

          <!-- 指令后判 -->
          <div v-if="item?.judgeLog?.afterJudge" class="send-time-line__judge-container">
            <p class="color-brown">指令后判：</p>
            <div
              class="judge-log-list"
              v-for="(judgeItem, index) in item.judgeLog.afterJudge"
              :key="index"
            >
              <span
                :style="{
                  color: judgeItem.judgeStatus === 2 ? '#e60000' : '#b8b8b8',
                }"
                v-html="judgeItem.description"
              ></span>
              <i
                class="item-icon"
                :class="getInstructionJudgeStatusClass(judgeItem.judgeStatus)"
              />
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>

    <web-socket ref="webSocket" :pageName="'[指令队列]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import store from 'store/store'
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
    identify: {
      type: String,
      default: '',
    },
    currentPlan: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    currentPlan: {
      async handler(newValue) {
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
    /* 订阅对应圈次WebSocket数据 */
    await this.$threadUtil.sleep(1000)
    this.subscribePlanWSData(this.currentPlan?.id)
    /* 获取页面指令进度与实时判读遥测数据 */
    this.getInsList()
    this.startAutoFocusOnCurrentIns()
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
    getInstructionJudgeStatusClass(judgeStatus) {
      if (judgeStatus === 1) return 'el-icon-circle-check' // 判断成功
      if (judgeStatus === 2) return 'el-icon-circle-close' // 判断失败
      if (judgeStatus === 0) return 'el-icon-loading' // 判断中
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
          let target = null
          const timeLineContainer = $(
            $(`.instruction-queue__container.${this.identify}`)[0]
          )
          target = timeLineContainer.find(`#currentSendingInstruction`)[0]

          if (!target) {
            const itemList = timeLineContainer.find(`.el-timeline-item`)
            target = itemList[itemList.length - 1]
            if (!target) {
              await this.$threadUtil.sleep(1000)
              continue
            }
          }
          /* 自动聚焦到当前正发送指令 */
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        }
        await this.$threadUtil.sleep(1000 * 5)
      }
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
          return `currentSendingInstruction`
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.instruction-queue__container {
  padding: 8px;
  height: calc(100% - 16px);
  font-family: 'Open Sans';
  .title {
    font-size: 12px;
    font-weight: 400;
    line-height: 16px;
    color: #fff;
  }
  .scroll-container {
    padding-top: 8px;
    margin-top: 8px;
    height: calc(100% - 16px - 30px - 8px);
    padding-bottom: 30px;
    overflow-y: auto;
    :deep(.el-timeline-item__tail) {
      height: calc(100% - 20px);
      top: 6px;
      left: 0;
      border-left: 1px solid #5d5d5d;
    }
    :deep(.el-timeline-item__node) {
      border-radius: initial;
      width: 13px;
      height: 2px;
      background: #6dffe9;
      top: 6px;
    }
    :deep(.el-timeline-item__timestamp) {
      font-size: 12px;
      font-weight: 700;
      color: #fff;
    }
    .send-time {
      width: 100%;
      display: flex;
      color: #fff;
      font-size: 12px;
      font-weight: 400;
      .description {
        max-width: 180px;
      }
      .color-brown {
        color: #f57136;
      }
      .color-cyan {
        color: #6dffe9;
      }
      .icon {
        font-size: 12px;
        vertical-align: 0;
        margin-left: auto;
        width: 12px;
        height: 12px;
        color: #b8b8b8;
        transform: scale(0.85);
      }
    }
    .send-time-line__judge-container {
      width: 100%;
      font-size: 12px;
      font-weight: 400;
      .judge-log-list {
        position: relative;
        width: calc(100% - 36px);
        padding: 0 18px;
        .item-icon {
          position: absolute;
          right: 0px;
          top: 4px;
          color: #b8b8b8;
          margin: 0;
        }
      }
      .color-brown {
        color: #f57136;
      }
    }
  }
}
</style>
