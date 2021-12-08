<!-- 指令选择框组件 -->
<template>
  <div class="instruction-chose__main-container">
    <!-- 指令挑选框 -->
    <el-card
      shadow="never"
      :body-style="{padding:'0px'}"
      class="ins-container">

      <el-tabs
        style="height: 100%!important;"
        tab-position="left"
        v-model="insChose.activeInsType"
        @tab-click="onActiveInsTypeChange">
        <el-tab-pane :name="type" :label="type" v-for="type in insChose.insTypes" :key="type">
          <el-card shadow="never" :body-style="{padding:'0px'}">
            <!-- 指令搜索框 -->
            <div class="ins-search-container">
              <p>指令查询</p>
              <el-input
                v-model="insSelected.queryInsName"
                @input="queryInsByName"
                placeholder="请输入指令名称"/>
            </div>

            <!--  指令选择Table -->
            <u-table
              :data="insChose.insList"
              use-virtual beautifyTable stripe
              size="small" empty-text="暂无数据..."
              :excess-rows="0" :row-height="40"
              :border="false" :height="getInsChoseTableHeight"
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

              <u-table-column v-if="permissions.includes(`${menu.id}:manage`)"
                              label="指令数据 " align="center" min-width="100">
                <template slot-scope="scope">
                  <div v-text="scope.row.content" @dblclick="onSelectIns(scope.row)"/>
                </template>
              </u-table-column>
            </u-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane style="padding: 15px;" name="自定义注入数据" label="自定义注入数据" key="自定义注入数据">
          <el-form label-width="75px" size="medium">
            <el-form-item label="数据类型:">
              <el-select v-model="insChose.dataBlock.type">
                <el-option :key="3" label="程控数据块" :value="3"/>
                <el-option :key="4" label="程控指令块" :value="4"/>
              </el-select>
            </el-form-item>
            <el-form-item label="数据描述:">
              <el-input size="medium" v-model="insChose.dataBlock.description"></el-input>
            </el-form-item>
            <el-form-item label="数据内容:">
              <el-input type="textarea" :rows="15" v-model="insChose.dataBlock.content"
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
    <el-card
      shadow="never"
      class="ins-selected-container"
      :body-style="{padding:'0 2% 0 2%',height:'100%'}">
      <!-- 选择快速序列 -->
      <div class="fast-sequence-container">
        <p>快速指令序列</p>
        <el-select
          v-model="insSelected.insSequence.selectedInsSequenceId"
          filterable clearable
          placeholder="请选择快速序列"
          @change="onInsSequenceChange"
          @clear="onInsSequenceChange">
          <el-option
            v-for="item in insSelected.insSequence.sequenceList"
            :key="item.id"
            :label="item.label"
            :value="item.id">
            <el-tooltip
              class="item"
              effect="dark"
              placement="top"
              :content="item.description||'无序列描述'">
              <span>{{ item.label }}</span>
            </el-tooltip>
          </el-option>
        </el-select>
      </div>

      <!-- 已选指令 -->
      <el-card shadow="never" :body-style="{padding:'0px'}">
        <div>
          <u-table
            empty-text="暂无数据..."
            ref="insSelectedTable"
            beautifyTable size="small"
            show-body-overflow="tooltip"
            :border="false" :row-height="40"
            :height="getInsSelectedTableHeight"
            :key="insSelected.table.key"
            :row-class-name="markFixedInstruction">
            <u-table-column label="序号" type="index" align="center" width="45"/>
            <u-table-column label="固定" align="center" width="45">
              <template slot-scope="{row}">
                <svg
                  v-if="row.isFixed"
                  @click="unfixedInstruction(row)"
                  t="1630486657931" class="icon" viewBox="0 0 1024 1024" version="1.1"
                  xmlns="http://www.w3.org/2000/svg" p-id="7795" width="200" height="200"
                  style="cursor: pointer">
                  <path
                    d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                    p-id="7796" fill="#2c2c2c"></path>
                </svg>
                <svg
                  v-else
                  @click="fixedInstruction(row)"
                  t="1630486657931" class="icon" viewBox="0 0 1024 1024" version="1.1"
                  xmlns="http://www.w3.org/2000/svg" p-id="7795" width="200" height="200"
                  style="cursor: pointer">
                  <path
                    d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                    p-id="7796" fill="#bfbfbf"></path>
                </svg>
              </template>
            </u-table-column>
            <u-table-column label="代号" prop="code" align="center" width="50"/>
            <u-table-column label="指令名称" prop="name" align="center" min-width="140"/>
            <u-table-column label="指令数据" v-if="permissions.includes(`${menu.id}:manage`)"
                            prop="content" align="center" min-width="90"/>
            <u-table-column align="center" label="前后判" width="65">
              <template slot-scope="{row}">
                <el-switch v-model="row.instructionSendType"/>
              </template>
            </u-table-column>
            <u-table-column align="center" label="操作" width="130">
              <template slot-scope="{row}">
                <el-button
                  v-if="permissions.includes(`${menu.id}:sendDirectly`)"
                  class="operation-button" type="warning" size="mini"
                  :disabled="queueStatus===2"
                  @click="showSendConfirmDialog(1,[row])">
                  发送
                </el-button>
                <el-button
                  size="mini"
                  type="danger"
                  class="operation-button"
                  @click="onRemoveIns(row.uuid)">
                  移除
                </el-button>
              </template>
            </u-table-column>
          </u-table>
        </div>
      </el-card>
      <!-- 插入方式选择 -->
      <div class="insert-method-container">
        <p>队列选项：</p>
        <el-radio v-model="insSelected.insertMethod" :label="1">插入队列当前位置</el-radio>
        <el-radio v-model="insSelected.insertMethod" :label="2">追加至当前队列</el-radio>
      </div>

      <!-- 发送与保存为快速序列 -->
      <div class="send-operation-container"
           v-if="permissions.includes(`${menu.id}:manage`)">
        <el-button
          size="mini"
          @click="onInsSequenceDialogOpen"
          :disabled="!insSelected.table.data.length">
          保存为快速序列
        </el-button>
        <el-button
          size="mini"
          type="primary"
          @click="showSendConfirmDialog(2,insSelected.table.data)"
          :disabled="!queueStatus||!insSelected.table.data.length">
          发送序列
        </el-button>
      </div>
    </el-card>

    <!-- 保存为快速序列Dialog   -->
    <el-dialog title="快速序列" :visible.sync="insSelected.insSequence.isShowDialog">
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
        <u-table-column label="是否前后判" align="center" min-width="100">
          <template slot-scope="{row}">
            <el-switch v-model="row.instructionSendType"/>
          </template>
        </u-table-column>
      </u-table>
      <div style="display: flex;justify-content: flex-end">
        <el-button @click="saveInsSequence">保存序列</el-button>
      </div>
    </el-dialog>

    <!-- 直接发送Dialog -->
    <SendConfirmDialog ref="SendConfirmDialog"/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import Sortable from 'sortablejs/modular/sortable.core.esm.js'
