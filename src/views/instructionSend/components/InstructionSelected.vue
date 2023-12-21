<template>
  <div>
    <div class="main-container">
      <!-- 已选指令 -->
      <u-table
        empty-text="暂无数据..."
        ref="insSelectedTable"
        beautifyTable
        size="small"
        show-body-overflow="tooltip"
        :border="false"
        :row-height="40"
        :height="getInsSelectedTableHeight"
        :key="table.key"
        :row-class-name="markFixedInstruction"
      >
        <u-table-column label="序号" type="index" align="center" width="45" />
        <u-table-column label="固定" align="center" width="45">
          <template slot-scope="{ row }">
            <svg
              v-if="row.isFixed"
              @click="unfixedInstruction(row)"
              t="1630486657931"
              class="icon"
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              p-id="7795"
              width="200"
              height="200"
              style="cursor: pointer"
            >
              <path
                d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                p-id="7796"
                fill="#2c2c2c"
              ></path>
            </svg>
            <svg
              v-else
              @click="fixedInstruction(row)"
              t="1630486657931"
              class="icon"
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              p-id="7795"
              width="200"
              height="200"
              style="cursor: pointer"
            >
              <path
                d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                p-id="7796"
                fill="#bfbfbf"
              ></path>
            </svg>
          </template>
        </u-table-column>
        <u-table-column label="代号" prop="code" align="center" width="50" />
        <u-table-column label="指令名称" prop="name" align="center" min-width="140" />
        <u-table-column
          v-if="auth('manage', $route, satellite)"
          label="指令数据"
          prop="content"
          align="center"
          min-width="90"
        />
        <u-table-column align="center" label="前后判" width="65">
          <template slot-scope="{ row }">
            <el-switch
              v-model="row.instructionSendType"
              :active-value="enums.instructionSendType.AUTO_SEND.value"
              :inactive-value="enums.instructionSendType.MANUAL_SEND.value"
            />
          </template>
        </u-table-column>
        <u-table-column align="center" label="操作" width="130">
          <template slot-scope="{ row }">
            <el-button
              v-if="auth('sendDirectly', $route, satellite)"
              class="operation-button"
              type="warning"
              size="mini"
              :disabled="queueStatus === 2"
              @click="showSendConfirmDialog(1, [row])"
            >
              发送
            </el-button>
            <el-button
              size="mini"
              type="danger"
              class="operation-button"
              @click="removeSelectedInstruction(row.uuid)"
            >
              移除
            </el-button>
          </template>
        </u-table-column>
      </u-table>

      <div v-if="auth('manage', $route, satellite)" class="send-operation-container">
        <!-- 插入方式选择 -->
        <div class="insert-method-container">
          <p>指令插入位置：</p>
          <el-radio v-model="insertMethod" :label="1">当前位置</el-radio>
          <el-radio v-model="insertMethod" :label="2">队列末尾</el-radio>
        </div>

        <!-- 发送-保存-导入 快速序列 -->
        <div>
          <el-button size="mini" @click="openInsSequenceDialog" v-if="table.data.length">
            保存为快速序列
          </el-button>

          <el-button size="mini" @click="openImportInstructionSequenceDialog" v-else>
            导入快速序列
          </el-button>

          <el-button
            size="mini"
            type="primary"
            @click="showSendConfirmDialog(2, table.data)"
            :disabled="!queueStatus || !table.data.length"
          >
            发送序列
          </el-button>
        </div>
      </div>
    </div>

    <!-- 直接发送Dialog -->
    <SendConfirmDialog ref="SendConfirmDialog" />

    <!-- 导入快速序列 -->
    <ImportInstructionSequence />
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import Sortable from 'sortablejs/modular/sortable.core.esm.js'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import SendConfirmDialog from './SendConfirmDialog'
import enums from '../enums/enums'
import authMixin from '@/mixins/authMixin'
import ImportInstructionSequence from './ImportInstructionSequence.vue'

