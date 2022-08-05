<template>
  <div>
    <web-socket ref="webSocket" :pageName="'[全局消息推送]'"/>
  </div>
</template>

<script>
import WebSocket from 'components/WebSocket'
import authUtil from 'utils/authUtil'

export default {
  name: 'PushEdition',
  components: {WebSocket},
  data() {
    return {}
  },
  methods: {
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen() {
      this.$refs.webSocket.sendMessage(JSON.stringify({
        params: authUtil.getToken(),
        type: 'releaseLog'
      }))
    },
    /**
     * 数据接收
     */
    onWSMessage(messageObj) {
      this.$emit('onWSMessage', messageObj)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
