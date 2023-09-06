<template>
  <div>
    <div class="left-container">
      <!-- 卫星统计 -->
      <sat-statistic :totalInfo="totalInfo" />
      <!-- 关键信息 -->
      <title-box :imgUrl="titleUrl" title="关键信息" />
      <div class="key-information">
        <div class="key-information-btns">
          <rectangle-button
            class="rectangle-button"
            v-for="(item, index) in keyInfoOptions"
            :key="index"
            :keyInfo="item"
            :currentMsgType="currentMsgType"
            @click.native="chooseMsgType(item.msgType)"
          />
        </div>
        <div class="key-information-content" id="scroll-container">
          <div id="scroll-content">
            <message-box
              v-for="(item, index) in keyInformations"
              :key="index"
              :keyInformation="item"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="mask"></div>
    <web-socket ref="webSocket" :pageName="'[大屏展示]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import RectangleButton from 'components/RectangleButton.vue'
import MessageBox from './MessageBox.vue'
import SatStatistic from './SatStatistic.vue'
import TitleBox from 'components/TitleBox.vue'
import WebSocket from 'components/WebSocket'

import SatelliteModel from 'api/sat-basic/SatelliteModel'
import UserModel from 'api/sat-basic/UserModel'
import SubscribeModel from 'api/sat-basic/SubscribeModel'
import authUtil from '@/utils/authUtil'
import $ from 'jquery'

