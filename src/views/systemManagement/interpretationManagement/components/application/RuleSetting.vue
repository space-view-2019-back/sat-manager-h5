<template>
  <div class="rule-container">
    <rule-setting-item
      v-if="isShowSuccessConfig"
      :key="1"
      :currentConfig="getSuccessConfig"
      status="success"
      v-bind="$attrs"
    />
    <rule-setting-item
      v-else
      :key="2"
      :currentConfig="getFailConfig"
      :type="ruleData.type"
      status="fail"
      v-bind="$attrs"
    />
  </div>
</template>

<script>
import RuleSettingItem from './RuleSettingItem.vue'
export default {
  components: { RuleSettingItem },
  props: {
    ruleData: Object,
  },
  computed: {
    getSuccessConfig() {
      return this.ruleData['successHandleConfig']
    },
    getFailConfig() {
      return this.ruleData['failHandleConfig']
    },
    /* 故障判读规则时显示成功配置，其余情况显示失败配置 */
    isShowSuccessConfig() {
      return this.ruleData.type === 201
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-container {
  &-check {
    margin: 20px;
    text-align: center;
  }
}
</style>
