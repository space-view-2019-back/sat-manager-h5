<template>
  <div>
    <!-- 选择快速序列 -->
    <div class="select-container">
      <p>快速指令序列</p>
      <el-select
        v-model="currentSequenceId"
        filterable clearable
        placeholder="请选择快速序列"
        @change="onInsSequenceChange"
        @visible-change="cancelOtherPopup"
        @clear="onInsSequenceChange">
        <el-option
          ref="elOptionRef"
          v-for="(item, index) in sequenceOptions"
          :key="item.id"
          :label="item.name"
          :value="item.id">
          <div class="sequence-option">
            <span class="detail">{{ item.name }}
              <span class="description">
                {{ item.description }}
              </span>
            </span>
            <el-popconfirm
              icon="el-icon-info"
              icon-color="red"
              title="确定删除此用户序列？"
              @confirm="removeInsSequence(item.id)">
              <i class="el-icon-delete"
                 slot="reference"
                 @click.stop="cancelOtherPopup(index)"/>
            </el-popconfirm>
          </div>
        </el-option>
      </el-select>
    </div>

    <!-- 保存为快速序列Dialog   -->
    <el-dialog title="快速序列" :visible.sync="editDialog.isVisible">
      <el-form label-width="80px">
        <el-form-item label="序列名称">
          <el-select
            v-model="editDialog.name"
            filterable
            allow-create
            clearable
            placeholder="请选择或输入序列名称"
            @change="onEditDialogInsSequenceChange">
            <el-option
              v-for="item in sequenceOptions"
              :key="item.id"
              :label="item.name"
              :value="item.name">
              <div class="sequence-option">
                <span class="detail">{{ item.name }}
                  <span class="description">
                    {{ item.description }}
                  </span>
                </span>
              </div>
            </el-option>
          </el-select>
          <span :class="editDialog.isModify?'modify-tips':'create-tips'">
            {{ this.editDialog.isModify ? '当前操作将修改原有指令序列' : '当前操作将创建新的指令序列' }}
          </span>
        </el-form-item>

        <el-form-item label="序列描述">
          <el-input placeholder="请输入序列描述" v-model="editDialog.description"/>
        </el-form-item>

        <el-form-item label="序列内容">
          <u-table
            beautifyTable
            size="small"
            empty-text="暂无数据..."
            :data="editDialog.data" :border="false"
            :row-height="40" :height="300"
            show-body-overflow="tooltip">
            <u-table-column label="序号" type="index" align="center" width="50"/>
            <u-table-column label="指令类型" align="center" width="80">
              <template slot-scope="{row}">
                {{ enums.instructionType.getLabelByValue(row.type) }}
              </template>
            </u-table-column>
            <u-table-column label="指令代号" prop="code" align="center" min-width="75"/>
            <u-table-column label="指令名称" prop="name" align="center" min-width="100"/>
            <u-table-column label="指令数据" prop="content" align="center" min-width="120"/>
          </u-table>
        </el-form-item>
      </el-form>

      <div slot="footer">
        <el-button @click="editDialog.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveInsSequence">保存序列</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { Enum } from 'utils/enum'
import UserSequenceModel from 'api/sat-basic/UserSequenceModel'