export default {
  mixins: [authMixin],
  components: {
    SendConfirmDialog,
    ImportInstructionSequence,
  },
  data() {
    return {
      enums: enums,
      queryInsName: '',
      table: {
        data: [],
        key: '',
      },
      insertMethod: 1,
    }
  },
  mounted() {
    this.initInsSelectedTableDrag()
    this.$EventBus.$on('refreshSelectedInsTable', () => {
      this.refreshSelectedInsTable()
    })
    this.$EventBus.$on('getSelectedInstruction', () => {
      this.getSelectedInstruction()
    })
    this.$EventBus.$on('setSelectedInstruction', (data) => {
      this.setSelectedInstruction(data)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('refreshSelectedInsTable')
    this.$EventBus.$off('getSelectedInstruction')
    this.$EventBus.$off('setSelectedInstruction')
  },
  methods: {
    /**
     * 打开导入快速指令弹窗
     */
    openImportInstructionSequenceDialog() {
      this.$EventBus.$emit('openImportInstructionSequenceDialog')
    },
    addSelectedInstruction(ins) {
      ins.uuid = this.$fun.getUUID()
      ins.instructionSendType = this.enums.instructionSendType.AUTO_SEND.value // 指令默认需要前后判
      this.table.data.push(this.$objectUtil.deepClone(ins))
      this.setSelectedInstruction(this.table.data)
    },
    /**
     * 批量添加指令
     */
    batchAddSelectedInstruction(insArr) {
      insArr.forEach((e) => {
        e.uuid = this.$fun.getUUID()
        e.code = '-'
        e.name = e.description
        e.instructionSendType = 1
        this.table.data.push(this.$objectUtil.deepClone(e))
      })
      this.setSelectedInstruction(this.table.data)
    },
    /**
     * 初始化“已选指令table”拖拽事件
     */
    initInsSelectedTableDrag() {
      // this.$nextTick(() => {
      let insSelectedTable = this.$refs.insSelectedTable
      this.sortable = Sortable.create(
        insSelectedTable.$el.querySelector('.el-table__body-wrapper tbody'),
        {
          handle: '.el-table__row',
          animation: 400,
          // 拖拽结束
          onEnd: ({ item, newIndex, oldIndex }) => {
            let currRow = this.table.data.splice(oldIndex, 1)[0]
            this.table.data.splice(newIndex, 0, currRow)

            /* 变更key强制table重绘 */
            this.table.key = this.$fun.getUUID()
            this.$nextTick(() => {
              /* 重新赋值 */
              this.setSelectedInstruction(this.table.data)
              /* 重绘dom后sortable失效，重新初始化 */
              this.initInsSelectedTableDrag()
            })
          },
        }
      )
      // })
    },
    /**
     * 删除已选指令
     */
    removeSelectedInstruction(uuid) {
      let selectedInsArr = this.table.data
      let index = selectedInsArr.findIndex((item) => {
        return item.uuid === uuid
      })
      let currentIns = selectedInsArr[index]
      if (currentIns.isFixed) {
        this.$toastUtil.showErrorMessage(
          `指令 ${currentIns.name} 已被固定，请解除固定后移除！`,
          2000
        )
        return
      }
      selectedInsArr.splice(index, 1)
    },
    /**
     * 插入指令到待发送队列
     */
    async insertInsList(stationId) {
      if (!this.table.data.length) {
        this.$toastUtil.showMessage('指令队列为空！', 'error')
        return
      }

      /* 暂停圈次 */
      let suspendPromise = await InstructionModel.suspendInsSending(this.currentPlan.id)
      if (!suspendPromise.data.status) {
        return
      }

      /* 发送指令 */
      let insList = []
      this.table.data.forEach((item) => {
        if (item.id) {
          /* 有id，为直接指令或间接指令 */
          insList.push({
            id: item.id,
            sendType: item.instructionSendType,
          })
        } else {
          insList.push({
            sendType: item.instructionSendType,
            dataBlock: {
              insType: item.type,
              content: item.content,
              description: item.name,
            },
          })
        }
      })

      let promise = await InstructionModel.insertIns(
        this.currentPlan.id,
        this.insertMethod,
        insList,
        stationId
      )
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showSuccessMessage('序列发送成功！')
        let fixedIns = this.table.data.filter((item) => item.isFixed)
        this.setSelectedInstruction(fixedIns)
      }
    },
    /**
     * 打开快速序列dialog
     */
    openInsSequenceDialog() {
      this.$EventBus.$emit('openInsSequenceDialog', this.table.data)
    },
    /**
     * 显示指令发送确认Dialog
     */
    showSendConfirmDialog(type, insList) {
      if (this.$arrayUtil.isEmpty(insList)) {
        this.$toastUtil.showErrorMessage('未选择待发送指令！')
        return
      }
      this.$refs.SendConfirmDialog.showDialog(type, insList)
    },
    /**
     * 直接/间接指令直接发送
     */
    async sendInsDirectly(stationId, row) {
      let promise = await InstructionModel.insertBlindIns(
        this.currentPlan.id,
        row.id,
        stationId,
        this.satellite.id
      )
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showMessage(`${row.name} 指令,直接发送成功！`, 'success')
        /* 非固定指令才进行移除 */
        if (!row.isFixed) {
          this.removeSelectedInstruction(row.uuid)
        }
      }
    },
    /**
     * 数据块/指令块直接发送
     */
    async sendBlockDirectly(stationId, row) {
      let insInfo = {
        content: row.content,
        description: row.name,
        insType: row.type,
      }
      let promise = await InstructionModel.insertBlindBlockIns(
        this.currentPlan.id,
        insInfo,
        stationId,
        this.satellite.id
      )
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showMessage(`${row.name} 指令,直接发送成功！`, 'success')
        /* 非固定指令才进行移除 */
        if (!row.isFixed) {
          this.removeSelectedInstruction(row.uuid)
        }
      }
    },
    /**
     * 固定指令
     */
    fixedInstruction(row) {
      this.$set(row, 'isFixed', true)
      this.$toastUtil.showSuccessMessage(`指令 ${row.name} 已固定！`, 2000)
    },
    /**
     * 解除固定指令
     */
    unfixedInstruction(row) {
      this.$set(row, 'isFixed', false)
      this.$toastUtil.showSuccessMessage(`指令 ${row.name} 已解除固定！`, 2000)
    },
    /**
     * 标记已固定指令
     */
    markFixedInstruction(data) {
      let row = data.row
      if (row.isFixed) {
        return 'fixed-instruction'
      }
      return ''
    },
    /**
     * 强制已选指令Table重新渲染
     */
    refreshSelectedInsTable() {
      this.$refs.insSelectedTable.reloadData(this.table.data)
    },
    /**
     * 设置已选指令Table的数据
     */
    setSelectedInstruction(data) {
      this.table.data = data
      this.$refs.insSelectedTable.reloadData(this.table.data)
    },
    /**
     * 获取已选择指令
     */
    getSelectedInstruction() {
      return this.table.data
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      currentPlan: (state) => state.instructionSend.currentPlan,
      queueStatus: (state) => state.instructionSend.queueStatus,
    }),
    getInsSelectedTableHeight() {
      return document.body.offsetHeight * 0.54 - 70
    },
    isShowInstructionContent() {
      return this.auth('manage', this.$route, this.satellite)
    },
  },
  watch: {
    satellite(newSat, oldSat) {
      let satId = newSat.id
      if (!satId) {
        return
      }
      /* 清空已选择指令 */
      this.setSelectedInstruction([])
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/* 已选指令框 */
.main-container {
  height: 100%;
  width: 100%;

  /* 保存快速序列和发送 */
  .send-operation-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 5%;
    margin-top: 10px;

    /* 插入方式选择 */
    .insert-method-container {
      display: flex;
      align-items: center;
      margin-left: 10px;

      & > label:nth-of-type(1) {
        margin-right: 10px;
      }

      ::v-deep & .el-radio__label {
        padding-left: 4px;
      }
    }

    & > .el-button {
      height: 35px;
      margin-top: 3px;
    }
  }

  .operation-button {
    padding: 6px 10px;
  }
}

/* 高亮显示被固定的指令 */
.fixed-instruction {
  background: linen !important;

  td {
    background: unset !important;
  }
}
</style>