import UserModel from 'api/sat-user/UserModel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import SendConfirmDialog from './SendConfirmDialog'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {
    SendConfirmDialog
  },
  data () {
    return {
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
      }
    }
  },
  mounted () {
    this.initInsSelectedTableDrag()
    this.$EventBus.$on('refreshSelectedInsTable', () => {
      this.refreshSelectedInsTable()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshSelectedInsTable')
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
          animation: 400,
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
            this.$nextTick(() => {
              /* 重新赋值 */
              this.setSelectedInsTableData(this.insSelected.table.data)
              /* 重绘dom后sortable失效，重新初始化 */
              this.initInsSelectedTableDrag()
            })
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
      let selectedInsArr = this.insSelected.table.data
      let index = selectedInsArr.findIndex(item => {
        return item.uuid === uuid
      })
      let currentIns = selectedInsArr[index]
      if (currentIns.isFixed) {
        this.$toastUtil.showErrorMessage(`指令 ${currentIns.name} 已被固定，请解除固定后移除！`, 2000)
        return
      }
      selectedInsArr.splice(index, 1)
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
     * 添加自定义注入数据
     */
    addDataBlock () {
      let content = this.insChose.dataBlock.content.replaceAll(/\s*/g, '')
      if (!content.startsWith('03')) {
        this.$toastUtil.showMessage('自定义上注数据格式错误，不以03开头,', 'error')
        return
      }
      if (content.length % 32 !== 0) {
        this.$toastUtil.showMessage('自定义上注数据长度不正确，请检查长度,', 'error')
        return
      }
      let ins = {
        code: 'Block',
        name: this.insChose.dataBlock.description,
        content: content,
        type: this.insChose.dataBlock.type,
        instructionSendType: true,
        uuid: this.$fun.getUUID()
      }
      this.insSelected.table.data.push(this.$objectUtil.deepClone(ins))
      this.setSelectedInsTableData(this.insSelected.table.data)
      this.$toastUtil.showMessage('自定义上注数据添加成功,', 'success')
      this.insChose.dataBlock.description = ''
      this.insChose.dataBlock.content = ''
      this.insChose.dataBlock.type = 3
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
      this.setSelectedInsTableData(this.insSelected.table.data)
    },
    /**
     * 插入指令到待发送队列
     */
    async insertInsList (stationId) {
      if (!this.insSelected.table.data.length) {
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
      this.insSelected.table.data.forEach(item => {
        if (item.id) { /* 有id，为直接指令或间接指令 */
          insList.push({
            id: item.id,
            sendType: item.instructionSendType ? 1 : 4 // 1-需要前后判 4-不需要前后判
          })
        } else {
          insList.push({
            sendType: item.instructionSendType ? 1 : 4, // 1-需要前后判 4-不需要前后判
            dataBlock: {
              insType: item.type,
              content: item.content,
              description: item.name
            }
          })
        }
      })

      let promise = await InstructionModel.insertIns(this.currentPlan.id, this.insSelected.insertMethod, insList, stationId)
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showSuccessMessage('序列发送成功！')
        let fixedIns = this.insSelected.table.data.filter(item => item.isFixed)
        this.setSelectedInsTableData(fixedIns)
      }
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
      /* 判断是否是清除已选序列 */
      if (!insSequenceId) {
        this.setSelectedInsTableData([])
        return
      }
      /* 用户选择了序列 */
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
      this.setSelectedInsTableData(this.$objectUtil.deepClone(instructions))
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
        await this.queryInsSequence() // 重新查询用户序列
        this.$toastUtil.showMessage('快速序列保存成功！', 'success')
        return
      }
      this.$toastUtil.showMessage(`快速序列保存失败！原因：${promise.data.desc}`, 'error')
    },
    /**
     * 显示指令发送确认Dialog
     */
    showSendConfirmDialog (type, insList) {
      if (this.$arrayUtil.isEmpty(insList)) {
        this.$toastUtil.showErrorMessage('未选择待发送指令！')
        return
      }
      this.$refs.SendConfirmDialog.showDialog(type, insList)
    },
    /**
     * 直接/间接指令直接发送
     */
    async sendInsDirectly (stationId, row) {
      let promise = await InstructionModel.insertBlindIns(this.currentPlan.id, row.id, stationId, this.satellite.id)
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showMessage(`${row.name} 指令,直接发送成功！`, 'success')
        /* 非固定指令才进行移除 */
        if (!row.isFixed) {
          this.onRemoveIns(row.uuid)
        }
      }
    },
    /**
     * 数据块/指令块直接发送
     */
    async sendBlockDirectly (stationId, row) {
      let insInfo = {
        content: row.content,
        description: row.name,
        insType: row.type
      }
      let promise = await InstructionModel.insertBlindBlockIns(this.currentPlan.id, insInfo, stationId, this.satellite.id)
      if (promise.data.status) {
        store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
        this.$toastUtil.showMessage(`${row.name} 指令,直接发送成功！`, 'success')
        /* 非固定指令才进行移除 */
        if (!row.isFixed) {
          this.onRemoveIns(row.uuid)
        }
      }
    },
    /**
     * 固定指令
     */
    fixedInstruction (row) {
      this.$set(row, 'isFixed', true)
      this.$toastUtil.showSuccessMessage(`指令 ${row.name} 已固定！`, 2000)
    },
    /**
     * 解除固定指令
     */
    unfixedInstruction (row) {
      this.$set(row, 'isFixed', false)
      this.$toastUtil.showSuccessMessage(`指令 ${row.name} 已解除固定！`, 2000)
    },
    /**
     * 标记已固定指令
     */
    markFixedInstruction (data) {
      let row = data.row
      if (row.isFixed) {
        return 'fixed-instruction'
      }
      return ''
    },
    /**
     * 强制已选指令Table重新渲染
     */
    refreshSelectedInsTable () {
      this.$refs.insSelectedTable.reloadData(this.insSelected.table.data)
    },
    /**
     * 设置已选指令Table的数据
     */
    setSelectedInsTableData (data) {
      this.insSelected.table.data = data
      this.$refs.insSelectedTable.reloadData(this.insSelected.table.data)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite,
      currentPlan: state => state.instructionSend.currentPlan,
      queueStatus: state => state.instructionSend.queueStatus
    }),
    getInsChoseTableHeight () {
      return document.body.offsetHeight * 0.595 - 95
    },
    getInsSelectedTableHeight () {
      return document.body.offsetHeight * 0.54 - 100
    }
  },
  watch: {
    satellite (newSat, oldSat) {
      let satId = newSat.id
      if (!satId) {
        return
      }
      /* 重新获取指令类型分组 与 快速序列 */
      this.queryInstructionGroupBySatelliteId()
      this.queryInsSequence()

      /* 清空已选择指令 */
      this.setSelectedInsTableData([])
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-chose__main-container {
  display: flex;
  flex-wrap: nowrap;

  .el-card {
    border: none;
  }

  .el-card__body {
    height: 100%;
  }

  /* 指令选择框 */
  .ins-container {
    width: 50%;
    height: 100%;

    /* 指令搜索框 */
    .ins-search-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px;
      height: 30px;

      p {
        font-size: 13px;
        font-weight: bold;
        color: #515a6e;
        vertical-align: middle;
        margin-right: 2%;
      }

      .el-input {
        width: 85%;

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
      width: 20%;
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

    /* 快速序列 */
    .fast-sequence-container {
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

    /* 插入方式选择 */
    .insert-method-container {
      display: flex;
      align-items: center;
      margin-top: 5px;
    }

    /* 保存快速序列和发送 */
    .send-operation-container {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      height: 5%;

      & > .el-button {
        height: 35px;
        margin-top: 5%;
      }
    }

    /* 已选指令Table */
    .plTableBox th, .plTableBox tr, .plTableBox td, .el-table__body-wrapper {
      background: #FAFAFA;
    }

    .el-table__body-wrapper {
      height: 100% !important;
    }

    .operation-button {
      padding: 6px 10px;
    }
  }
}

/* 标红被禁用的指令 */
.instructionDisabled {
  width: 100%;
  height: 100%;
  color: darkred;
}

/* 高亮显示被固定的指令 */
.fixed-instruction {
  background: linen !important;

  td {
    background: unset !important;
  }
}
</style>
