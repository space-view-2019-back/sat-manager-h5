<!-- 测控任务的设置界面 -->
<template>
  <el-dialog
    width="60%"
    title="圈次指令选择"
    destroy-on-close
    :visible.sync="isVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false">

    <div class="mission-planning-instruction-chose__main-container">
      <!-- 指令挑选框 -->
      <el-card
        shadow="never"
        :body-style="{padding:'0px'}"
        class="ins-container">
        <el-tabs
          tab-position="left"
          v-model="insChose.activeInsType"
          style="height: 100%!important;"
          @tab-click="onActiveInsTypeChange">
          <el-tab-pane
            v-for="type in insChose.insTypes"
            :name="type" :label="type" :key="type">
            <el-card shadow="never" :body-style="{padding:'0px'}">
              <!-- 指令搜索框 -->
              <div class="ins-search-container">
                <p>指令查询</p>
                <el-input v-model="insSelected.queryInsName" @input="queryInsByName" placeholder="请输入指令名称"/>
              </div>
              <u-table :data="insChose.insList" use-virtual beautifyTable stripe size="small" empty-text="暂无数据..."
                       :excess-rows="0" :row-height="40" :border="false" :height="getInsChoseTableHeight"
                       show-body-overflow="tooltip" class="ins-table">
                <u-table-column label="指令代号" align="center" width="70">
                  <template slot-scope="scope">
                    <div v-text="scope.row.code" @dblclick="onSelectIns(scope.row)"/>
                  </template>
                </u-table-column>
                <u-table-column label="指令名称" align="center" min-width="200">
                  <template slot-scope="scope">
                    <div v-text="scope.row.name" :class="{instructionDisabled:scope.row.isDisable}"
                         @dblclick="onSelectIns(scope.row)"/>
                  </template>
                </u-table-column>
                <u-table-column label="指令数据 " align="center" min-width="100">
                  <template slot-scope="scope">
                    <div v-text="scope.row.content" @dblclick="onSelectIns(scope.row)"/>
                  </template>
                </u-table-column>
              </u-table>
            </el-card>
          </el-tab-pane>

          <el-tab-pane name="自定义注入数据" label="自定义注入数据" key="自定义注入数据">
            <el-form label-width="75px" size="mini">
              <el-form-item label="数据类型:">
                <el-select v-model="insChose.dataBlock.type">
                  <el-option :key="3" label="程控数据块" :value="3"/>
                  <el-option :key="4" label="程控指令块" :value="4"/>
                </el-select>
              </el-form-item>
              <el-form-item label="数据描述:">
                <el-input v-model="insChose.dataBlock.description"></el-input>
              </el-form-item>
              <el-form-item label="数据内容:">
                <el-input type="textarea" :rows="20" v-model="insChose.dataBlock.content"
                          placeholder="请输入遥测注入数据，例如：03A240FF00B00004111099B69C90033FAD202FBE0511ADEF68191099B775F002000000010C02AAAAAAAA191099B779F00501030303AAAAAAAAAAAA191099B77DF0060101090AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA447B"/>
              </el-form-item>
            </el-form>
            <div style="float: right">
              <el-button type="primary" size="small" @click="addDataBlock">确认添加</el-button>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- 已选指令框 -->
      <el-card shadow="never" :body-style="{padding:'0 2% 0 2%',height:'100%'}" class="ins-selected-container">
        <!-- 选择快速序列 -->
        <div class="fast-sequence-container">
          <p>快速指令序列</p>
          <el-select v-model="insSelected.insSequence.selectedInsSequenceId"
                     filterable placeholder="请选择快速序列" @change="onInsSequenceChange">
            <el-option v-for="item in insSelected.insSequence.sequenceList"
                       :key="item.id" :label="item.label" :value="item.id">
              <el-tooltip class="item" effect="dark" :content="item.description||'无序列描述'" placement="top">
                <span>{{ item.label }}</span>
              </el-tooltip>
            </el-option>
          </el-select>
        </div>
        <!-- 已选指令 -->
        <el-card shadow="never" :body-style="{padding:'0px'}">
          <div>
            <u-table ref="insSelectedTable" :data="insSelected.table.data"
                     beautifyTable size="small" empty-text="暂无数据..." :border="false"
                     :row-height="40" :height="getInsSelectedTableHeight"
                     show-body-overflow="tooltip" :key="insSelected.table.key">
              <u-table-column label="序号" type="index" align="center" width="50"/>
              <u-table-column label="指令代号" prop="code" align="center" min-width="70"/>
              <u-table-column label="指令名称" prop="name" align="center" min-width="140"/>
              <u-table-column label="指令数据" prop="content" align="center" min-width="100"/>
              <u-table-column align="center" label="是否前后判" min-width="125">
                <template slot-scope="{row}">
                  <el-switch v-model="row.instructionSendType"/>
                </template>
              </u-table-column>
              <u-table-column align="center" label="操作" width="60">
                <template slot-scope="{row}">
                  <i class="el-icon-error" style="font-size: 15px" @click="onRemoveIns(row.uuid)"/>
                </template>
              </u-table-column>
            </u-table>
          </div>
        </el-card>

        <!-- 发送与保存为快速序列 -->
        <div class="send-operation-container">
          <el-button size="mini" @click="onInsSequenceDialogOpen"
                     :disabled="!insSelected.table.data.length">保存为快速序列
          </el-button>
          <el-button type="primary" size="mini" @click="onConfirm">确认
          </el-button>
        </div>
      </el-card>

      <!-- 保存为快速序列Dialog   -->
      <el-dialog title="快速序列" :visible.sync="insSelected.insSequence.isShowDialog" :modal="false">
        <strong>序列名称：</strong>
        <el-input placeholder="请输入内容" v-model="insSelected.insSequence.sequenceLabel"/>
        <el-divider/>
        <strong>序列描述：</strong>
        <el-input type="textarea" :autosize="{ minRows: 3, maxRows: 3}" placeholder="请输入内容"
                  v-model="insSelected.insSequence.sequenceDescription"/>
        <el-divider/>
        <strong>序列指令：</strong>
        <u-table beautifyTable size="small" empty-text="暂无数据..." :data="insSelected.table.data"
                 :border="false" :excess-rows="0" :row-height="40" :height="400" show-body-overflow="tooltip">
          <u-table-column label="序号" type="index" align="center" width="50"/>
          <u-table-column label="指令代号" prop="code" align="center" min-width="60"/>
          <u-table-column label="指令名称" prop="name" align="center" min-width="100"/>
          <u-table-column label="指令数据" prop="content" align="center" min-width="100"/>
          <u-table-column label="指令发送方式" align="center" min-width="100">
            <template slot-scope="{row}">
              <el-switch v-model="row.instructionSendType"/>
            </template>
          </u-table-column>
        </u-table>
        <div style="display: flex;justify-content: flex-end">
          <el-button @click="saveInsSequence">保存序列</el-button>
        </div>
      </el-dialog>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import Sortable from 'sortablejs/modular/sortable.core.esm.js'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import UserModel from 'api/sat-user/UserModel'

