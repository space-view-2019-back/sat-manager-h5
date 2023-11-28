<template>
  <div>
    <el-timeline>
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
            <span class="label">规则类型</span>
            <span class="content">{{ mockData.basicInfo?.ruleType }}</span>
          </div>
          <div>
            <span class="label">指令分类</span>
            <span class="content">{{ mockData.basicInfo?.insClass }}</span>
          </div>
          <div>
            <span class="label">规则名称</span>
            <span class="content">{{ mockData.basicInfo?.ruleName }}</span>
          </div>
          <div>
            <span class="label">规则描述</span>
            <span class="content">{{ mockData.basicInfo?.ruleDesc }}</span>
          </div>
          <div>
            <span class="label">配置人员</span>
            <span class="content">XXX</span>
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
          <div class="title">触发前判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ mockData.preCondition.times }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">X+1</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click.native="jump(3)"
        :class="{ 'active-item': currentStep === 3 }"
      >
        <template #dot>
          <img :src="operateUrl" alt="" v-if="currentStep < 3" />
          <img :src="operateActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">执行操作</div>
          <div v-if="mockData.preCondition.operate.dingTalk.open">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ mockData.preCondition.operate.dingTalk.message }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ mockData.preCondition.operate.dingTalk.persons }}
              </span>
            </div>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click.native="jump(4)"
        :class="{ 'active-item': currentStep === 4 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 4" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发后判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ mockData.postCondition.times }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">X+1</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click.native="jump(5)"
        :class="{ 'active-item': currentStep === 5 }"
      >
        <template #dot>
          <img :src="operateUrl" alt="" v-if="currentStep < 5" />
          <img :src="operateActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">执行操作</div>
          <div v-if="mockData.postCondition.operate.dingTalk.open">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ mockData.postCondition.operate.dingTalk.message }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ mockData.postCondition.operate.dingTalk.persons }}
              </span>
            </div>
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
    mockData: {
      type: Object,
      default: () => {
        return {}
      },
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
    ...mapState({
      currentStep: (state) => state.faultManagement.currentStep,
    }),
  },
  methods: {
    jump(currentStep) {
      store.commit('faultManagement/SET_CURRENT_STEP', currentStep)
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
