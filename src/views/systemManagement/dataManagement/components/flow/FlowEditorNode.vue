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
        // console.log(type)
        return 'FlowCard'
      } else if (type == 'filter') {
        // console.log(type)
        return 'FlowCondition'
      } else if (type == 'route') {
        // console.log(type)
        return 'FlowRoute'
      } else if (this.data instanceof Array) {
        // console.log('array')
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
