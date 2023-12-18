<template>
  <div>
    <!-- group -->
    <el-timeline v-if="data.type === 'group'">
      <el-timeline-item class="active-item">
        <template #dot>
          <img :src="conditionActiveUrl" />
        </template>
        <div>
          <div class="title">触发条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('preTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.preFormula }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item>
        <template #dot>
          <img :src="endUrl" alt="" />
        </template>
        <div class="title">结束</div>
      </el-timeline-item>
    </el-timeline>
    <!-- card -->
    <el-timeline v-else>
      <el-timeline-item
        @click.native="jump(1)"
        :class="{ 'active-item': currentStep === 1 }"
      >
        <template #dot>
          <img :src="infoActiveUrl" alt="" />
        </template>
        <div>
          <div class="title">基础信息</div>
          <div>
            <span class="label">指令分类</span>
            <span class="content">{{ getInsType }}</span>
          </div>
          <div>
            <span class="label">关联指令</span>
            <span class="content">{{ getAssoIns }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click.native="jump(2)"
        :class="{ 'active-item': currentStep === 2 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 2" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发的前判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('preTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.preFormula }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click.native="jump(3)"
        :class="{ 'active-item': currentStep === 3 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 3" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发的后判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('postTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.postFormula }}</span>
          </div>
        </div>
      </el-timeline-item>

      <el-timeline-item>
        <template #dot>
          <img :src="endUrl" alt="" />
        </template>
        <div class="title">结束</div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'

export default {
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      },
    },
    currentStep: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      infoActiveUrl: require('images/icon/info_active.png'),
      conditionUrl: require('images/icon/condition.png'),
      conditionActiveUrl: require('images/icon/condition_active.png'),
      operateUrl: require('images/icon/operate.png'),
      operateActiveUrl: require('images/icon/operate_active.png'),
      endUrl: require('images/icon/end.png'),
    }
  },
  computed: {
    getInsType() {
      if (this.data.instructionId) {
        return this.data.instructionId
      }
    },
    getAssoIns() {
      if (this.data.assoIns) {
        return this.data.assoIns
      }
    },
  },
  methods: {
    jump(currentStep) {
      this.$emit('jumpStep', currentStep)
    },
    getTimes(field) {
      return this.data[field]
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-timeline-item {
  cursor: pointer;
  padding: 10px;
  border: 1px solid transparent;
  &:hover {
    background-color: #f5f7fa;
  }
  .el-timeline-item__tail {
    top: 52px;
    left: 26px;
    height: calc(100% - 64px);
  }
  .title {
    margin: 8px 0;
  }
}
.active-item {
  background-color: #f5f7fa;
  border: 1px solid #409eff;
}
::v-deep .el-timeline-item__wrapper {
  padding-left: 42px;
}
.label {
  color: #898989;
  margin-right: 36px;
}
.content {
  color: #303133;
}
</style>
