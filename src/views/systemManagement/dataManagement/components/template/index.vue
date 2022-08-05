<template>
  <div>
    <!-- 常用模板 -->
    <TemplateList />
    <!-- 已配置规则 -->
    <ConfigureRuleList />
    <!-- 创建新规则 -->
  </div>
</template>

<script>
import TemplateList from './TemplateList'
import ConfigureRuleList from './ConfigureRuleList'

export default {
  components: {
    TemplateList,
    ConfigureRuleList,
  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
</style>
