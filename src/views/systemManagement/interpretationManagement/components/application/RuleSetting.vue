<template>
  <div class="rule-container">
    <rule-setting-item
      :key="1"
      :currentConfig="getSuccessConfig"
      status="success"
      v-bind="$attrs"
    />
    <rule-setting-item
      :key="2"
      :currentConfig="getFailConfig"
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
