<template>
  <div>
    <el-collapse
      v-if="instructionTemplate"
      v-model="activeItems"
      @change="onCollapseChange()"
    >
      <el-collapse-item
        v-for="blockCategory in instructionTemplate.blockCategoryList"
        :key="blockCategory.id"
        :name="blockCategory.id"
      >
        <template slot="title">
          <div
            style="
              font-weight: bold;
              font-size: 14px;
              display: flex;
              justify-content: space-between;
              width: 96%;
            "
          >
            <span>{{
              enums.blockCategory.getLabelByValue(blockCategory.type) +
              '_' +
              blockCategory.name
            }}</span>
            <el-button
              v-if="blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value"
              type="text"
              @click.stop="onCustomDialogOpen(blockCategory)"
            >
              自定义输入
            </el-button>
          </div>
        </template>

        <!-- 指令块内容显示 -->
        <div v-if="blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value">
          <ux-grid
            border
            show-overflow
            keep-source
            :data="blockCategory.instructionBlockCategoryDetailList"
            :highlightCurrentRow="false"
            :edit-config="{ trigger: 'click', mode: 'cell' }"
            style="width: 100%"
            :key="uuid"
          >
            <ux-table-column type="index" title="序号" min-width="60" align="center" />

            <ux-table-column
              title="星时偏移基准"
              min-width="120"
              align="center"
              :edit-render="{ autofocus: '.el-input__inner' }"
            >
              <!-- 非编辑模式 -->
              <template v-slot="scope">
                <el-input
                  suffix-icon="el-icon-arrow-down"
                  :disabled="true"
                  :value="enums.offsetTimeType.getLabelByValue(scope.row.offsetTimeType)"
                  style="width: 100%"
                />
              </template>
              <!-- 编辑模式 -->
              <template v-slot:edit="scope">
                <el-select v-model="scope.row.offsetTimeType">
                  <el-option
                    v-for="object in Object.values(enums.offsetTimeType)"
                    :key="object.label"
                    :label="object.label"
                    :value="object.value"
                  >
                  </el-option>
                </el-select>
              </template>
            </ux-table-column>

            <ux-table-column
              title="星时偏移量"
              min-width="120"
              align="center"
              :edit-render="{ autofocus: '.el-input__inner' }"
            >
              <!-- 非编辑模式 -->
              <template v-slot="scope">
                <el-input
                  :disabled="true"
                  :value="scope.row.offsetTime"
                  style="width: 100%"
                />
              </template>
              <!-- 编辑模式 -->
              <template v-slot:edit="scope">
                <el-input v-model="scope.row.offsetTime" style="width: 100%" />
              </template>
            </ux-table-column>

            <ux-table-column title="描述" min-width="240" align="center">
              <template v-slot="scope">
                <span>{{ scope.row.description }}</span>
              </template>
            </ux-table-column>

            <ux-table-column
              title="内容"
              min-width="300"
              align="center"
              :edit-render="{ autofocus: '.el-input__inner' }"
            >
              <!-- 非编辑模式 -->
              <template v-slot="scope">
                <!-- 固定指令 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.FIXED_VALUE.value
                  "
                >
                  <span>{{ scope.row.instructionOption }}</span>
                </div>
                <!-- 可选指令 -->
                <div
                  v-if="
                    scope.row.instructionType ===
                    enums.userOptionType.SELECTABLE_VALUE.value
                  "
                >
                  <el-input
                    suffix-icon="el-icon-arrow-down"
                    :disabled="true"
                    :value="userOptions[scope.row.id]"
                    style="width: 100%"
                    :placeholder="
                      scope.row.instructionDefault
                        ? `选填，默认值：${scope.row.instructionDefault}`
                        : '必填'
                    "
                  />
                </div>
                <!-- 用户自定义输入 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.INPUT_VALUE.value
                  "
                >
                  <el-input
                    :disabled="true"
                    :value="userOptions[scope.row.id]"
                    :placeholder="
                      (scope.row.instructionDefault
                        ? `选填，默认值${scope.row.instructionDefault}`
                        : '必填') + '，十六进制'
                    "
                  />
                </div>
              </template>
              <!-- 编辑模式 -->
              <template v-slot:edit="scope">
                <!-- 固定指令 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.FIXED_VALUE.value
                  "
                >
                  <span>{{ scope.row.instructionOption }}</span>
                </div>
                <!-- 可选指令 -->
                <div
                  v-if="
                    scope.row.instructionType ===
                    enums.userOptionType.SELECTABLE_VALUE.value
                  "
                >
                  <el-select
                    v-model="userOptions[scope.row.id]"
                    @change="onUserOptionChange($event, scope.row)"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                      :label="item"
                      :value="item"
                      :key="item.id"
                    />
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.INPUT_VALUE.value
                  "
                >
                  <el-input
                    v-model="userOptions[scope.row.id]"
                    @input="onUserOptionChange($event, scope.row)"
                  />
                </div>
              </template>
            </ux-table-column>
          </ux-grid>
        </div>

        <!-- 数据块内容显示 -->
        <div v-else-if="blockCategory.type === enums.blockCategory.DATA_BLOCK.value">
          <div
            v-for="(
              categoryType, index
            ) in blockCategory.dataBlockInstructionCategoryTypeList"
            :key="categoryType.id"
          >
            <div>数据块内容{{ index }}：{{ categoryType.description }}</div>
            <div>虚拟信道号：{{ categoryType.channelCode }}</div>
            <div>
              星时偏移基准：{{
                enums.offsetTimeType.getLabelByValue(categoryType.offsetTimeType)
              }}
            </div>
            <div>
              星时偏移量：
              <el-input v-model="categoryType.offsetTime" style="width: 100px" />
            </div>

            <ux-grid
              border
              show-overflow
              keep-source
              :data="categoryType.dataBlockType.dataBlockTypeDetailList"
              :highlightCurrentRow="false"
              :edit-config="{ trigger: 'click', mode: 'cell' }"
              :key="uuid"
              :row-class-name="getRowClassName"
            >
              <ux-table-column type="index" title="序号" width="60" align="center" />

              <ux-table-column
                title="字节偏移量"
                field="byteOffset"
                min-width="120"
                align="center"
              />

              <ux-table-column
                title="字节长度"
                field="byteLength"
                min-width="120"
                align="center"
              />

              <ux-table-column
                title="描述"
                field="description"
                min-width="240"
                align="center"
              />

              <ux-table-column
                title="内容"
                min-width="300"
                align="center"
                :edit-render="{ autofocus: '.el-input__inner' }"
              >
                <!-- 非编辑模式 -->
                <template v-slot="scope">
                  <!-- 固定数据块 || 数据块 || 角度转换 || 指令码 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.FIXED_VALUE.value ||
                      scope.row.valueType === enums.userOptionType.INSTRUCTION.value
                    "
                  >
                    <span>{{ scope.row.valueOption }}</span>
                  </div>
                  <!-- 可选数据块 -->
                  <div
                    v-if="
                      scope.row.valueType ===
                        enums.userOptionType.SELECTABLE_VALUE.value ||
                      scope.row.valueType === enums.userOptionType.ANGLE_CONVERT.value
                    "
                  >
                    <el-input
                      suffix-icon="el-icon-arrow-down"
                      :disabled="true"
                      :value="userOptions[scope.row.id]"
                      style="width: 100%"
                      :placeholder="
                        scope.row.valueDefault
                          ? `选填，默认值：${scope.row.valueDefault}`
                          : '必填'
                      "
                    />
                  </div>
                  <!-- 用户自定义输入 || 数据块 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.INPUT_VALUE.value ||
                      scope.row.valueType === enums.userOptionType.DATA_BLOCK.value
                    "
                  >
                    <el-input
                      :disabled="true"
                      :value="userOptions[scope.row.id]"
                      :placeholder="
                        (scope.row.valueDefault
                          ? `选填，默认值${scope.row.valueDefault}`
                          : '必填') + '，十六进制'
                      "
                    />
                  </div>
                </template>
                <!-- 编辑模式 -->
                <template v-slot:edit="scope">
                  <!-- 固定数据块 || 指令码 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.FIXED_VALUE.value ||
                      scope.row.valueType === enums.userOptionType.INSTRUCTION.value
                    "
                  >
                    <span>{{ scope.row.valueOption }}</span>
                  </div>
                  <!-- 可选数据块 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.SELECTABLE_VALUE.value
                    "
                  >
                    <el-select
                      v-model="userOptions[scope.row.id]"
                      placeholder="请选择可选数据"
                      @change="onUserOptionChange($event, scope.row)"
                      style="width: 100%"
                    >
                      <el-option
                        v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                        :label="item"
                        :value="item"
                        :key="item.id"
                      />
                    </el-select>
                  </div>
                  <!-- 用户自定义输入 || 数据块 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.INPUT_VALUE.value ||
                      scope.row.valueType === enums.userOptionType.DATA_BLOCK.value
                    "
                  >
                    <el-input
                      :placeholder="scope.row.description"
                      v-model="userOptions[scope.row.id]"
                      @input="onUserOptionChange($event, scope.row)"
                    />
                  </div>
                  <!-- 角度转换 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.ANGLE_CONVERT.value
                    "
                  >
                    <el-input
                      type="number"
                      :placeholder="scope.row.description"
                      v-model="userOptions[scope.row.id]"
                      @input="onUserOptionChange($event, scope.row)"
                    />
                  </div>
                </template>
              </ux-table-column>
            </ux-grid>
            <el-divider />
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <el-dialog title="自定义模板内容" :visible.sync="customDialog.isVisible">
      <el-input
        type="textarea"
        :autosize="{ minRows: 20, maxRows: 20 }"
        :placeholder="customDialog.placeholder"
        v-model="customDialog.content"
      />
      <div slot="footer" class="dialog-footer">
        <el-button @click="customDialog.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="onCustomDialogConfirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import enums from '../enums/enums'
