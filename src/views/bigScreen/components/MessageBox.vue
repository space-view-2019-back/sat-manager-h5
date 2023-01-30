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
$gray-color: #9ba3aa;
.message-box {
  padding-right: 10px;
  color: #fff;
  margin-top: 12px;
  .time {
    color: $gray-color;
    font-size: 12px;
    margin-top: 12px;
  }
  pre {
    margin: 0;
  }
  .title,
  .message {
    font-family: '微软雅黑';
    font-size: 13px;
  }
}
</style>
