import { Message, Notification } from 'element-ui'

export default {
  /**
   * 显示消息，一般用于显示系统info
   * @param msg 消息内容
   * @param type success/warning/info/error
   * @param duration 消息显示时长，单位ms
   * @param closable 消息是否可关闭
   */
  showMessage (msg, type = 'info', duration = 5000, closable = true) {
    Message({
      showClose: closable,
      message: msg,
      type: type,
      duration: duration
    })
  },
  /**
   * 显示消息，Warning
   * @param msg 消息内容
   * @param duration 消息显示时长，单位ms
   * @param closable 消息是否可关闭
   */
  showWarningMessage (msg, duration = 5000, closable = true) {
    this.showMessage(msg, 'warning', duration, closable)
  },
  /**
   * 显示消息，Error
   * @param msg 消息内容
   * @param duration 消息显示时长，单位ms
   * @param closable 消息是否可关闭
   */
  showErrorMessage (msg, duration = 5000, closable = true) {
    this.showMessage(msg, 'error', duration, closable)
  },
  /**
   * 显示消息，Success
   * @param msg 消息内容
   * @param duration 消息显示时长，单位ms
   * @param closable 消息是否可关闭
   */
  showSuccessMessage (msg, duration = 5000, closable = true) {
    this.showMessage(msg, 'success', duration, closable)
  },
  /**
   * 显示通知,一般用于显示系统error
   * @param title 通知标题
   * @param msg 通知内容
   * @param type success、warning、info、error
   * @param duration 通知显示时长，单位ms
   * @param position 通知位置，top-left/top-right/bottom-left/bottom-right
   */
  showNotification (title, msg, type = 'error', duration = 5000, position = 'bottom-right') {
    return Notification({
      title: title,
      message: msg,
      type: type,
      duration: duration,
      position: position
    })
  }
}
