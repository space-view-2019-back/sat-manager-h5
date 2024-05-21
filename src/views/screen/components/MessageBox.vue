<template>
  <div class="message-box">
    <div class="time">{{ keyInformation.insertTime }}</div>
    <div class="title">{{ keyInformation.title }}</div>
    <pre><div class="message" v-html="getHtml(keyInformation.message)"></div></pre>
  </div>
</template>

<script>
export default {
  props: {
    keyInformation: {
      type: Object,
      default: () => {
        return {
          insertTime: '',
          title: '',
          message: '',
        }
      },
    },
  },
  data() {
    return {}
  },
  methods: {
    getHtml(message) {
      const html = message.replace(/\n\n|\r\n\r\n/g, '\r\n')
      return html
    },
  },
}
</script>

<style lang="scss" scoped>
.message-box {
  position: relative;
  padding-left: 33px;
  padding-right: 8px;
  color: #fff;
  margin-top: 12px;
  &::before {
    position: absolute;
    content: '';
    left: 8px;
    top: 8px;
    height: calc(100% - 8px);
    width: 1px;
    background: #5d5d5d;
  }
  .time {
    position: relative;
    height: 20px;
    color: #fff;
    font-size: 12px;
    margin-top: 12px;
    &::before {
      position: absolute;
      content: '';
      left: -25px;
      top: 8px;
      width: 13px;
      height: 2px;
      background: #6dffe9;
    }
  }
  pre {
    margin: 0;
  }
  .title,
  .message {
    color: #ffffff99;
    font-size: 12px;
    font-family: 'Open Sans';
  }
}
</style>
