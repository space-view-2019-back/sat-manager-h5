<template>
  <div class="flow-template-container">
    <div class="flow-template-container-title">常用模板</div>
    <div class="flow-template-container-list">
      <TemplateListItem v-for="(_, index) in 5" :key="index" />
    </div>
  </div>
</template>

<script>
import TemplateListItem from "./TemplateListItem";
export default {
  components: {
    TemplateListItem,
  },
  data() {
    return {};
  },
  created() {},
  methods: {
  },
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.flow-template-container {
  margin: 5px 5px 0 0;
  background-color: rgb(245, 246, 247);
  border-radius: 5px;
  box-shadow: 0px 2px 2px 1px rgba(0, 0, 0, 0.02);
  padding: 10px;
  &-title {
    color: #444;
    font-size: 18px;
    margin-left: 20px;
    font-weight: 700;
  }
  &-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
}
</style>
