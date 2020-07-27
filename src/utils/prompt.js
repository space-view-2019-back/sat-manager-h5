import { Message, Notification } from 'element-ui'

export default {
  /**
   * 显示消息，一般用于显示系统info
   * type：success、warning、info、error
   */
  showMessage (msg, type = 'info', duration = 2000, closable = true) {
    Message({
      showClose: closable,
      message: msg,
      type: type,
      duration: duration
    })
  },
  /**
   * 显示通知,一般用于显示系统error
   * type：success、warning、info、error
   * position：top-left、top-right、bottom-left、bottom-right
   */
  showNotification (title, msg, type = 'error', duration = 2000, position = 'bottom-right') {
    Notification({
      paramTransferTitle: title,
      message: msg,
      type: type,
      duration: duration,
      position: position
    })
  }
}
