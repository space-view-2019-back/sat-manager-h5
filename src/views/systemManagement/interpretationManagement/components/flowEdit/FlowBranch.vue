<template>
  <div class="flow-editor-node branch">
    <div class="top-line-mask"></div>
    <div class="top-v-line"></div>
    <div class="nodes">
      <flow-editor-node
        :data="item"
        v-for="item in data"
        :key="item.stepId"
      ></flow-editor-node>
    </div>
    <div class="bottom-v-line"></div>
    <div class="bottom-line-mask"></div>
  </div>
</template>
<script>
export default {
  name: 'FlowBranch',
  components: { FlowEditorNode: () => import('./FlowEditorNode') },
  mixins: [],
  props: {
    data: Array,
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
