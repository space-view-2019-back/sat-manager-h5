<template>
  <div>
    <!-- 1.常用模板 -->
    <TemplateList />
    <!-- 2.已配置规则 -->
    <ConfigureRuleList />
    <!-- 3.流程图绘制面板切换按钮-->
    <CornerButton
      class="corner-button"
      :icons="['/png/save.png']"
      :click-event-names="['goFlow']"
    />
  </div>
</template>

<script>
import TemplateList from './TemplateList'
import ConfigureRuleList from './ConfigureRuleList'
import CornerButton from 'components/CornerButton'

export default {
  components: {
    TemplateList,
    ConfigureRuleList,
    CornerButton,
  },
  methods: {
    goFlow() {
      this.$emit('goFlow')
    },
  },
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