export default {
  data () {
    return {
      isVisible: false,
      telemetryPlan: {},
      /**
       * 指令选择所用参数
       */
      insChose: {
        /* key-insType value-insList的Map */
        insTypeInsListMap: {},
        /* 指令类型Arr */
        insTypes: [],
        /* 当前选择的指令类型 */
        activeInsType: '',
        /* 指令类型对应的指令List */
        insList: [],
        /* 自定义遥测注入数据 */
        dataBlock: {
          description: '',
          type: 3,
          content: ''
        }
      },
      /**
       * 初始化状态的insChose对象
       */
      initialInsChose: {},
      /**
       * 已选指令所用参数
       */
      insSelected: {
        queryInsName: '',
        table: {
          data: [],
          key: ''
        },
        insertMethod: 1,
        insSequence: {
          sequenceList: [],
          selectedInsSequenceId: null,
          isShowDialog: false,
          sequenceLabel: '',
          sequenceDescription: ''
        }
      },
      /**
       * 初始化状态的insSelected对象
       */
      initialInsSelected: {}
    }
  },
  async mounted () {
    this.$EventBus.$on('showTelemetryPlanSetting', async (telemetryPlan) => {
      /* 恢复数据到初始状态 */
      this.insChose = this.$objectUtil.deepClone(this.initialInsChose)
      this.insSelected = this.$objectUtil.deepClone(this.initialInsSelected)
      /* 显示窗口 */
      this.isVisible = true
      this.telemetryPlan = telemetryPlan
      /* 复原圈次已选指令 */
      if (telemetryPlan.instructionList) {
        this.insSelected.table.data = this.$objectUtil.deepClone(telemetryPlan.instructionList)
      }
      /* 初始化已选指令拖拽排序 */
      this.initInsSelectedTableDrag()

      /* 获取指令类型分组与快速序列 */
      await this.queryInstructionGroupBySatelliteId()
      await this.queryInsSequence()
    })

    /* 备份初始状态对象 */
    this.initialInsChose = this.$objectUtil.deepClone(this.insChose)
    this.initialInsSelected = this.$objectUtil.deepClone(this.insSelected)
  },
  beforeDestroy () {
    this.$EventBus.$off('showTelemetryPlanSetting')
  },
  methods: {
    /**
     * 初始化“已选指令table”拖拽事件
     */
    initInsSelectedTableDrag () {
      this.$nextTick(() => {
        let insSelectedTable = this.$refs.insSelectedTable
        // 关于sortable的配置https://www.cnblogs.com/xiangsj/p/6628003.html
        this.sortable = Sortable.create(insSelectedTable.$el.querySelector('.el-table__body-wrapper tbody'), {
          handle: '.el-table__row', // Drag handle selector within list items
          animation: 300,
          // 拖拽结束
          onEnd: ({
                    item,
                    newIndex,
                    oldIndex
                  }) => {
            let currRow = this.insSelected.table.data.splice(oldIndex, 1)[0]
            this.insSelected.table.data.splice(newIndex, 0, currRow)

            /* 变更key强制table重绘 */
            this.insSelected.table.key = this.$fun.getUUID()
            /* 重绘dom后sortable失效，重新初始化 */
            this.initInsSelectedTableDrag()
          }
        })
      })
    },
    /**
     * 根据卫星ID获取指令组
     */
    async queryInstructionGroupBySatelliteId () {
      let res = await InstructionModel.queryInstructionGroupBySatelliteId(this.satellite.id)
      let result = res.data
      if (!result.status) {
        this.$toastUtil.showMessage(`获取指令信息失败,原因${result.msg}`, '')
        return
      }
      this.insChose.insTypeInsListMap = result.info
      this.insChose.insTypes = Object.keys(this.insChose.insTypeInsListMap)
      this.insChose.activeInsType = this.insChose.insTypes[0]
      this.onActiveInsTypeChange()
    },
    /**
     * 指令类型Tab Change时触发
     */
    onActiveInsTypeChange () {
      this.insChose.insList = this.insChose.insTypeInsListMap[this.insChose.activeInsType]
    },
    /**
     * 删除已选指令
     */
    onRemoveIns (uuid) {
      let index = this.insSelected.table.data.findIndex(item => {
        return item.uuid === uuid
      })
      this.insSelected.table.data.splice(index, 1)
    },
    /**
     * 根据指令名称搜索指令
     */
    queryInsByName () {
      let insName = this.insSelected.queryInsName
      if (!insName) {
        this.insChose.insList = this.insChose.insTypeInsListMap[this.insChose.activeInsType]
        return
      }
      let results = []
      Object.values(this.insChose.insTypeInsListMap).forEach((insList) => {
        results = results.concat(insList.filter(ins => {
          return ins.name.indexOf(insName) !== -1
        }))
      })
      this.insChose.insList = results
    },
    /**
     * 选择指令
     */
    onSelectIns (ins) {
      if (ins.isDisable) {
        this.$toastUtil.showMessage('此指令已禁发！', 'error')
        return
      }
      ins.uuid = this.$fun.getUUID()
      ins.instructionSendType = true // 指令默认需要前后判
      this.insSelected.table.data.push(this.$objectUtil.deepClone(ins))
    },
    /**
     * 确认指令
     */
    async onConfirm () {
      this.$EventBus.$emit('onTelemetryPlanSettingConfirmed', this.telemetryPlan, this.insSelected.table.data)
      this.$toastUtil.showMessage('圈次指令设置成功！', 'success')
      this.isVisible = false
    },
    /**
     * 快速序列dialog打开触发事件
     */
    onInsSequenceDialogOpen () {
      /* 清空原值 */
      this.insSelected.insSequence.sequenceLabel = ''
      this.insSelected.insSequence.sequenceDescription = ''
      /* 打开Dialog */
      this.insSelected.insSequence.isShowDialog = true
    },
    /**
     * 查询快速序列
     */
    async queryInsSequence () {
      let promise = await UserModel.querySequenceList(this.satellite.id)
      this.insSelected.insSequence.sequenceList = promise.data.info

      // !!!!!!!!!!!测试数据
      // this.insSelected.insSequence.sequenceList = JSON.parse('{"status":true,"info":[{"id":"1392322326093778945","name":"测试用","content":"1386145808998465536,1386145809136877568,1386145809434673152,1386145809573085184","instructionList":[{"id":"1386145808998465536","code":"K003","name":"星载机主关备开"},{"id":"1386145809136877568","code":"K007","name":"OC指令7（备用）"},{"id":"1386145809434673152","code":"K013","name":"测控相干关"},{"id":"1386145809573085184","code":"K008","name":"测控FPGA复位"}]},{"id":"1392325250962395137","name":"测试用1","content":"1386145808998465536,1386145809136877568,1386145809434673152,1386145809573085184","instructionList":[{"id":"1386145808998465536","code":"K003","name":"星载机主关备开"},{"id":"1386145809136877568","code":"K007","name":"OC指令7（备用）"},{"id":"1386145809434673152","code":"K013","name":"测控相干关"},{"id":"1386145809573085184","code":"K008","name":"测控FPGA复位"}]}]}').info
    },
    /**
     * 用户选择指令序列时触发
     */
    onInsSequenceChange (insSequenceId) {
      let insSequence = this.insSelected.insSequence.sequenceList.find(item => {
        return item.id === insSequenceId
      })
      /* 防止篡改原数据 */
      let instructions = []
      insSequence.userSequenceInstructions.forEach(item => {
        let tempIns = item.instruction
        tempIns.instructionSendType = (item.instructionSendType === 1)
        instructions.push(tempIns)
      })
      this.insSelected.table.data = this.$objectUtil.deepClone(instructions)
    },
    /**
     * 保存快速序列事件
     */
    async saveInsSequence () {
      let sequenceInsArr = this.insSelected.table.data.filter(item => {
        return item.type !== 3
      })
      let insList = sequenceInsArr.map(item => {
        return {
          instructionId: item.id,
          instructionSendType: item.instructionSendType ? 1 : 4 // 1-需要前后判 4-不需要前后判
        }
      })
      let promise = await UserModel.addQuickSequence(this.satellite.id, this.insSelected.insSequence.sequenceLabel,
        this.insSelected.insSequence.sequenceDescription, JSON.stringify(insList))
      this.insSelected.insSequence.isShowDialog = false
      if (promise.data.status) {
        await this.queryInsSequence() // 刷新快速序列
        this.$toastUtil.showMessage('快速序列保存成功！', 'success')
        return
      }
      this.$toastUtil.showMessage(`快速序列保存失败！原因：${promise.data.desc}`, 'error')
    },
    /**
     * 添加自定义注入数据
     */
    addDataBlock () {
      if (!this.insChose.dataBlock.content.startsWith('03')) {
        this.$toastUtil.showMessage('自定义上注数据格式错误，不以03开头,', 'error')
        return
      }
      if (this.insChose.dataBlock.content.length % 64 !== 0) {
        this.$toastUtil.showMessage('自定义上注数据长度不正确，请检查长度,', 'error')
        return
      }
      let ins = {
        code: 'Block',
        name: this.insChose.dataBlock.description,
        content: this.insChose.dataBlock.content,
        type: this.insChose.dataBlock.type,
        instructionSendType: true,
        uuid: this.$fun.getUUID()
      }
      this.insSelected.table.data.push(this.$objectUtil.deepClone(ins))
      this.$toastUtil.showMessage('自定义上注数据添加成功,', 'success')
      this.insChose.dataBlock.description = ''
      this.insChose.dataBlock.content = ''
      this.insChose.dataBlock.type = 3
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    }),
    getInsChoseTableHeight () {
      return document.body.offsetHeight * 0.60 - 60
    },
    getInsSelectedTableHeight () {
      return document.body.offsetHeight * 0.60 - 90
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.mission-planning-instruction-chose__main-container {
  display: flex;
  flex-wrap: nowrap;
  height: 60vh;

  /* 指令选择框 */
  .ins-container {
    width: 50%;
    height: 100%;

    .el-card__body {
      height: 100%;
    }

    /* 指令搜索框 */
    .ins-search-container {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 0 10px 0;
      height: 5vh;

      p {
        font-size: 13px;
        font-weight: bold;
        color: #515a6e;
        vertical-align: middle;
        margin-right: 2%;
      }

      .el-input {
        width: 60%;

        input {
          height: 36px;
          width: 100%;
        }
      }
    }

    /* 指令table */
    .ins-table {
      tr {
        cursor: pointer;

        td {
          padding: 0 !important;

          .cell {
            height: 100%;
            padding: 0 !important;
            user-select: none;

            div {
              height: 100%;
              width: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
            }
          }
        }
      }
    }

    /* el-tabs样式 */
    .el-tabs__header {
      width: 14%;
      height: 100%;
      min-width: 100px;
      margin-right: 1px !important;

      .el-tabs__nav-wrap {
        padding: 0 !important;
      }

      .el-tabs__nav-prev, .el-tabs__nav-next {
        display: none;
      }

      .el-tabs__nav {
        height: 100%;
        overflow-y: scroll;
      }
    }

    /* el-tabs中的选项item */
    .el-tabs__item {
      color: gray;
      font-size: 12px;
      text-align: center !important;
    }
  }

  /* 已选指令框 */
  .ins-selected-container {
    width: 50%;
    height: 100%;
    margin-left: 5px;

    /* 已选指令容器 */
    .el-card {
      height: 78%;
    }

    /* 快速序列 */
    .fast-sequence-container {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 0 10px 0;
      height: 10%;

      p {
        font-size: 13px;
        font-weight: bold;
        color: #515a6e;
        vertical-align: middle;
        margin-right: 2%;
      }

      .el-select {
        width: 80%;

        input {
          height: 36px;
          line-height: 36px;
        }
      }
    }

    /* 保存快速序列和发送 */
    .send-operation-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 2%;
      height: 5%;
    }

    /* 已选指令Table */
    .plTableBox th, .plTableBox tr, .plTableBox td, .el-table__body-wrapper {
      background: #FAFAFA;
    }
  }
}

.instructionDisabled {
  width: 100%;
  height: 100%;
  color: darkred;
}
</style>
