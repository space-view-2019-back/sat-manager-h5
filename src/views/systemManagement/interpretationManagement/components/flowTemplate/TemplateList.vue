<template>
  <div class="flow-template-container">
    <div class="flow-template-container-title">常用模板</div>
    <div class="flow-template-container-list">
      <TemplateListItem
        v-for="(item, index) in ConfigureRuleOptions"
        :item="item"
        :key="index"
      />
    </div>
  </div>
</template>

<script>
import TemplateListItem from './TemplateListItem'
export default {
  components: {
    TemplateListItem,
  },
  data() {
    return {
      ConfigureRuleOptions: [
        {
          mode: 'create',
          /* 默认间接指令公共前/后判,另外还有3*、 4*,可以在选择分类中再次修改 */
          type: 20,
          interpretationName: '指令判读',
          subInterpretationName: '指令公共前/后判',
        },
        {
          mode: 'create',
          /* 指令私有前/后判 */
          type: 50,
          interpretationName: '指令判读',
          subInterpretationName: '指令私有前/后判',
        },
        {
          mode: 'create',
          /* 非自定义指令101, 自定义102, 在选择分类中可再次修改 */
          type: 101, //
          interpretationName: '卫星健康判读',
          subInterpretationName: '参数判读报警',
        },
        {
          mode: 'create',
          type: 201,
          interpretationName: '卫星健康判读',
          subInterpretationName: '故障诊断处置',
        },
      ],
    }
  },
  created() {},
  methods: {},
  computed: {},
}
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
