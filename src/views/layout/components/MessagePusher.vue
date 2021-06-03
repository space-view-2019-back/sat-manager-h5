<template>

</template>

<script>
import authUtil from 'utils/authUtil'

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
    // this.initWebSocket()
  },
  methods: {
    /**
     * websocket接收到的后端消息处理
     */
    handleWebSocketMessage (msg) {
      if (!this.$objectUtil.isJsonString(msg)) {
        return
      }
      let messageObject = this.$objectUtil.parseJsonToObj(msg)
      let {
        title,
        message,
        type
      } = messageObject

      let messageType = 'info'
      switch (type) {
        case 2:
          messageType = 'warning'
          break
        case 3:
          messageType = 'error'
          break
        case 1:
        default:
      }
      this.$toastUtil.showNotification(title, message, messageType)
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
      let serverPath = this.$var.baseUrl.satManager
      if (serverPath.includes('://')) {
        serverPath = serverPath.substring(serverPath.indexOf('://') + 3)
      }
      const url = 'ws://' + serverPath + '/sat-information/infoWebSocket/' + uuid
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
        params: authUtil.getToken(),
        type: 'user'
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
      this.handleWebSocketMessage(e.data)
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
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
