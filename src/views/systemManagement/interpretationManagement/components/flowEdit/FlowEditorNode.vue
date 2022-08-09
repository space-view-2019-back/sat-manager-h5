<template>
  <component :is="compName" :data="data"></component>
</template>
<script>
import FlowCard from './FlowCard'
import FlowRoute from './FlowRoute'
import FlowBranch from './FlowBranch'
import FlowCondition from './FlowCondition'
export default {
  name: 'FlowEditorNode',
  componentName: 'FlowEditorNode',
  components: { FlowCard, FlowRoute, FlowBranch, FlowCondition },
  mixins: [],
  props: {
    data: [Array, Object],
  },
  data() {
    return {}
  },
  watch: {},
  computed: {
    compName() {
      let type = this.data.type
      if (type === 'card') {
        return 'FlowCard'
      } else if (type == 'filter') {
        return 'FlowCondition'
      } else if (type == 'route') {
        /* route内的children是横向排列，data.items至少两个 */
        return 'FlowRoute'
      } else if (this.data instanceof Array) {
        /* 只有根节点才存在这种类型 */
        return 'FlowBranch'
      }
    },
  },
  methods: {},
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
