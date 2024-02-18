<template>
  <div></div>
</template>

<script>
import pako from 'pako'
import authUtil from '@/utils/authUtil'
import threadUtil from '@/utils/threadUtil'

export default {
  props: {
    pageName: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      wsObj: null,
      isDestroy: false,
      linkState: 0, // 0等待 1连接正常 -1断开 2重连
    }
  },
  created() {
    this.keepAlive()
  },
  beforeDestroy() {
    // console.log(`${this.pageName}页面,已进行销毁!`)
    this.isDestroy = true
    this.safeClose()
  },
  methods: {
    /**
     * 初始化WebSocket
     */
    init() {
      // console.log(`${this.pageName}页面,正在初始化Websocket!`)
      if (this.wsObj) {
        this.safeClose()
      }
      /* 各页面的url都是此格式，仅根据连接成功后发送的消息类型，表达当前连接类型 */
      let Secure = this.$var.baseUrl.webSocket.includes('qxsjcloud') ? 'wss' : 'ws'
      let token = authUtil.getToken()
      const url = `${Secure}://${
        this.$var.baseUrl.webSocket
      }/infoWebSocket/${this.$fun.getUUID()}/${token}`
      this.wsObj = new WebSocket(url)
      this.wsObj.onmessage = this.onMessage
      this.wsObj.onopen = this.onOpen
      this.wsObj.onerror = this.onError
      this.wsObj.onclose = this.onClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onOpen() {
      // console.log(`${this.pageName}页面,Websocket与服务器连接成功!`)
      this.$toastUtil.showNotification(
        '提示',
        `${this.pageName}页面,Websocket与服务器连接成功!`,
        'success',
        800
      )
      /* WS连接成功后调用父组件相应的连接成功业务代码 */
      this.linkState = this.linkState === 0 ? 1 : 2
      try {
        this.$parent.onWSOpen()
      } catch (e) {}
    },
    /**
     * 连接建立失败
     */
    async onError() {
      // console.log(`${this.pageName}页面,Websocket与服务器连接失败!`)
      this.$toastUtil.showNotification(
        '错误',
        `${this.pageName}页面,Websocket与服务器连接失败!`
      )
      this.linkState = this.linkState === 0 ? 0 : -1
    },
    /**
     * 数据接收
     */
    onMessage(e) {
      let msg = e.data
      if (!msg || msg === 'success') {
        return
      }
      if (msg instanceof Blob) {
        /* gzip压缩过的消息处理 */
        const reader = new FileReader()
        reader.onload = (event) => {
          let arrayBuffer = reader.result
          try {
            let data = pako.ungzip(new Uint8Array(arrayBuffer), { to: 'string' })
            this.$parent.onWSMessage(JSON.parse(data))
          } catch (err) {
            console.log('Error ' + err)
          }
        }
        reader.readAsArrayBuffer(msg)
      } else {
        /* 正常字符串消息处理 */
        this.$parent.onWSMessage(JSON.parse(msg))
      }
    },
    /**
     * 断开连接（正常断开、异常断开都会触发）
     */
    async onClose() {
      // console.log(`${this.pageName}页面,Websocket与服务器断开连接!`)
      try {
        /* 可选，父类不一定要构造此方法 */
        this.$parent.onWSClose()
      } catch (e) {}
    },
    /**
     * 数据发送
     */
    async sendMessage(message) {
      const readyState = this.wsObj?.readyState
      if (readyState === WebSocket.OPEN) {
        this.wsObj.send(message)
        // console.log(`${this.pageName}页面,WebSocket已发送消息${JSON.stringify(message)}!`)
      } else if (readyState === WebSocket.CONNECTING) {
        // console.log(`${this.pageName}页面,WebSocket正在创建连接，消息发送等待中...`)
        await threadUtil.sleep(400)
        await this.sendMessage(message)
      }
    },
    /**
     * 安全销毁WebSocket
     */
    safeClose() {
      /* 对象为空直接return */
      if (!this.wsObj) {
        return
      }

      /* 当前状态为已连接或连接中才进行close */
      const readyState = this.wsObj.readyState
      if (readyState === WebSocket.OPEN || readyState === WebSocket.CONNECTING) {
        this.wsObj.close()
      }

      /* 置空对象 */
      this.wsObj = null
    },
    /**
     * 维持WebSocket存活
     */
    async keepAlive() {
      while (true) {
        try {
          if (this.isDestroy) {
            break
          }

          if (this.wsObj && this.wsObj.readyState === WebSocket.OPEN) {
            await this.sendMessage(JSON.stringify({ type: 'heart' }))
          } else if (this.wsObj && this.wsObj.readyState === WebSocket.CONNECTING) {
            // WebSocket正在进行连接，等待
          } else {
            // console.log(`${this.pageName}页面,检测到WebSocket断开，即将进行重连!`)
            this.init()
          }
          await threadUtil.sleep(1000)
        } catch (error) {
          console.log(error)
        }
      }
    },
  },
  watch: {
    linkState() {
      if (this.linkState === 2) {
        this.$emit('reconnect')
      }
    },
  },
}
</script>

<style></style>
