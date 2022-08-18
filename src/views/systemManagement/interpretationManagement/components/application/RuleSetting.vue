<template>
  <div class="rule-container">
    <rule-setting-item :key="1" status="success" v-bind="$attrs" />
    <rule-setting-item :key="2" status="fail" v-bind="$attrs" />
  </div>
</template>

<script>
import RuleSettingItem from './RuleSettingItem.vue'
export default {
  components: { RuleSettingItem },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  mounted() {},
  beforeDestroy() {},
  methods: {},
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
