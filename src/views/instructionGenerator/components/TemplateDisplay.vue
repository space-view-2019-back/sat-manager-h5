<template>
  <el-collapse v-model="activeItems" @change="onCollapseChange()">
    <el-collapse-item
      v-for="blockCategory in templateDetail.blockCategoryList"
      :key="blockCategory.id"
      :name="blockCategory.id">
      <template slot="title">
        <span style="font-weight: bold;font-size: 14px">
          {{ (enums.blockCategory.getLabelByValue(blockCategory.type)) + '_' + blockCategory.name }}
        </span>
      </template>

      <!-- 指令块内容显示 -->
      <div v-if="blockCategory.type===enums.blockCategory.INSTRUCTION_BLOCK.value">
        <ux-grid
          border show-overflow keep-source
          :data="blockCategory.instructionBlockCategoryDetailList"
          :highlightCurrentRow="false"
          :edit-config="{trigger: 'click', mode: 'cell'}"
          style="width: 100%"
          :key="uuid">
          <ux-table-column type="index" title="序号" min-width="60" align="center"/>
          <ux-table-column type="index" title="星时偏移基准" min-width="120" align="center">
            <template v-slot="scope">
              <span>{{ enums.offsetTimeType.getLabelByValue(scope.row.offsetTimeType) }}</span>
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
              <div v-if="scope.row.instructionType===enums.userOptionType.FIXED_VALUE.value">
                <span>{{ scope.row.instructionOption }}</span>
              </div>
              <!-- 可选指令 -->
              <div v-if="scope.row.instructionType===enums.userOptionType.SELECTABLE_VALUE.value">
                <el-input
                  suffix-icon="el-icon-arrow-down"
                  :disabled="true"
                  :value="userOptions[scope.row.id]"
                  style="width: 100%;"
                  :placeholder="scope.row.instructionDefault?`选填，默认值：${scope.row.instructionDefault}`:'必填'"
                />
              </div>
              <!-- 用户自定义输入 -->
              <div v-if="scope.row.instructionType===enums.userOptionType.INPUT_VALUE.value">
                <el-input
                  :disabled="true"
                  :value="userOptions[scope.row.id]"
                  :placeholder="(scope.row.instructionDefault?`选填，默认值${scope.row.instructionDefault}`:'必填')+'，十六进制'"
                />
              </div>
            </template>

            <!-- 编辑模式 -->
            <template v-slot:edit="scope">
              <!-- 固定指令 -->
              <div v-if="scope.row.instructionType===enums.userOptionType.FIXED_VALUE.value">
                <span>{{ scope.row.instructionOption }}</span>
              </div>
              <!-- 可选指令 -->
              <div v-if="scope.row.instructionType===enums.userOptionType.SELECTABLE_VALUE.value">
                <el-select
                  v-model="userOptions[scope.row.id]"
                  @change="onUserOptionChange($event,scope.row)"
                  style="width: 100%;">
                  <el-option
                    v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                    :label="item"
                    :value="item"
                    :key="item.id"
                  />
                </el-select>
              </div>
              <!-- 用户自定义输入 -->
              <div v-if="scope.row.instructionType===enums.userOptionType.INPUT_VALUE.value">
                <el-input
                  v-model="userOptions[scope.row.id]"
                  @input="onUserOptionChange($event,scope.row)"
                />
              </div>
            </template>
          </ux-table-column>
        </ux-grid>
      </div>

      <!-- 数据块内容显示 -->
      <div v-else-if="blockCategory.type===enums.blockCategory.DATA_BLOCK.value">
        <div v-for="(categoryType,index) in blockCategory.dataBlockInstructionCategoryTypeList" :key="categoryType.id">
          <div>数据块内容{{ index }}：{{ categoryType.description }}</div>
          <div>虚拟信道号：{{ categoryType.channelCode }}</div>
          <div>星时偏移基准：{{ enums.offsetTimeType.getLabelByValue(categoryType.offsetTimeType) }}</div>
          <div>星时偏移量：{{ categoryType.offsetTime }}</div>
          <ux-grid
            border show-overflow keep-source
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
                <!-- 固定数据块 -->
                <div v-if="scope.row.valueType===enums.userOptionType.FIXED_VALUE.value">
                  <span>{{ scope.row.valueOption }}</span>
                </div>
                <!-- 可选数据块 -->
                <div v-if="scope.row.valueType===enums.userOptionType.SELECTABLE_VALUE.value">
                  <el-input
                    suffix-icon="el-icon-arrow-down"
                    :disabled="true"
                    :value="userOptions[scope.row.id]"
                    style="width: 100%;"
                    :placeholder="scope.row.valueDefault?`选填，默认值：${scope.row.valueDefault}`:'必填'"
                  />
                </div>
                <!-- 用户自定义输入 -->
                <div v-if="scope.row.valueType===enums.userOptionType.INPUT_VALUE.value">
                  <el-input
                    :disabled="true"
                    :value="userOptions[scope.row.id]"
                    :placeholder="(scope.row.valueDefault?`选填，默认值${scope.row.valueDefault}`:'必填')+'，十六进制'"
                  />
                </div>
              </template>

              <!-- 编辑模式 -->
              <template v-slot:edit="scope">
                <!-- 固定数据块 -->
                <div v-if="scope.row.valueType===enums.userOptionType.FIXED_VALUE.value">
                  <span>{{ scope.row.valueOption }}</span>
                </div>
                <!-- 可选数据块 -->
                <div v-if="scope.row.valueType===enums.userOptionType.SELECTABLE_VALUE.value">
                  <el-select
                    v-model="userOptions[scope.row.id]" placeholder="请选择可选数据"
                    @change="onUserOptionChange($event,scope.row)"
                    style="width: 100%;">
                    <el-option
                      v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                      :label="item"
                      :value="item"
                      :key="item.id"
                    />
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div v-if="scope.row.valueType===enums.userOptionType.INPUT_VALUE.value">
                  <el-input
                    :placeholder="scope.row.description"
                    v-model="userOptions[scope.row.id]"
                    @input="onUserOptionChange($event,scope.row)"
                  />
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
import store from 'store/store'
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  data () {
    return {
      userOptions: {},
      uuid: '',
      enums: enums,
      activeItems: []
    }
  },
  mounted () {
    this.activeAllCollapseItem()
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
      this.$set(this.userOptions, object.id, value)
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
        this.condition.startTime, this.condition.endTime, this.userOptions)

      let instructionContent = ''
      promise.data.info.forEach((templateInstruction, index) => {
        let blockCategory = this.templateDetail.blockCategoryList[index]
        let blockName = `${enums.blockCategory.getLabelByValue(blockCategory.type)}_${blockCategory.name} ${this.condition.startTime}`
        instructionContent += (blockName + '\r\n')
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
      return true
    },
    /**
     * 默认展开所有的CollapseItem
     */
    activeAllCollapseItem () {
      if (this.templateDetail && this.templateDetail.blockCategoryList) {
        this.activeItems = this.templateDetail.blockCategoryList.map((e) => e.id)
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite,
      condition: state => state.instructionGenerator.condition,
      templateDetail: state => state.instructionGenerator.templateDetail
    })
  },
  watch: {
    templateDetail (newVal, oldVal) {
      this.userOptions = {}
      this.activeAllCollapseItem()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
