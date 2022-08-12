<template>
  <div class="rule-list-item" @click="useTemplate">
    <div class="rule-list-item-desc">
      <span>当xx时，执行xxxx</span>
    </div>
    <div class="rule-list-item-detail">
      <div class="rule-list-item-detail-left">
        <div class="group-icon-first">
          <img
            class="img-2cumX"
            src="http://sf1-ttcdn-tos.pstatp.com/obj/appbuilder/icon/lark_flow_message.png"
          />
        </div>
        <div class="group-icon-arrow">
          <i class="el-icon-arrow-right"></i>
        </div>
        <div class="group-icon-last">
          <img
            class="img-2cumX"
            src="http://sf1-ttcdn-tos.pstatp.com/obj/appbuilder/icon/lark_flow_sheet.png"
          />
        </div>
      </div>
      <div class="rule-list-item-detail-right">
        <el-button>使用</el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {};
  },
  created() {},
  methods: {
    useTemplate() {
      this.$EventBus.$emit('useTemplate')
    }
  },
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-list-item {
  width: 220px;
  margin: 10px 10px 0;
  height: 133px;
  padding: 0 24px;
  background-color: white;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  transition: all 0.3s;
  cursor: pointer;
  &:hover {
    border: 1px solid #3370ff;
    .el-button {
      background-color: #3370ff;
      color: #fff;
    }
  }
  &-desc {
    font-weight: 500;
    font-size: 14px;
    color: #1f2329;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    margin: 24px 0 24px 0;
  }
  &-detail {
    display: flex;
    justify-content: space-between;
    &-left {
      display: flex;
      align-items: center;
      .group-icon-first, .group-icon-last {
        background-color: #f8f9fa;
        border-radius: 4px;
        width: 40px;
        height: 40px;
        display: flex;
        justify-content: center;
        align-items: center;
        img {
          width: 36px;
        }
      }
      .group-icon-arrow {
        width: 36px;
        text-align: center;
        font-size: 18px;
      }

    }
  }
}
</style>
