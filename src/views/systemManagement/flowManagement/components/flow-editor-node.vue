<template>
  <component :is="compName" :data="data"> </component>
</template>
<script>
import Card from './card'
import Route from './route'
import Branch from './branch'
import Condition from './condition'
export default {
  name: 'FlowEditorNode',
  componentName: 'FlowEditorNode',
  components: { Card, Route, Branch, Condition },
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
        return 'Card'
      } else if (type == 'filter') {
        return 'Condition'
      } else if (type == 'route') {
        return 'Route'
      } else if (this.data instanceof Array) {
        return 'Branch'
      }
    },
  },
  methods: {},
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
