<template>
  <div class="template-list-item" @click="useTemplate">
    <div class="template-list-item-title">
      <span>{{ item.interpretationName }}</span>
    </div>
    <div class="template-list-item-detail">
      <span>{{ item.subInterpretationName }}</span>
    </div>
    <el-button class="flex-center">使用模板</el-button>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    item: Object,
  },
  data() {
    return {};
  },
  created() {},
  methods: {
    useTemplate() {
      this.$EventBus.$emit('useTemplate', this.item)
    }
  },
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.template-list-item {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 175px;
  height: 103px;
  padding: 14px 17px 12px;
  margin: 10px 10px 0;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(240, 240, 240, 1);
  transition: all 0.3s;
  border-radius: 12px;
  cursor: pointer;
  filter: blur(0px);
  &:hover {
    border: 1px solid #3370ff;
    .el-button {
      background-color: #3370ff;
      color: #fff;
    }
  }
  &-title {
    color: rgba(42, 130, 228, 1);
    font-size: 16px;
    font-weight: 500;
  }
  &-detail {
    color: rgba(112, 112, 112, 1);
    font-size: 14px;
    line-height: 14px;
    font-weight: 400;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    word-break: break-all;
  }
  .el-button {
    margin-left: 50%;
    transform: translateX(-50%);
    width: 113px;
    height: 32px;
    border: 1px solid rgba(42, 130, 228, 1);
    border-radius: 3px;
  }
}
</style>
