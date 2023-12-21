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
            <span class="content">{{ getRuleType }}</span>
          </div>
          <div>
            <span class="label">指令分类</span>
            <span class="content">{{ getInsClass }}</span>
          </div>
          <div>
            <span class="label">规则名称</span>
            <span class="content">{{ getRuleTitle }}</span>
          </div>
          <div>
            <span class="label">规则描述</span>
            <span class="content">{{ getRuleDesc }}</span>
          </div>
          <div>
            <span class="label">配置人员</span>
            <span class="content">XXX</span>
          </div>
          <div>
            <span class="label">校对人员</span>
            <span class="content">{{ getVerifyList }}</span>
          </div>
          <div>
            <span class="label">审批人员</span>
            <span class="content">{{ getApplyList }}</span>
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
            <span class="content">{{ getPreTimes }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ getPreFormula }}</span>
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
          <div v-if="getPreOpen">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ getPreMessage }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ getPrePersonList }}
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
            <span class="content">{{ getPostTimes }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ getPostFormula }}</span>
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
          <div v-if="getPostOpen">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ getPostMessage }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ getPostPersonList }}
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
    flowMainData: {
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
      userIdNicknameMaps: (state) => state.faultManagement.userIdNicknameMaps,
      insTypeInsListMap: (state) => state.faultManagement.insTypeInsListMap,
    }),
    getRuleType() {
      const preType = Object.keys(this.flowMainData)[0]
      switch (preType) {
        case '51':
          return '私有'
        default:
          return '公有'
      }
    },
    getInsClass() {
      const preJudge = Object.values(this.flowMainData)[0]
      if (preJudge.type === 51 && preJudge.typeId) {
        let findInstruction
        Object.values(this.insTypeInsListMap).find((list) => {
          return list.find((e) => {
            if (e.id === preJudge.typeId) {
              findInstruction = e
            }
          })
        })
        if (findInstruction) {
          return `${findInstruction.code}_${findInstruction.name}`
        }
      } else {
        switch (preJudge.type) {
          case 21:
            return '间接指令'
          case 31:
            return '程控指令块'
          case 41:
            return '程控数据块'
          default:
            return ''
        }
      }
    },
    getRuleTitle() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.ruleTitle
    },
    getRuleDesc() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.ruleDesc
    },
    getVerifyList() {
      const preJudge = Object.values(this.flowMainData)[0]
      let nicknameArr = []
      preJudge.verifyList.forEach((userId) => {
        if (this.userIdNicknameMaps[userId]) {
          nicknameArr.push(this.userIdNicknameMaps[userId])
        }
      })
      return nicknameArr.join('，')
    },
    getApplyList() {
      const preJudge = Object.values(this.flowMainData)[0]
      let nicknameArr = []
      console.log(preJudge, '---preJudge---');
      preJudge.applyList.forEach((userId) => {
        if (this.userIdNicknameMaps[userId]) {
          nicknameArr.push(this.userIdNicknameMaps[userId])
        }
      })
      return nicknameArr.join('，')
    },
    getPreTimes() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.validCount
    },
    getPreFormula() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.formula
    },
    getPreOpen() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.handleConfig.dingHandleConfig.open
    },
    getPreMessage() {
      const preJudge = Object.values(this.flowMainData)[0]
      return preJudge.handleConfig.dingHandleConfig.message
    },
    getPrePersonList() {
      const preJudge = Object.values(this.flowMainData)[0]
      let nicknameArr = []
      preJudge.handleConfig.dingHandleConfig.personList.forEach((userId) => {
        if (this.userIdNicknameMaps[userId]) {
          nicknameArr.push(this.userIdNicknameMaps[userId])
        }
      })
      return nicknameArr.join('，')
    },
    getPostTimes() {
      const preJudge = Object.values(this.flowMainData)[1]
      return preJudge.validCount
    },
    getPostFormula() {
      const preJudge = Object.values(this.flowMainData)[1]
      return preJudge.formula
    },
    getPostOpen() {
      const preJudge = Object.values(this.flowMainData)[1]
      return preJudge.handleConfig.dingHandleConfig.open
    },
    getPostMessage() {
      const preJudge = Object.values(this.flowMainData)[1]
      return preJudge.handleConfig.dingHandleConfig.message
    },
    getPostPersonList() {
      const preJudge = Object.values(this.flowMainData)[1]
      let nicknameArr = []
      preJudge.handleConfig.dingHandleConfig.personList.forEach((userId) => {
        if (this.userIdNicknameMaps[userId]) {
          nicknameArr.push(this.userIdNicknameMaps[userId])
        }
      })
      return nicknameArr.join('，')
    },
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