import store from 'store/store'
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  data() {
    return {
      instructionTemplate: null,
      userOptions: {},
      uuid: '',
      enums: enums,
      activeItems: [],
      customValueKey: [],
      customDialog: {
        isVisible: false,
        content: null,
        blockCategory: null,
        placeholder:
          '-1200  对日定向地影期对地为禁能  5653AAAA\n' +
          '-620  相对程控序列0_双相机成像任务开始_610s  2C010066\n' +
          '-4  可见曝光时间2000ms  0F994C26\n' +
          '-2  紫外曝光时间4000ms  0D99984C\n' +
          'T0  可见光相机成像  0F1100AA\n' +
          '+1  紫外相机成像  0D1100AA\n' +
          '+181  可见光相机待机  0F3300AA\n' +
          '+182  紫外相机待机  0D3300AA\n' +
          '+183  相对程控序列1_成像任务结束  2C010166',
      },
    }
  },
  mounted() {
    this.activeAllCollapseItem()
    this.$EventBus.$on('generateInstruction', () => {
      this.generateInstruction()
    })
    this.$EventBus.$on('setValueOption', (templateDetail) => {
      this.setValueOption(templateDetail)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('generateInstruction')
  },
  methods: {
    getRowClassName(data) {
      if (!this.isCheck) {
        return ''
      }
      if (this.customValueKey.includes(data.row.id)) {
        return 'animation-active'
      }
    },
    /**
     * 设置自定义内容
     */
    setValueOption(templateDetail) {
      this.$nextTick(() => {
        const detail = JSON.parse(templateDetail)
        const keys = Object.keys(detail)
        this.customValueKey = keys
        this.instructionTemplate.blockCategoryList.forEach((item) => {
          // 指令块 内容覆盖
          if (item.type == enums.blockCategory.INSTRUCTION_BLOCK.value) {
            item.instructionBlockCategoryDetailList.forEach((i) => {
              if (keys.includes(i.id)) {
                // 固定值内容
                if (i.instructionType == enums.userOptionType.FIXED_VALUE.value) {
                  i.instructionOption = detail[i.id]
                } else {
                  // 可选值
                  this.$set(this.userOptions, i.id, detail[i.id])
                }
              }
            })
          }
          if (item.type == enums.blockCategory.DATA_BLOCK.value) {
            item.dataBlockInstructionCategoryTypeList.forEach((i) => {
              i.dataBlockType.dataBlockTypeDetailList.forEach((j) => {
                if (keys.includes(j.id)) {
                  // 固定值 || 指令码
                  if (
                    j.valueType == enums.userOptionType.FIXED_VALUE ||
                    j.valueType == enums.userOptionType.INSTRUCTION
                  ) {
                    j.valueOption = detail[j.id]
                  } else {
                    // 可选值
                    this.$set(this.userOptions, j.id, detail[j.id])
                  }
                }
              })
            })
          }
        })
      })
    },
    /**
     * 用于存储用户自定义值
     */
    onUserOptionChange(value, object) {
      this.$set(this.userOptions, object.id, value)
    },
    /**
     * 用于解决Table样式错误问题
     */
    onCollapseChange() {
      this.uuid = this.$fun.getUUID()
    },
    async generateInstruction() {
      store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', '指令生成中...')
      /* 生成指令前校验内容 */
      if (!this.checkOptions()) {
        store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', '选项校验不通过...')
        return
      }

      /* 生成指令 */
      let promise = await InstructionTemplateModel.generateCustomTemplateInstruction(
        this.satellite.id,
        this.instructionTemplate,
        this.condition.startTime,
        this.condition.endTime,
        this.userOptions,
        this.checkDataId
      )

      let instructionContent = ''
      const idMap = {}
      promise.data.info.forEach((templateInstruction, index) => {
        let blockCategory = this.instructionTemplate.blockCategoryList[index]
        let blockName = `${enums.blockCategory.getLabelByValue(blockCategory.type)}_${
          blockCategory.name
        } ${this.condition.startTime}`
        if (templateInstruction.includes('@')) {
          // 多段指令内容
          templateInstruction.split('@').forEach((code, i) => {
            let [_code, produceId] = code.split(':')
            instructionContent +=
              blockName + ` [${i + 1}]${produceId ? '*' : ''}` + '\r\n'
            instructionContent += _code + '\r\n\r\n'
            if (produceId) {
              idMap[_code] = produceId
            }
          })
        } else {
          let [_code, produceId] = templateInstruction.split(':')
          instructionContent += blockName + (produceId ? '*' : '') + '\r\n'
          instructionContent += _code + '\r\n\r\n'
          if (produceId) {
            idMap[_code] = produceId
          }
        }
      })
      store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', instructionContent)
      store.commit('instructionGenerator/SET_PRODUCE_ID_MAP', idMap)
    },
    /**
     * 校验用于生成指令的内容
     */
    checkOptions() {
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
    activeAllCollapseItem() {
      if (this.instructionTemplate && this.instructionTemplate.blockCategoryList) {
        this.activeItems = this.instructionTemplate.blockCategoryList.map((e) => e.id)
      }
    },
    /**
     * 模板自定义编辑框打开触发事件
     */
    onCustomDialogOpen(blockCategory) {
      this.customDialog = {
        isVisible: true,
        content: '',
        blockCategory: this.$objectUtil.deepClone(blockCategory),
        placeholder: this.customDialog.placeholder,
      }
    },
    /**
     * 模板自定义编辑框确定触发事件
     */
    onCustomDialogConfirm() {
      let { content, blockCategory } = this.customDialog

      let type = blockCategory.type
      let categoryDetails
      if (type === enums.blockCategory.INSTRUCTION_BLOCK.value) {
        categoryDetails = blockCategory.instructionBlockCategoryDetailList = []

        let items = content.split('\n')
        items.forEach((item) => {
          let match = item.match('([0-9\\+\\-T]+)\\s+(.*?)\\s+([0-9a-zA-Z]{8})(\\n?)')
          if (!match) {
            return
          }
          let timeOffset = RegExp.$1.replace('T0', '0')
          categoryDetails.push({
            description: RegExp.$2,
            instructionOption: RegExp.$3.toUpperCase(),
            instructionType: 1,
            offsetTimeType: 1,
            offsetTime: timeOffset,
          })
        })
      }
      let blockCategoryList = this.instructionTemplate.blockCategoryList
      let blockIndex = blockCategoryList.findIndex((item) => item.id === blockCategory.id)
      blockCategoryList.splice(blockIndex, 1, blockCategory)
      this.$toastUtil.showSuccessMessage('指令模板临时变更成功！')
      this.customDialog.isVisible = false
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.instructionGenerator.satellite,
      condition: (state) => state.instructionGenerator.condition,
      templateDetail: (state) => state.instructionGenerator.templateDetail,
      isCheck: (state) => state.instructionGenerator.isCheck,
      checkDataId: (state) => state.instructionGenerator.checkDataId,
    }),
  },
  watch: {
    templateDetail(newVal, oldVal) {
      this.instructionTemplate = this.$objectUtil.deepClone(newVal)
      this.userOptions = {}
      this.activeAllCollapseItem()
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.animation-active {
  border: 1px solid red !important;
  animation: blink 1.5s 2;
  background-color: antiquewhite;
}

@keyframes blink {
  0% {
    background-color: antiquewhite;
  }
  50% {
    background-color: #ffff;
  }
  100% {
    background-color: antiquewhite;
  }
}
</style>
