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
    data: Object,
  },
  data() {
    return {}
  },
  watch: {},
  computed: {
    compName() {
      let type = this.data.type
      if (type === 'instruction') {
        return 'FlowCard'
      } else if (type == 'filter') {
        return 'FlowCondition'
      } else if (type == 'branch') {
        /* route内的children是横向排列，data.items至少两个 */
        return 'FlowRoute'
      }
    },
  },
  methods: {},
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
