<template>
  <div class="flow-editor-node route">
    <div class="top-h-line"></div>
    <el-button
      class="add-branch"
      type="primary"
      plain
      round
      size="mini"
      @click="addBranch"
    >
      添加分支
    </el-button>
    <div class="branches">
      <flow-branch
        :data="item"
        v-for="item in data.children"
        :key="item.id"
      ></flow-branch>
    </div>
    <div class="bottom-h-line"></div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn bottom-btn">
      <div class="expand-bottom-btn"></div>
      <div class="add-node-btn-con">
        <div @click="addBranchOrCard('card')">
          <svg class="flow-icon">
            <use :xlink:href="'#iconleidian'" />
          </svg>
          <span>操作</span>
        </div>
        <div @click="addBranchOrCard('branch')">
          <svg class="flow-icon">
            <use :xlink:href="'#iconfenzhi'" />
          </svg>
          <span>分支</span>
        </div>
      </div>
    </i>
  </div>
</template>
<script>
import FlowBranch from './FlowBranch'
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
      this.$EventBus.$emit('addSiblingBranch', this.data)
    },
    /**
     * 添加分支或操作
     * @param { 'branch' | 'card' } type
     */
    addBranchOrCard(type) {
      if (type === 'branch') {
        this.$EventBus.$emit('addBranch', this.data)
      } else {
        this.$EventBus.$emit('addCard', this.data)
      }
    },
  },
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped>
.add-node-btn-con {
  background-color: #fff;
  display: none;
  position: absolute;
  padding: 10px;
  left: 34px;
  top: -12px;
  width: 180px;
  border-radius: 4px;
  z-index: 9;
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.075);
  div {
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 76px;
    padding: 4px;
    border-radius: 4px;
    span {
      padding: 4px;
      font-size: 14px;
    }
    .flow-icon {
      width: 1em;
      height: 1em;
      vertical-align: -0.15em;
      fill: #1677ff;
      overflow: hidden;
    }
  }
  & > div:hover {
    background-color: #4d82ff33;
  }
  &:after {
    content: '';
    position: absolute;
    background-color: #fff;
    width: 10px;
    height: 10px;
    border-top: solid 4px #fff;
    border-right: solid 4px #fff;
    transform: rotate(-135deg);
    left: -3px;
    top: 18px;
    z-index: -1;
  }
}
.bottom-btn {
  position: relative;
  &:hover .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}
.expand-bottom-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 35px;
  height: 35px;
  &:hover + .bottom-btn .add-node-btn-con {
    display: flex !important;
    justify-content: space-between;
  }
}
</style>
