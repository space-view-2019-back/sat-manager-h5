<template>
  <div class="flow-editor-node route">
    <div class="top-h-line"></div>
    <el-button class="add-branch" type="primary" plain round size="mini" @click="addBranch"
      >添加分支</el-button
    >
    <div class="branches">
      <flow-branch :data="item" v-for="item in data.items" :key="item.stepId"></flow-branch>
    </div>
    <div class="bottom-h-line"></div>
    <div class="bottom-v-line"></div>
    <el-tooltip placement="right">
      <div slot="content">
        <el-button type="text">操作</el-button>
        <el-button type="text">分支</el-button>
      </div>
      <i class="el-icon-circle-plus-outline add-node-btn"></i>
    </el-tooltip>
  </div>
</template>
<script>
import FlowBranch from './FlowBranch'
import globalFunction from 'utils/globalFunction'
export default {
  name: 'FlowRoute',
  components: { FlowBranch },
  mixins: [],
  props: {
    data: Object,
  },
  data() {
    return {}
  },
  watch: {},
  computed: {},
  methods: {
    addBranch() {
      console.log(this.data)
      this.data.items.push(this.createEmptyBranch())
      // this.$EventBus.$emit('addBranch')
    },
    createEmptyBranch() {
      let card = [
        {
          form: { filters: '[]' },
          stepId: '',
          type: 'filter',
        },
        {
          behavior: {
            behaviorId: '',
            behaviorName: '',
            behaviors: [
              {
                behaviorId: '',
                behaviorName: '',
                behaviorType: 0,
                description: '',
                form: [],
                role: null,
              },
            ],
          },
          group: {
            groupDescription: '',
            groupIcon: '',
            groupId: '',
            groupName: '',
            groupNumber: 0,
            groupTheme: '#3370ff',
            groupType: 0,
          },
          stepId: '',
          type: 'card',
        },
      ]
      card[0].stepId = globalFunction.getSnowFlakeId()
      card[1].stepId = globalFunction.getSnowFlakeId()
      return card
    },
  },
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
