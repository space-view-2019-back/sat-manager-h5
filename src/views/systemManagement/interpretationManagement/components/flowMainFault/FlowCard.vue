<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container" @click="handleCard">
      <div class="larkflow-steps-empty-card">
        <i
          class="el-icon-close filter-close"
          v-if="data.id !== '1'"
          @click.stop="delCard"
        ></i>
        <div class="larkflow-card-title">标题</div>
        <!-- 有数据时 -->
        <div class="larkflow-card-content" v-if="true">
          <div class="instruction-content">
            <span class="instruction-content-title">已选指令:</span>
            <span class="instruction-content-detail">
              {{ getCurrentInsDetail }}
            </span>
          </div>
          <div class="pre-formula">
            <span class="pre-formula-title">前判公式:</span>
            <span>{{ getPreFormula }}</span>
          </div>
          <div class="post-formula">
            <span class="post-formula-title">后判公式:</span>
            <span>{{ getPostFormula }}</span>
          </div>
        </div>

        <!-- 没有数据时，显示按钮 -->
        <div v-else class="larkflow-steps-empty-card-area">
          <el-button type="primary" icon="el-icon-plus" circle></el-button>
        </div>
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn bottom-btn" v-if="!data.parentId">
      <div class="expand-bottom-btn"></div>
      <div class="bottom-btn-hover">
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
    <i
      class="el-icon-circle-plus-outline add-node-btn"
      v-else
      @click="addBranchOrCard('card')"
    ></i>
  </div>
</template>
<script>
import { mapState } from 'vuex'
export default {
  components: {},
  mixins: [],
  props: {
    data: Object,
  },
  data() {
    return {
      currentIns: null,
    }
  },
  computed: {
    ...mapState({
      /* key-指令类型 value-指令Arr 的Map */
      insTypeInsListMap: (state) => state.flowManagement.insTypeInsListMap,
    }),
    getCurrentInsDetail() {
      let insId = this.data.instructionId
      if (!insId) return '无'
      let results = []
      Object.values(this.insTypeInsListMap).forEach((insList) => {
        results = results.concat(
          insList.filter((ins) => {
            return ins.id.indexOf(insId) !== -1
          })
        )
      })
      if (results[0]) {
        this.currentIns = results[0]
        return `${this.currentIns['code']} - ${this.currentIns['name']}`
      }
      return '无'
    },
    getPreFormula() {
      return this.data.preFormula || '无'
    },
    getPostFormula() {
      return this.data.postFormula || '无'
    },
  },
  methods: {
    handleCard() {
      console.log(this.data)
      this.$EventBus.$emit('showApplicationFault', this.data)
    },
    delCard() {
      this.$EventBus.$emit('delCard', this.data)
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
  beforeDestroy() {},
}
</script>
<style lang="scss" scoped>
/* 删除卡片按钮 */
.filter-close {
  position: absolute;
  right: 12px;
  font-size: 18px;
}
.larkflow-card-title {
  color: #fff !important;
}
.larkflow-card-content {
  color: #555;
  width: 276px;
  height: 98px;
  padding: 10px;
  border: 1px dotted #8b8b8b;
  border-radius: 5px;
  background-color: #e7f7ff;
  overflow: auto;
  .instruction-content,
  .pre-formula,
  .post-formula {
    display: flex;
    &-title {
      display: inline-block;
      min-width: 72px;
      font-weight: bold;
    }
    &-detail {
      display: inline-block;
      white-space: nowrap;
      width: calc(100% - 72px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
.bottom-btn-hover {
  background-color: #fff;
  display: none;
  position: absolute;
  padding: 10px;
  left: 34px;
  top: -12px;
  width: 180px;
  border-radius: 8px;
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
  &:hover .bottom-btn-hover {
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
  &:hover + .bottom-btn .bottom-btn-hover {
    display: flex !important;
    justify-content: space-between;
  }
}
</style>
