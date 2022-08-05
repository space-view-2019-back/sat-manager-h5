<template>
  <div class="rule-container">
    <!-- 规则选项 -->
    <div class="rule-option">
      <div class="rule-option-title">规则选项</div>
      <el-select v-model="ruleValue" placeholder="后判规则不通过时">
        <el-option
          v-for="item in ruleOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </div>
    <!-- 处置选项 -->
    <div class="handle-option">
      <div class="handle-option-title">处置选项</div>
      <el-select v-model="ruleValue" placeholder="重新发送/跳过指令">
        <el-option
          v-for="item in ruleOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </div>
    <!-- 发送间隔 -->
    <div class="send-interval">
      <div class="send-interval-title">发送间隔</div>
      <el-input v-model="sendIntervalValue" placeholder="请输入发送间隔"></el-input>
    </div>
    <!-- 重试次数 -->
    <div class="retry-count">
      <div class="retry-count-title">重试次数</div>
      <el-input v-model="retryCountValue" placeholder="请输入重试次数"></el-input>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      ruleValue: '',
      sendIntervalValue: '',
      retryCountValue: '',
      ruleOptions: [
        {
          value: '选项1',
          label: '选项1',
        },
        {
          value: '选项2',
          label: '选项2',
        },
      ],
    }
  },
  computed: {},
  mounted() {},
  beforeDestroy() {},
  methods: {},
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-option,
.handle-option,
.send-interval,
.retry-count {
  margin-bottom: 22px;
  &-title {
    font-size: 18px;
    margin-bottom: 8px;
    font-family: '微软雅黑';
  }
  .el-select {
    width: 100%;
  }
}
</style>
