<template>
  <el-collapse accordion @change="onCollapseChange()">
    <el-collapse-item v-for="blockCategory in templateDetail.blockCategoryList" :key="blockCategory.id">
      <template slot="title">
        <span style="font-weight: bold;font-size: 14px">
          {{ (enums.blockCategory.getLabelByValue(blockCategory.type)) + '_' + blockCategory.name }}
        </span>
      </template>
      <!-- 指令块内容显示 -->
      <div v-if="blockCategory.type===1">
        <ux-grid border show-overflow keep-source
                 :data="blockCategory.instructionBlockCategoryDetailList"
                 :highlightCurrentRow="false"
                 :edit-config="{trigger: 'click', mode: 'cell'}"
                 style="width: 100%"
                 :key="uuid">
          <ux-table-column type="index" title="序号" min-width="60" align="center"/>
          <ux-table-column type="index" title="星时偏移基准" min-width="120" align="center">
            <template v-slot="scope">
              <span>{{ scope.row.offsetTimeType === 1 ? '任务开始时间' : '任务结束时间' }}</span>
            </template>
          </ux-table-column>
          <ux-table-column type="index" title="星时偏移量" min-width="120" align="center">
            <template v-slot="scope">
              <span>{{ scope.row.offsetTime }}</span>
            </template>
          </ux-table-column>
          <ux-table-column type="index" title="描述" min-width="240" align="center">
            <template v-slot="scope">
              <span>{{ scope.row.description }}</span>
            </template>
          </ux-table-column>
          <ux-table-column field="name" title="内容" min-width="300" align="center"
                           :edit-render="{autofocus: '.el-input__inner'}">
            <!-- 非编辑模式 -->
            <template v-slot="scope">
              <!-- 固定指令 -->
              <div v-if="scope.row.instructionType===1">
                <span>{{ scope.row.instructionOption }}</span>
              </div>
              <!-- 可选指令 -->
              <div v-if="scope.row.instructionType===2">
                <el-select placeholder="请选择可选指令" :disabled="true" :value="userOption[scope.row.id]">
                  <el-option v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                             :label="item" :value="item" :key="item.id"/>
                </el-select>
                {{ JSON.parse(scope.row.instructionOption)[userOption[scope.row.id]] }}
              </div>
            </template>
            <!-- 编辑模式 -->
            <template v-slot:edit="scope">
              <!-- 固定指令 -->
              <div v-if="scope.row.instructionType===1">
                <span>{{ scope.row.instructionOption }}</span>
              </div>
              <!-- 可选指令 -->
              <div v-if="scope.row.instructionType===2">
                <el-select v-model="userOption[scope.row.id]" placeholder="请选择可选指令"
                           @change="onUserOptionChange($event,scope.row)">
                  <el-option v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                             :label="item" :value="item" :key="item.id"/>
                </el-select>
              </div>
            </template>
          </ux-table-column>
        </ux-grid>
      </div>

      <!-- 数据块内容显示 -->
      <div v-else-if="blockCategory.type===2">
        <div v-for="(categoryType,index) in blockCategory.dataBlockInstructionCategoryTypeList" :key="categoryType.id">
          <div>数据块内容{{ index }}：{{ categoryType.description }}</div>
          <div>虚拟信道号：{{ categoryType.channelCode }}</div>
          <div>星时偏移基准：{{ categoryType.offsetTimeType === 1 ? '任务开始时间' : '任务结束时间' }}</div>
          <div>星时偏移量：{{ categoryType.offsetTime }}</div>
          <ux-grid border show-overflow keep-source
                   :data="categoryType.dataBlockType.dataBlockTypeDetailList"
                   :highlightCurrentRow="false"
                   :edit-config="{trigger: 'click', mode: 'cell'}"
                   :key="uuid">
            <ux-table-column type="index" title="序号" width="60" align="center"/>
            <ux-table-column title="字节偏移量" field="byteOffset" min-width="120" align="center"/>
            <ux-table-column title="字节长度" field="byteLength" min-width="120" align="center"/>
            <ux-table-column title="描述" field="description" min-width="240" align="center"/>
            <ux-table-column field="name" title="内容" min-width="300" align="center"
                             :edit-render="{autofocus: '.el-input__inner'}">
              <!-- 非编辑模式 -->
              <template v-slot="scope">
                <!-- 固定指令 -->
                <div v-if="scope.row.valueType===1">
                  <span>{{ scope.row.valueOption }}</span>
                </div>
                <!-- 可选指令 -->
                <div v-if="scope.row.valueType===2">
                  <el-select placeholder="请选择可选数据" :disabled="true" :value="userOption[scope.row.id]">
                    <el-option v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                               :label="item" :value="item" :key="item.id"/>
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div v-if="scope.row.valueType===3">
                  <el-input :placeholder="(scope.row.valueOption?`选填，默认值${scope.row.valueOption}`:'必填')+'，十六进制'"
                            :disabled="true" :value="userOption[scope.row.id]"/>
                </div>
              </template>
              <!-- 编辑模式 -->
              <template v-slot:edit="scope">
                <!-- 固定指令 -->
                <div v-if="scope.row.valueType===1">
                  <span>{{ scope.row.valueOption }}</span>
                </div>
                <!-- 可选指令 -->
                <div v-if="scope.row.valueType===2">
                  <el-select v-model="userOption[scope.row.id]" placeholder="请选择可选数据"
                             @change="onUserOptionChange($event,scope.row)">
                    <el-option v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                               :label="item" :value="item" :key="item.id"/>
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div v-if="scope.row.valueType===3">
                  <el-input :placeholder="scope.row.description" v-model="userOption[scope.row.id]"
                            @input="onUserOptionChange($event,scope.row)"/>
                </div>
              </template>
            </ux-table-column>
          </ux-grid>
          <el-divider/>
        </div>
      </div>
    </el-collapse-item>
  </el-collapse>
