<template>
  <div class="notice">
    <el-dialog
      custom-class="notice-dialog"
      :visible.sync="visible"
      :close-on-click-modal="false"
      :before-close="handleClose"
      center
    >
      <div slot="title">
        <img src="~@/assets/images/notice/versionRelease.png" alt=""/>
      </div>
      <div class="new">
        发现新版本
      </div>
      <div class="content">
        <div class="title">
          {{ edition.title }} {{ edition.releaseTime ? `(${edition.releaseTime})` : '' }}
        </div>
        <div class="info" v-html="edition.content">
        </div>
      </div>
    </el-dialog>

  </div>
</template>

<script>
import ReleaseLogModel from 'api/sat-basic/ReleaseLogModel'

export default {
  data () {
    return {
      visible: false,
      edition: {}
    }
  },
  methods: {
    // 关闭回调
    async handleClose () {
      await ReleaseLogModel.readMessage({ messageId: this.edition.aliasId })
      this.visible = false
    },
    onWSMessage (messageObj) {
      this.visible = true
      this.edition = messageObj
    }
  },
  mounted () {
    this.$EventBus.$on('onNotice', (data) => this.onWSMessage(data))
  },
  beforeDestroy () {
    this.$EventBus.$off('onNotice')
  }
}
</script>

<style lang="scss" scoped>
$dialogBodyHeight: 70vh;

.notice {
  position: relative;

  ::v-deep .el-dialog__header {
    overflow: hidden;

    img {
      width: calc(100% + 1px);
      height: 260px;
    }
  }

  .new {
    position: absolute;
    top: 2%;
    left: 2%;
    font-size: 29px;
    font-weight: 600;
    color: #fff;
    font-family: cursive;

    h1 {
      font-weight: normal;
      font-size: 16px;
      text-align: right;
      transform: translateY(-10px);
    }
  }

  .content {
    margin-bottom: 20px;

    .title {
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      margin-bottom: 10px;

      span {
        font-size: 14px;
        font-weight: normal;
      }
    }

    .info {
      font-weight: 500;
      line-height: 30px;
      font-family: monospace;
    }
  }

  ::v-deep .notice-dialog {
    width: 40%;
    min-width: 600px !important;
    max-width: 800px !important;
    height: $dialogBodyHeight;
    border-radius: 8px;
    overflow: hidden;

    .el-dialog__close {
      font-size: 20px;
      color: #fff;
    }

    .el-dialog__header {
      padding: 0;
    }

    .el-dialog__body {
      padding: 15px 25px;
      height: calc(#{$dialogBodyHeight} - 280px - 55px);
      overflow: scroll !important;
    }
  }
}
</style>