export default {
  data () {
    return {
      enums: {
        /**
         * 指令发送方式
         */
        instructionSendType: new Enum()
          .add('AUTO_SEND', '自动发送', 1)
          .add('MANUAL_SEND', '手动发送', 4),
        /**
         * 指令类型
         */
        instructionType: new Enum()
          .add('DIRECT_INSTRUCTION', '直接指令', 1)
          .add('INDIRECT_INSTRUCTION', '间接指令', 2)
          .add('PROGRAM_CONTROL_INSTRUCTION_BLOCK', '程控指令块', 3)
          .add('PROGRAM_CONTROL_DATA_BLOCK', '程控数据块', 4)
      },
      currentSequenceId: null,
      sequenceOptions: [],
      sequenceSelectMaxWidth: 100,
      editDialog: {
        isModify: false,
        id: null,
        isVisible: false,
        name: '',
        description: '',
        data: []
      }
    }
  },
  mounted () {
    this.$EventBus.$on('batchSaveInsSequence', () => {
      /* 更新快速序列 */
      this.queryInsSequence()
    })
    this.$EventBus.$on('openInsSequenceDialog', (selectedInsList) => {
      this.openInsSequenceDialog(selectedInsList)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('openInsSequenceDialog')
    this.$EventBus.$off('batchSaveInsSequence')
  },
  methods: {
    /**
     * 打开指令序列编辑Dialog
     */
    openInsSequenceDialog (selectedInsList) {
      /* 清空原值 */
      this.$objectUtil.emptyObj(this.editDialog)

      /* 打开Dialog */
      this.editDialog.isVisible = true

      /* 获取当前已选指令 */
      this.editDialog.data = selectedInsList
    },
    /**
     * 用户序列编辑框中选中序列变更触发事件
     */
    onEditDialogInsSequenceChange (sequenceName) {
      let sequence = this.sequenceOptions.find(e => e.name === sequenceName)
      this.editDialog.description = sequence ? sequence.description : ''
      this.editDialog.isModify = sequence
    },
    /**
     * 查询快速序列
     */
    async queryInsSequence () {
      let promise = await UserSequenceModel.list(this.satellite.id)
      this.sequenceOptions = promise.data.info
    },
    /**
     * 用户选择指令序列时触发
     */
    onInsSequenceChange (insSequenceId) {
      /* 判断是否是清除已选序列 */
      if (!insSequenceId) {
        this.$EventBus.$emit('setSelectedInstruction', [])
        return
      }
      /* 用户选择了序列 */
      let insSequence = this.sequenceOptions.find(e => e.id === insSequenceId)
      // /* 防止篡改原数据 */
      let instructions = []
      insSequence.userSequenceInstructions.forEach(ins => {
        ins.id = ins.instructionId
        ins.uuid = this.$fun.getUUID()
        ins.instructionSendType = this.enums.instructionSendType.AUTO_SEND.value
        instructions.push(ins)
      })
      this.$EventBus.$emit('setSelectedInstruction', this.$objectUtil.deepClone(instructions))
    },
    /**
     * 保存快速序列事件
     */
    async saveInsSequence () {
      if (!this.editDialog.name) {
        this.$toastUtil.showErrorMessage('未指定序列名称!')
        return null
      }

      /* 判断是是否是修改快速序列 */
      let sequence = this.sequenceOptions.find(e => e.name === this.editDialog.name)

      let userSequenceInstructions = this.$objectUtil.deepClone(this.editDialog.data)
      userSequenceInstructions.forEach(sequenceIns => {
        sequenceIns.instructionId = sequenceIns.id
        sequenceIns.id = null
      })

      let promise = await UserSequenceModel.saveOrUpdate({
        id: sequence ? sequence.id : null,
        name: this.editDialog.name,
        description: this.editDialog.description,
        satelliteId: this.satellite.id,
        userSequenceInstructions: userSequenceInstructions
      })
      this.editDialog.isVisible = false
      if (promise.data.status) {
        await this.queryInsSequence()
        this.$toastUtil.showMessage('快速序列保存成功！', 'success')
        return
      }
      this.$toastUtil.showMessage(`快速序列保存失败！原因：${promise.data.desc}`, 'error')
    },
    /**
     * 删除用户序列
     */
    async removeInsSequence (sequenceId) {
      let promise = await UserSequenceModel.remove(sequenceId)
      if (promise.data.status) {
        await this.queryInsSequence()
        this.$toastUtil.showMessage('用户序列删除成功！', 'success')
      }
    },
    /**
     * 取消其他弹框
     */
    cancelOtherPopup(index) {
      this.$refs.elOptionRef.forEach((e, i) => {
        if (index !== i) {
          e.$children[0]?.cancel()
        } 
      })
    },
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite
    })
  },
  watch: {
    satellite: {
      immediate: true,
      handler (newSat, oldSat) {
        let satId = newSat.id
        if (!satId) {
          return
        }
        /* 更新快速序列 */
        this.queryInsSequence()
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/* 快速序列 */
.select-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  height: 30px;

  p {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    vertical-align: middle;
    margin-left: 3%;
  }

  .el-select {
    width: 80%;

    input {
      height: 36px;
      line-height: 36px;
    }
  }
}

.sequence-option {
  display: flex;
  justify-content: space-between;
  align-items: center;

  > .detail {
    width: 95%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    & > .description {
      margin-left: 2px;
      width: 10%;
      overflow: hidden;
      color: grey;
      font-size: 11px;
    }
  }

  i {
    font-size: 15px;
    color: #409EFF;
  }

  i:hover {
    color: #F56C6C;
  }
}

$operateTipsML: 8px;
.modify-tips {
  color: #E91C1C;
  margin-left: $operateTipsML;
}

.create-tips {
  color: green;
  margin-left: $operateTipsML;
}
</style>
