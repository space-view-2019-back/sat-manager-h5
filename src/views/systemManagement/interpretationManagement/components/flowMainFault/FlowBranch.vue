<template>
  <div class="flow-editor-node branch">
    <div class="top-line-mask"></div>
    <div class="top-v-line"></div>
    <div class="nodes">
      <flow-condition :data="data" />
      <flow-editor-node
        v-for="item in data.children"
        :data="item"
        :key="item.id"
      ></flow-editor-node>
    </div>
    <div class="bottom-v-line"></div>
    <div class="bottom-line-mask"></div>
  </div>
</template>
<script>
export default {
  name: 'FlowBranch',
  components: {
    FlowEditorNode: () => import('./FlowEditorNode'),
    FlowCondition: () => import('./FlowCondition'),
  },
  mixins: [],
  props: {
    data: Object,
  },
  data() {
    return {}
  },
  watch: {},
  computed: {},
  methods: {},
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
