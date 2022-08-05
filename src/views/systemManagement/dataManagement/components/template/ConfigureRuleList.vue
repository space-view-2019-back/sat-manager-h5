<template>
  <div class="rule-container">
    <div class="rule-container-title">已配置规则</div>
    <ConfigureRuleListFilterBar />
    <div class="rule-container-list">
      <ConfigureRuleListItem v-for="(_, index) in 5" :key="index" />
    </div>
  </div>
</template>

<script>
import ConfigureRuleListFilterBar from "./ConfigureRuleListFilterBar";
import ConfigureRuleListItem from "./ConfigureRuleListItem";

export default {
  components: {
    ConfigureRuleListFilterBar,
    ConfigureRuleListItem,
  },
  data() {
    return {};
  },
  created() {},
  methods: {},
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-container {
  padding: 10px;
  background-color: rgb(245, 246, 247);
  border-radius: 5px;
  margin: 5px 5px 0 0;
  box-shadow: 0px 2px 2px 1px rgba(0, 0, 0, 0.02);
  &-title {
    color: #333;
    margin-left: 20px;
    font-weight: 700;
    font-size: 18px;
  }
  &-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
}
</style>