export default {
  components: {
    RectangleButton,
    MessageBox,
    SatStatistic,
    TitleBox,
    WebSocket,
  },
  data() {
    return {
      totalInfo: {
        runCount: 0,
        runTime: '0',
        runTime0: '-',
        runTime1: '-',
        satelliteList: [],
        totalCount: 0,
        totalTime: '0',
        totalTime0: '-',
        totalTime1: '-',
      },
      /* msgType消息类型: 1-出入境提醒, 4-异常报警 */
      currentMsgType: 1,
      keyInfoOptions: [
        {
          fontSize: '14px',
          msgType: 1,
          text: '出入境提醒',
          iconName: '#icona-9fanggecaidan',
        },
        {
          fontSize: '18px',
          msgType: 4,
          text: '异常报警',
          iconName: '#iconwudian',
        },
      ],
      keyInformations: [],
      titleUrl: require('images/bigScreen/title.png'),
      isExit: false, // 是否退出组件
    }
  },
  methods: {
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen() {
      this.subscribeMsgWSData()
    },
    /* webSocket发生重连 */
    reconnectSocket() {
      this.subscribeMsgWSData(this.currentMsgType)
    },
    /**
     * 订阅当前消息WebSocket数据
     */
    subscribeMsgWSData(msgType) {
      /* 通知后端页面订阅卫星 */
      let token = authUtil.getToken()
      let connectKey = {
        params: token,
        type: 'user',
      }
      this.$refs.webSocket.sendMessage(JSON.stringify(connectKey))
    },
    /**
     * 数据接收
     */
    async onWSMessage(data) {
      if (!data) {
        return
      }
      /* 通知websocket停止该消息再推送 */
      await this.pauseMessagePush(data)
      /* 追加消息到数据中 */
      this.appendDataToKeyInformations(data)
      this.scrollBottom()
    },
    /**
     * 暂停消息推送
     */
    async pauseMessagePush(data) {
      if (Array.isArray(data) && data.length) {
        const messageIds = data
          .map((e) => {
            return e.id
          })
          .join(',')
        await SubscribeModel.setMessageReadByHome(messageIds)
      } else {
        await SubscribeModel.setMessageReadByHome(data.id)
      }
    },
    /**
     * 追加数据到KeyInformations中
     */
    appendDataToKeyInformations(data) {
      if (Array.isArray(data)) {
        const filterData = data.filter((e) => {
          return e.msgType === this.currentMsgType
        })
        this.keyInformations.push(...filterData)
      } else if (data.msgType === this.currentMsgType) {
        this.keyInformations.push(data)
      }
    },
    /**
     * 选择消息类型
     */
    async chooseMsgType(msgType) {
      this.currentMsgType = msgType
      await this.getUserMessage(msgType)
      this.scrollBottom()
    },
    /**
     * 获取卫星汇总信息
     */
    async getTotalInfo() {
      while (!this.isExit) {
        const promise = await SatelliteModel.totalInfo()
        if (promise?.data?.status) {
          this.totalInfo = promise.data.info
          let [runTime0, runTime1] = this.conversionMinute(Number(this.totalInfo.runTime))
          let [totalTime0, totalTime1] = this.conversionMinute(
            Number(this.totalInfo.totalTime)
          )
          this.totalInfo.runTime0 = runTime0
          this.totalInfo.runTime1 = runTime1
          this.totalInfo.totalTime0 = totalTime0
          this.totalInfo.totalTime1 = totalTime1
        }
        await this.$threadUtil.sleep(1000 * 60 * 1)
      }
    },
    /**
     * 分钟 转成 x年x天 x小时x分
     * @param { Number } minutes
     */
    conversionMinute(minutes) {
      const years = Math.floor(minutes / 60 / 24 / 365)
      const days = Math.floor((minutes - years * 60 * 24 * 365) / 60 / 24)
      const hours = Math.floor(
        (minutes - years * 60 * 24 * 365 - days * 60 * 24) / 60
      )
      const mins = minutes - years * 60 * 24 * 365 - days * 60 * 24 - hours * 60
      return [`${years}年${days}天`, `${hours}小时${mins}分`]
    },
    /**
     * 获取用户消息
     */
    async getUserMessage(msgType) {
      let promise = await UserModel.getUserMessage(msgType)
      if (promise?.data?.status) {
        this.keyInformations = promise.data.info.filter((e) => {
          // 异常信息过滤掉message包含NH001-NH004的项
          if (!/NH001|NH002|NH003|NH004/.test(e.message)) {
            return true
          }
        })
      }
    },
    /**
     * 滚动到底部
     */
    scrollBottom() {
      this.$nextTick(() => {
        const height = $('#scroll-content').height()
        $('#scroll-container').animate({ scrollTop: height }, 300)
      })
    },
  },
  async created() {
    /* 获取卫星汇总信息 */
    this.getTotalInfo()
    /* 获取用户消息 */
    await this.getUserMessage(this.currentMsgType)
    /* 滚动到底部 */
    this.scrollBottom()
  },
  beforeDestroy() {
    this.isExit = true
  },
}
</script>

<style lang="scss" scoped>
.left-container {
  position: absolute;
  left: 0px;
  top: 0px;
  padding: 97px 0 0 28px;
  width: 420px;
  height: calc(100vh - 97px);
  z-index: 8;
  background-color: rgba(0, 0, 0, 0.27);
  backdrop-filter: blur(20px);
  .key-information {
    width: 409px;
    height: calc(100% - 322px);
    .key-information-btns {
      margin: 16px 0 4px;
      display: flex;
      justify-content: space-between;
      padding: 0 2px;
    }
    .key-information-content {
      height: calc(100% - 52px);
      overflow: auto;
      &::-webkit-scrollbar {
        display: block !important;
        width: 5px;
        height: 5px;
      }
      &::-webkit-scrollbar-track {
        border-radius: 2px;
      }
      /* 纵向滚动条 */
      &::-webkit-scrollbar-thumb:vertical {
        border-radius: 5px 0 0 5px;
        background-color: #6cc3c5;
      }
      &::-webkit-scrollbar-thumb:hover {
        background: #8bf1f3;
      }
      &::-webkit-scrollbar-corner {
        background: #18fefe;
      }
    }
  }
}
.mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 448px;
  height: 100vh;
  background: url('~@/assets/images/bigScreen/background-left.png') no-repeat 0;
  background-size: 100% 100%;
  z-index: 3;
}
</style>
