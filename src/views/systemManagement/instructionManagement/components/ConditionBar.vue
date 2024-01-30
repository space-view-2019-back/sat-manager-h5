<template>
  <div class="instruction-management__main-container">
    <div class="instruction-management-bar__label-container">
      <p>指令查询：</p>
    </div>
    <div class="instruction-management__condition-container">
      <el-form :inline="true">
        <el-form-item label="跨组查询:">
          <el-checkbox
            v-model="condition.isCrossGroup"
            @change="changeCrossGroupStatus"
          ></el-checkbox>
        </el-form-item>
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
            v-model="condition.insData"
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
          :loading="addInsLoading"
          @click="handleInstruction('addInstruction')"
        >
          添加指令
        </el-button>
        <el-badge
          :value="checkOrApproveCount"
          :hidden="checkOrApproveCount === 0"
          :max="99"
        >
          <el-button
            size="small"
            plain
            :loading="loading"
            v-if="auth('approveIns', $route, satellite) && satellite"
            @click="handleInstruction('checkOrApproveInstruction')"
          >
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#iconusercheck" />
            </svg>
            校对审批
          </el-button>
        </el-badge>
        <el-popconfirm
          :title="`确认删除？`"
          @confirm="handleInstruction('batchDeleteInstruction')"
        >
          <el-button
            size="small"
            plain
            class="confirm-button"
            slot="reference"
            icon="el-icon-delete"
            :loading="delInsLoading"
          >
            批量删除
          </el-button>
        </el-popconfirm>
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
        isCrossGroup: false, // 是否跨组
        type: null,
        insData: '',
      },
      loading: false,
      timer: null,
      isDestroy: false, // 当前组件是否被销毁
      checkOrApproveCount: 0,
      addInsLoading: false,
      delInsLoading: false,
    }
  },
  methods: {
    /**
     * 修改跨组状态
     */
    changeCrossGroupStatus() {
      this.$EventBus.$emit('updateInsTable', null, {
        ...this.condition,
      })
    },
    /**
     * 切换指令类型
     */
    changeType() {
      this.updateInsTable()
    },
    /**
     * 文字前端过滤
     */
    filterByKeyWords() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.updateInsTable()
      }, 200)
    },
    // 前端或后端更新数据
    updateInsTable() {
      const { isCrossGroup } = this.condition
      if (isCrossGroup) {
        // 后端更新
        this.$EventBus.$emit('updateInsTable', null, {
          ...this.condition,
        })
      } else {
        // 前端更新
        this.$EventBus.$emit('filterInsTable', {
          ...this.condition,
        })
      }
    },
    /**
     * 处理指令
     * @param {'addInstruction' | 'checkOrApproveInstruction' | 'exportInstruction'} type
     */
    async handleInstruction(type) {
      if (type === 'addInstruction') {
        const users = await this.getApplyInfoMap()
        this.$EventBus.$emit('addInstruction', users || {})
      } else if (type === 'exportInstruction') {
        this.$EventBus.$emit('exportInstruction')
      } else if (type === 'checkOrApproveInstruction') {
        this.loading = true
        const promise1 = await InstructionGroupModel.getManageList({
          groupIdList: [],
          current: 1,
          size: 10,
        })
        const promise2 = await InstructionGroupModel.getGroupMapping()
        if (promise1.data.status && promise2.data.status) {
          this.checkOrApproveCount = promise1.data.info.total
          this.$EventBus.$emit(
            'checkOrApproveInstruction',
            promise1.data.info,
            promise2.data.info
          )
        }
        this.loading = false
      } else if (type === 'batchDeleteInstruction') {
        this.$EventBus.$emit('batchDeleteInstruction')
      }
    },
    /**
     * 获取主任设计师
     */
    async getApplyInfoMap() {
      this.addInsLoading = true
      const promise = await InstructionGroupModel.getOperateUser({
        satelliteId: this.satellite.id,
        operateType: 1, // 添加
      })
      this.addInsLoading = false
      if (promise.data.status) {
        return promise.data.info
      }
    },
    /**
     * 获取校对和审批消息数
     */
    async getCheckOrApproveCount() {
      const promise = await InstructionGroupModel.getManageCount()
      if (promise.data.status) {
        this.checkOrApproveCount = parseFloat(promise.data.info)
      }
    },
    /**
     * 自动监听校对和审批消息，每隔5秒刷新一次
     */
    async startAutoCheckOrApproveMesssage() {
      while (true) {
        if (this.isDestroy) {
          break
        }
        await this.getCheckOrApproveCount()
        await this.$threadUtil.sleep(1000 * 5)
      }
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
  async mounted() {
    this.$EventBus.$on('updateCheckOrApproveCount', () => {
      this.getCheckOrApproveCount()
    })
    // 处理loading
    this.$EventBus.$on('setLoading', (field, value) => {
      this[field] = value
    })
    await this.startAutoCheckOrApproveMesssage()
  },
  beforeDestroy() {
    this.$EventBus.$off('updateCheckOrApproveCount')
    this.$EventBus.$off('setLoading')
    this.isDestroy = true
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.instruction-management__main-container {
  flex: 1;
  display: flex;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #fff;
  height: 75px;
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
      .el-badge {
        margin: 0 18px;
        position: relative;
        top: -1px;
        ::v-deep .el-badge__content.is-fixed {
          right: 16px;
        }
      }
      ::v-deep .el-button {
        color: #409eff;
        border-color: #409eff;
        padding: 8px;
        &:hover {
          color: #fff;
          background-color: #409eff;
        }
      }
      .confirm-button.el-button {
        color: #f56c6c;
        border-color: #f56c6c;
        margin-right: 16px;
        &:hover {
          color: #fff;
          background-color: #f56c6c;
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
