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
        console.log(type);
        return 'Card'
      } else if (type == 'filter') {
        console.log(type);
        return 'Condition'
      } else if (type == 'route') {
        console.log(type);
        return 'Route'
      } else if (this.data instanceof Array) {
        console.log('array');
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
