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
          :placeholder="getPlaceholder"
          size="small"
          suffix-icon="el-icon-search"
          :value="filterText"
          @input="inputText"
          clearable
        ></el-input>
        <SwitchButton
          v-if="activeTab === '校审中心'"
          :names="names"
          @change="change"
          :activeValue="activeValue"
        />
        <!-- packageNameTree避免级联回显失败和搜索参数无值的bug -->
        <el-button v-else size="small" @click="openConfigDrawer" icon="el-icon-plus">
          新增
        </el-button>
      </div>
    </div>
    <div class="config-tables-body">
      <ParamConfig
        v-if="activeTab === '参数规则'"
        :flexHeight="flexHeight"
        :unitIdOptions="unitIdOptions"
      />
      <FaultPlan v-if="activeTab === '故障预案'" :flexHeight="flexHeight" />
      <InstructionRule v-if="activeTab === '指令规则'" :flexHeight="flexHeight" />
      <VerifyOrApply
        v-if="activeTab === '校审中心'"
        :activeValue="activeValue"
        :flexHeight="flexHeight"
      />
    </div>
  </div>
</template>

<script>
import SwitchButton from '@/components/SwitchButton'
import ParamConfig from './ParamConfig'
import FaultPlan from './FaultPlan'
import InstructionRule from './InstructionRule'
import VerifyOrApply from './VerifyOrApply'
import store from 'store/store'
import { mapState } from 'vuex'
import { createTemplate } from '../data/basicData'

export default {
  components: {
    SwitchButton,
    ParamConfig,
    FaultPlan,
    InstructionRule,
    VerifyOrApply,
  },
  props: {
    flexHeight: {
      type: Number,
      default: 0,
    },
    unitIdOptions: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tabs: ['参数规则', '故障预案', '指令规则', '校审中心'], // #临时修改
      // tabs: ['参数规则', '校审中心'],
      names: [
        { label: '待处理的', value: 1 },
        { label: '我收到的', value: 2 },
        { label: '我发起的', value: 3 },
      ],
      activeValue: 1,
    }
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
      satellite: (state) => state.commonState.satellite,
      packageNameTree: (state) => state.faultManagement.packageNameTree,
      filterText: (state) => state.faultManagement.filterText,
    }),
    getPlaceholder() {
      const key = this.activeTab
      switch (key) {
        case '参数规则':
          return '请输入规则名称/规则名称'
        case '故障预案':
          return '请输入故障编号/故障名称'
        case '指令规则':
          return '请输入规则名称/关联指令'
        case '校审中心':
          return '搜索规则名称或摘要'
        default:
          return '请输入'
      }
    },
  },
  methods: {
    inputText(value) {
      store.commit('faultManagement/SET_FILTER_TEXT', value)
    },
    changeTab(tab) {
      store.commit('faultManagement/SET_ACTIVE_TAB', tab)
      this.inputText('')
    },
    change(v) {
      this.activeValue = v
    },
    async openConfigDrawer() {
      if (!this.satellite?.id) {
        this.$message.error('当前卫星不存在')
        return
      }
      if (!this.packageNameTree || this.packageNameTree.length === 0) {
        this.$message.error('参数树列表获取失败，请刷新页面后重试')
        return
      }
      store.dispatch('faultManagement/initData')
      store.commit('faultManagement/SET_READONLY', false)
      const flowMainData = {}
      let preJudge = createTemplate()
      if (this.activeTab === '参数规则') {
        preJudge.type = 101
        preJudge.satelliteId = this.satellite.id
        flowMainData['101'] = preJudge
      } else if (this.activeTab === '故障预案') {
        preJudge.type = 201
        preJudge.satelliteId = this.satellite.id
        flowMainData['201'] = preJudge
        // 临时新增
        preJudge.handleConfig.config = {
          open: false,
          content: [],
        }
      } else if (this.activeTab === '指令规则') {
        // 默认 公有-间接指令
        let postJudge = createTemplate()
        preJudge.type = 21
        postJudge.type = 22
        preJudge.satelliteId = postJudge.satelliteId = this.satellite.id
        flowMainData['21'] = preJudge
        flowMainData['22'] = postJudge
      }
      store.commit('faultManagement/SET_FLOW_MAIN_DATA', flowMainData)
      this.$EventBus.$emit('showApplication', true)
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
      max-width: 520px;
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
