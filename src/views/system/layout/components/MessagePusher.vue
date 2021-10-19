<template>
  <div></div>
</template>

<script>
import authUtil from 'utils/authUtil'
import StationModel from 'api/sat-station/StationModel'

export default {
  name: 'MessagePusher',
  data () {
    return {
      /* WebSocket */
      websocket: {
        obj: null,
        heartbeatIntervalId: null
      }
    }
  },
  created () {
    this.initWS()
  },
  beforeDestroy () {
    this.stopWSHeartBeat()
    this.stopWSReconnect()
  },
  methods: {
    /**
     * 初始化WebSocket
     */
    initWS () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const url = `${this.$var.config.enableSecureWSS ? 'wss' : 'ws'}://${this.$var.baseUrl.webSocket}/infoWebSocket/${this.$fun.getUUID()}`
      this.websocket.obj = new WebSocket(url)
      this.websocket.obj.onmessage = this.onWSMessage
      this.websocket.obj.onopen = this.onWSOpen
      this.websocket.obj.onerror = this.onWSError
      this.websocket.obj.onclose = this.onWSClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen () {
      this.$toastUtil.showNotification('提示', '全局消息推送服务连接成功！', 'success', 800)
      this.sendWSMessage(JSON.stringify({
        params: authUtil.getToken().replaceAll('"', ''),
        type: 'user'
      }))
      this.stopWSReconnect() // 断开重连
      this.startWSHeartBeat() // 开启心跳
    },
    /**
     * 连接建立失败重连
     */
    onWSError () {
      this.$toastUtil.showNotification('错误', '全局消息推送服务断开连接！')
    },
    /**
     * 数据接收
     */
    onWSMessage (e) {
      this.handleWSMessage(e.data)
    },
    /**
     * 断开连接
     */
    onWSClose () {
      this.stopWSHeartBeat()
      this.startReconnectWS()
    },
    /**
     * 数据发送
     */
    sendWSMessage (Data) {
      this.websocket.obj.send(Data)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWSHeartBeat () {
      this.websocket.heartBeatIntervalId = setInterval(() => {
        this.sendWSMessage(JSON.stringify({ type: 'heart' }))
      }, 3000)
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopWSHeartBeat () {
      if (this.websocket.heartBeatIntervalId) {
        clearInterval(this.websocket.heartBeatIntervalId)
        this.websocket.heartBeatIntervalId = null
      }
    },
    /**
     * 开始重连WebSocket
     */
    startReconnectWS () {
      this.stopWSReconnect()
      this.websocket.reconnectIntervalId = setInterval(() => {
        this.initWS()
      }, 3000)
    },
    /**
     * 停止WebSocket重连
     */
    stopWSReconnect () {
      if (this.websocket.reconnectIntervalId) {
        clearInterval(this.websocket.reconnectIntervalId)
        this.websocket.reconnectIntervalId = null
      }
    },
    /**
     * websocket接收到的后端消息处理
     */
    handleWSMessage (msg) {
      if (!this.$objectUtil.isJsonString(msg)) {
        return
      }
      let messageObject = this.$objectUtil.parseJsonToObj(msg)
      let {
        title,
        msgType,
        message,
        type,
        param
      } = messageObject

      let infoType
      switch (type || 1) {
        case 2:
          infoType = 'warning'
          break
        case 3:
          infoType = 'error'
          break
        case 1:
        default:
          infoType = 'info'
      }

      title = `${title}(${this.$dateUtil.getCurrentTime()})`
      /* 不同消息类型的处理 */
      switch (msgType || 1) {
        case 1:
          /* 普通消息类型，直接发送消息 */
          this.$toastUtil.showNotification(title, message, infoType)
          break
        case 2: {
          /* 地面站切换提示 */
          const h = this.$createElement
          let notification
          notification = this.$toastUtil.showNotification(title, h(
            'p', {
              style: 'display: flex;flex-direction: column;'
            }, [
              h('span', null, message),
              h('div', { style: 'display:flex;justify-content: flex-end;' }, [
                h(
                  'a',
                  {
                    style: 'color: #409EFF;cursor: pointer;margin-right:20px',
                    on: {
                      click: () => {
                        let {
                          telemetryPlanId,
                          stationId
                        } = JSON.parse(param)
                        StationModel.changeTelemetryPlanStation(telemetryPlanId, stationId)
                        notification.close()
                      }
                    }
                  },
                  '切换'
                ),
                h(
                  'a',
                  {
                    style: 'color: #409EFF;cursor: pointer;',
                    on: {
                      click: () => {
                        notification.close()
                      }
                    }
                  },
                  '取消'
                )
              ])
            ]
          ), infoType, 20000)
        }
          break
        default:
          /* do nothing */
          break
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
