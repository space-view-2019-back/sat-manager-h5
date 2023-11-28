<template>
  <div class="config-tables">
    <div class="config-tables-header">
      <div class="header-left">
        <el-button
          type="text"
          v-for="item in tabs"
          :key="item"
          :class="{ '--active-tab': item === activeTab }"
          @click="changeTab(item)"
        >
          {{ item }}
        </el-button>
      </div>
      <div class="header-right">
        <el-input
          placeholder="请输入"
          size="small"
          suffix-icon="el-icon-search"
        ></el-input>
        <SwitchButton
          v-if="activeTab === '校审中心'"
          left="我评审的"
          right="我发起的"
          @change="change"
          :activeValue="activeValue"
        />
        <el-button v-else size="small" @click="openConfigDrawer" icon="el-icon-plus">
          新增
        </el-button>
      </div>
    </div>
    <div class="config-tables-body">
      <ParamConfig v-if="activeTab === '参数规则'" :flexHeight="flexHeight" />
      <FaultPlan v-if="activeTab === '故障预案'" :flexHeight="flexHeight" />
      <InstructionRule v-if="activeTab === '指令规则'" :flexHeight="flexHeight" />
      <VerifyOrApply v-if="activeTab === '校审中心'" :flexHeight="flexHeight" />
    </div>
    <!-- 新增drawer -->
    <ConfigDrawer />
  </div>
</template>

<script>
import SwitchButton from '@/components/SwitchButton.vue'
import ParamConfig from './ParamConfig.vue'
import FaultPlan from './FaultPlan.vue'
import InstructionRule from './InstructionRule.vue'
import VerifyOrApply from './VerifyOrApply.vue'
import ConfigDrawer from '../configDrawer/index.vue'
import store from 'store/store'
import { mapState } from 'vuex'
import {
  createParamTemplate,
  // fault as createFaultTemplate,
  createFaultTemplate,
  createInstructionTemplate,
} from '../data/mockData'

export default {
  components: {
    SwitchButton,
    ParamConfig,
    FaultPlan,
    InstructionRule,
    VerifyOrApply,
    ConfigDrawer,
  },
  props: {
    flexHeight: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      tabs: ['参数规则', '故障预案', '指令规则', '校审中心'],
      activeValue: true,
    }
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
    }),
  },
  methods: {
    changeTab(tab) {
      store.commit('faultManagement/SET_ACTIVE_TAB', tab)
    },
    change(v) {
      this.activeValue = v
    },
    openConfigDrawer() {
      store.dispatch('faultManagement/initData')
      if (this.activeTab === '参数规则') {
        store.commit('faultManagement/SET_STEP_COUNT', 3)
        store.commit('faultManagement/SET_MOCK_DATA', createParamTemplate())
      } else if (this.activeTab === '故障预案') {
        store.commit('faultManagement/SET_STEP_COUNT', 3)
        store.commit('faultManagement/SET_MOCK_DATA', createFaultTemplate())
      } else if (this.activeTab === '指令规则') {
        store.commit('faultManagement/SET_STEP_COUNT', 5)
        store.commit('faultManagement/SET_MOCK_DATA', createInstructionTemplate())
      }
      this.$EventBus.$emit('showApplication', this.activeTab)
    },
  },
}
</script>

<style lang="scss" scoped>
.config-tables {
  .config-tables-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 60px;
    padding: 0 12px;
    font-size: 12px;

    .header-left {
      flex: 1;
      .el-button {
        border-radius: 0;
        border: 2px solid transparent;
        color: #4b4b4b;
        font-size: 12px;
        margin: {
          left: 16px;
          right: 16px;
        }
        &:hover {
          color: #409eff;
        }
      }
      .--active-tab.el-button {
        color: #409eff;
        border-bottom: 2px solid #409eff;
      }
    }
    .header-right {
      width: 420px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      .el-input {
        width: 250px;
        margin-right: 12px;
      }
    }
  }
}
</style>
