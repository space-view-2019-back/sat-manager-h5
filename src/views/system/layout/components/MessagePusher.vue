<template>
  <web-socket ref="webSocket" :pageName="'[全局消息推送]'"/>
</template>

<script>
import authUtil from 'utils/authUtil'
import StationModel from 'api/sat-basic/StationModel'
import WebSocket from 'components/WebSocket'

export default {
  name: 'MessagePusher',
  components: { WebSocket },
  props: {
    onType: {
      type: String,
      default: 'user'
    }
  },
  data () {
    return {}
  },
  methods: {
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen () {
      this.$refs.webSocket.sendMessage(JSON.stringify({
        params: authUtil.getToken(),
        type: this.onType
      }))
    },
    /**
     * 数据接收
     */
    onWSMessage (messageObj) {
      let {
        title,
        msgType,
        message,
        type,
        param
      } = messageObj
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
        case 3:
          /* 公告推送 */
          this.$EventBus.$emit('onNotice', JSON.parse(message))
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