</template>

<script>
import enums from '../enums/enums'
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import store from 'store/store'

export default {
  data () {
    return {
      userOption: {},
      uuid: '',
      enums: enums
    }
  },
  mounted () {
    this.$EventBus.$on('generateInstruction', () => {
      this.generateInstruction()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('generateInstruction')
  },
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionChange (value, object) {
      this.$set(this.userOption, object.id, value)
    },
    /**
     * 用于解决Table样式错误问题
     */
    onCollapseChange () {
      this.uuid = this.$fun.getUUID()
    },
    async generateInstruction () {
      store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', '指令生成中...')
      /* 生成指令前校验内容 */
      if (!this.checkOptions()) {
        store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', '选项校验不通过...')
        return
      }

      /* 生成指令 */
      let promise = await InstructionTemplateModel.generateTemplateInstruction(this.satellite.id, this.condition.templateId,
        this.condition.startTime, this.condition.endTime, this.userOption)

      let instructionContent = ''
      promise.data.info.forEach((templateInstruction, index) => {
        let blockCategory = this.templateDetail.blockCategoryList[index]
        instructionContent += ((blockCategory.type === 1 ? '指令块' : '数据块') + '_' + blockCategory.name + '\r\n')
        instructionContent += (templateInstruction + '\r\n\r\n')
      })
      store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', instructionContent)
    },
    /**
     * 校验用于生成指令的内容
     */
    checkOptions () {
      /* 校验时间 */
      if (!this.condition.startTime || !this.condition.endTime) {
        this.$toastUtil.showMessage('任务时间为空！', 'error')
        return false
      }

      /* 校验选项 */
      for (let i = 0; i < this.templateDetail.blockCategoryList.length; i++) {
        let blockCategory = this.templateDetail.blockCategoryList[i]
        let insType = blockCategory.type
        if (insType === enums.blockCategory.INSTRUCTION_BLOCK.value) { // 程控指令块
          let wrongData = blockCategory.instructionBlockCategoryDetailList.find(categoryDetail => {
            return categoryDetail.instructionType === 2 && !this.userOption[categoryDetail.id]
          })
          if (wrongData) {
            this.$toastUtil.showMessage(`${wrongData.description}，选项为空！`, 'error')
            return false
          }
        } else if (insType === enums.blockCategory.DATA_BLOCK.value) { // 程控数据块
          let wrongData = null
          blockCategory.dataBlockInstructionCategoryTypeList.forEach(dataBlockInstructionCategoryType => {
            wrongData = dataBlockInstructionCategoryType.dataBlockType.dataBlockTypeDetailList.find(dataBlockTypeDetail => {
              return (dataBlockTypeDetail.type === 2 && !this.userOption[dataBlockTypeDetail.id]) ||
                (dataBlockTypeDetail.type === 3 && !dataBlockTypeDetail.valueOption && !this.userOption[dataBlockTypeDetail.id])
            })
          })
          if (wrongData) {
            this.$toastUtil.showMessage(`${wrongData.description}，选项为空！`, 'error')
            return false
          }
        }
      }
      return true
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite,
      templateDetail: state => state.instructionGenerator.templateDetail,
      condition: state => state.instructionGenerator.condition
    })
  },
  watch: {
    templateDetail (newVal, oldVal) {
      this.userOption = {}
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
