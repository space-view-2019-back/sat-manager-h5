<template>
  <div>
    <!-- 1.常用模板 -->
    <!-- <TemplateList /> -->
    <!-- 2.已配置规则 -->
    <ConfigTable v-bind="$attrs" />
  </div>
</template>

<script>
import TemplateList from './TemplateList'
import CornerButton from 'components/CornerButton'
import ConfigTable from './ConfigTable.vue'

export default {
  components: {
    TemplateList,
    CornerButton,
    ConfigTable,
  },
  methods: {},
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
/* 切换到绘制流程图面板 */
.corner-button {
  position: fixed;
  right: 15px;
  bottom: 10px;
  z-index: 999;
}
</style>
