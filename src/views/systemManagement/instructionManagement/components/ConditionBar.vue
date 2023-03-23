<template>
  <div class="instruction-management__main-container">
    <div class="instruction-management-bar__label-container">
      <p>指令查询：</p>
    </div>
    <div class="instruction-management__condition-container">
      <el-form :inline="true">
        <!-- 模板选择 -->
        <el-form-item label="指令类型:">
          <el-select
            size="small"
            v-model="condition.type"
            placeholder="请选择指令类型"
            @change="changeType"
            clearable
          >
            <el-option label="直接指令" :value="1"></el-option>
            <el-option label="间接指令" :value="2"></el-option>
            <el-option label="程控指令块" :value="3"></el-option>
            <el-option label="程控数据块" :value="4"></el-option>
          </el-select>
        </el-form-item>
        <!-- 时间选择器 -->
        <el-form-item label="指令搜索:">
          <el-input
            size="small"
            type="text"
            placeholder="请输入指令代号/文件代号/指令名称/指令数据"
            v-model="condition.keyWords"
            @input="filterByKeyWords"
            suffix-icon="el-icon-search"
            class="time-duration-input"
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="right-btns">
        <el-button
          size="small"
          plain
          icon="el-icon-plus"
          @click="handleInstruction('addInstruction')"
        >
          添加指令
        </el-button>
        <el-button
          size="small"
          plain
          :loading="checkLoading"
          v-if="auth('checkIns', $route, satellite) && satellite"
          @click="handleInstruction('checkInstruction')"
        >
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconzhiling" />
          </svg>
          校对指令
        </el-button>
        <el-button
          size="small"
          plain
          :loading="approveLoading"
          v-if="auth('approveIns', $route, satellite) && satellite"
          @click="handleInstruction('approveInstruction')"
        >
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconusercheck" />
          </svg>
          审批指令
        </el-button>
        <el-button
          size="small"
          plain
          icon="el-icon-download"
          @click="handleInstruction('exportInstruction')"
        >
          导出指令
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import { mapState } from 'vuex'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  data() {
    return {
      options: [],
      condition: {
        type: null,
        keyWords: '',
      },
      checkLoading: false,
      approveLoading: false,
      timer: null,
    }
  },
  methods: {
    /**
     * 切换指令类型
     */
    changeType(type) {
      this.$EventBus.$emit('updateInsTable', null, 'keepGroupId', {
        type,
      })
    },
    /**
     * 文字前端过滤
     */
    filterByKeyWords(keyWords) {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.$EventBus.$emit('filterInsTable', keyWords)
      }, 200)
    },
    /**
     * 处理指令
     * @param {'addInstruction' | 'checkInstruction' | 'approveInstruction' | 'exportInstruction'} type
     */
    async handleInstruction(type) {
      if (type === 'addInstruction' || type === 'exportInstruction') {
        this.$EventBus.$emit(type)
      } else if (type === 'checkInstruction') {
        this.checkLoading = true
        const promise = await InstructionGroupModel.getInsList({
          groupIdList: [],
          satelliteId: this.satellite.id,
          status: 1,
        })
        if (promise.data.status) {
          this.$EventBus.$emit('checkOrApprove', 'check', promise.data.info)
        }
        this.checkLoading = false
      } else if (type === 'approveInstruction') {
        this.approveLoading = true
        const promise = await InstructionGroupModel.getInsList({
          groupIdList: [],
          satelliteId: this.satellite.id,
          status: 3,
        })
        if (promise.data.status) {
          this.$EventBus.$emit('checkOrApprove', 'approve', promise.data.info)
        }
        this.approveLoading = false
      }
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.instruction-management__main-container {
  flex: 1;
  display: flex;
  // flex-shrink: 0;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #fff;
  height: 55px;
  .instruction-management-bar__label-container {
    background-color: #f8f8f8;
    height: 100%;
    width: 95px;
    min-width: 95px;
    display: flex;
    align-items: center;

    > p {
      color: #515a6e !important;
      margin-left: 10%;
      font-weight: 600;
    }
  }

  .instruction-management__condition-container {
    width: calc(100% - 95px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    .el-form {
      margin-left: 10px;
    }

    .right-btns {
      padding-right: 10px;
      ::v-deep .el-button {
        color: #409eff;
        border-color: #409eff;
        &:hover {
          color: #fff;
          background-color: #409eff;
        }
      }
      ::v-deep .icon {
        margin-right: 4px;
        font-size: 12px !important;
        height: 12px !important;
      }
    }
    .el-form-item {
      //margin-left: 2% !important;
      margin-bottom: 0 !important;
    }

    .time-type-select {
      width: 110px;
    }

    .el-date-editor.el-input,
    .time-duration-input {
      width: 310px !important;
      margin-left: 10px;
    }
  }
}
</style>
