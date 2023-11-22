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
            <span class="label">规则参数</span>
            <span class="content">请输入...</span>
          </div>
          <div>
            <span class="label">规则名称</span>
            <span class="content">NS068_动量轮X+28V工作电流异常</span>
          </div>
          <div>
            <span class="label">规则描述</span>
            <span class="content">请输入...</span>
          </div>
          <div>
            <span class="label">关联部件</span>
            <span class="content">关联部件名</span>
          </div>
          <div>
            <span class="label">校对人员</span>
            <span class="content">请输入...</span>
          </div>
          <div>
            <span class="label">审批人员</span>
            <span class="content">请输入...</span>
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
          <div class="title">触发条件</div>
          <div>
            <span class="label">参数选择</span>
            <span class="content">NS_电源速变</span>
          </div>
          <div>
            <span class="label">分类选择</span>
            <span class="content">阈值类/在范围内</span>
          </div>
          <div>
            <span class="label">起止范围</span>
            <span class="content">10 ~ 20</span>
          </div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">1</span>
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

          <div>
            <span class="label">处置方式</span>
            <span class="content">钉钉报警</span>
          </div>
          <div>
            <span class="label">消息内容</span>
            <span class="content">请输入报警信息内容</span>
          </div>
          <div>
            <span class="label">通知人员</span>
            <span class="content">渗透用户</span>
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
  data() {
    return {
      infoActiveUrl: require('images/icon/info_active.png'),
      conditionUrl: require('images/icon/condition.png'),
      conditionActiveUrl: require('images/icon/condition_active.png'),
      operateUrl: require('images/icon/operate.png'),
      operateActiveUrl: require('images/icon/operate_active.png'),
      endUrl: require('images/icon/end.png'),
      activities: [
        {
          content: '基础信息',
          timestamp: '2018-04-12 20:46',
          size: 'large',
          type: 'primary',
          icon: 'el-icon-more',
        },
        {
          content: '支持自定义颜色',
          timestamp: '2018-04-03 20:46',
          color: '#0bbd87',
        },
        {
          content: '支持自定义尺寸',
          timestamp: '2018-04-03 20:46',
          size: 'large',
        },
        {
          content: '默认样式的节点',
          timestamp: '2018-04-03 20:46',
        },
      ],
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
  margin-bottom: 10px;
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
