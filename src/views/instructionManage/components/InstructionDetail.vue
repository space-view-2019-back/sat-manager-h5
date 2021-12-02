<template>
  <div>
    <div v-for="item in blockCategory.blockCategoryList"  :key="item.id">
      <div>
        <template v-if="item.type===enums.blockCategory.INSTRUCTION_BLOCK.value">
          <div>
            <!--    指令块模板信息-->
            <div class="title">{{ item.name }}</div>
            <ux-grid
              :key="uuid" :data="item.instructionBlockCategoryDetailList"
              :edit-config="{trigger: 'click', mode: 'cell'}"
              :highlightCurrentRow="false"
              border
              keep-source
              show-overflow
              style="width: 100%">
              <ux-table-column align="center" min-width="60" title="序号" type="index"/>
              <ux-table-column align="center" min-width="120" title="星时偏移基准" type="index">
                <template v-slot="scope">
                  <span>{{ enums.offsetTimeType.getLabelByValue(scope.row.offsetTimeType) }}</span>
                </template>
              </ux-table-column>
              <ux-table-column align="center" min-width="120" title="星时偏移量" type="index">
                <template v-slot="scope">
                  <span>{{ scope.row.offsetTime }}</span>
                </template>
              </ux-table-column>
              <ux-table-column align="center" min-width="240" title="描述" type="index">
                <template v-slot="scope">
                  <span>{{ scope.row.description }}</span>
                </template>
              </ux-table-column>
              <ux-table-column :edit-render="{autofocus: '.el-input__inner'}" align="center" field="name" min-width="300"
                               title="内容">
                <!-- 非编辑模式 -->
                <template v-slot="scope">
                  <!-- 固定指令 -->
                  <div v-if="scope.row.instructionType===enums.userOptionType.FIXED_VALUE.value">
                    <span>{{ scope.row.instructionOption }}</span>
                  </div>
                  <!-- 可选指令 -->
                  <div v-if="scope.row.instructionType===enums.userOptionType.SELECTABLE_VALUE.value">
                    <el-input
                      :disabled="true"
                      :placeholder="scope.row.instructionDefault?`选填，默认值：${scope.row.instructionDefault}`:'必填'"
                      :value="userOptions[scope.row.id]"
                      style="width: 100%;"
                      suffix-icon="el-icon-arrow-down"
                    />
                  </div>
                  <!-- 用户自定义输入 -->
                  <div v-if="scope.row.instructionType===enums.userOptionType.INPUT_VALUE.value">
                    <el-input
                      :disabled="true"
                      :placeholder="(scope.row.instructionDefault?`选填，默认值${scope.row.instructionDefault}`:'必填')+'，十六进制'"
                      :value="userOptions[scope.row.id]"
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
                      style="width: 100%;"
                      @change="onUserOptionChange($event,scope.row)">
                      <el-option
                        v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                        :key="item.id"
                        :label="item"
                        :value="item"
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
        </template>
        <template v-if="item.type===enums.blockCategory.DATA_BLOCK.value">
          <div>
            <div v-for="(categoryType,index) in item.dataBlockInstructionCategoryTypeList" :key="categoryType.id">
              <div>数据块内容{{ index }}：{{ categoryType.description }}</div>
              <div>虚拟信道号：{{ categoryType.channelCode }}</div>
              <div>星时偏移基准：{{ enums.offsetTimeType.getLabelByValue(categoryType.offsetTimeType) }}</div>
              <div>星时偏移量：{{ categoryType.offsetTime }}</div>
              <ux-grid
                :key="uuid" :data="categoryType.dataBlockType.dataBlockTypeDetailList"
                :edit-config="{trigger: 'click', mode: 'cell'}"
                :highlightCurrentRow="false"
                border
                keep-source
                show-overflow>
                <ux-table-column align="center" title="序号" type="index" width="60"/>
                <ux-table-column align="center" field="byteOffset" min-width="120" title="字节偏移量"/>
                <ux-table-column align="center" field="byteLength" min-width="120" title="字节长度"/>
                <ux-table-column align="center" field="description" min-width="240" title="描述"/>
                <ux-table-column :edit-render="{autofocus: '.el-input__inner'}" align="center" field="name" min-width="300"
                                 title="内容">
                  <!-- 非编辑模式 -->
                  <template v-slot="scope">
                    <!-- 固定数据块 -->
                    <div v-if="scope.row.valueType===enums.userOptionType.FIXED_VALUE.value">
                      <span>{{ scope.row.valueOption }}</span>
                    </div>
                    <!-- 可选数据块 -->
                    <div v-if="scope.row.valueType===enums.userOptionType.SELECTABLE_VALUE.value">
                      <el-input
                        :disabled="true"
                        :placeholder="scope.row.valueDefault?`选填，默认值：${scope.row.valueDefault}`:'必填'"
                        :value="userOptions[scope.row.id]"
                        style="width: 100%;"
                        suffix-icon="el-icon-arrow-down"
                      />
                    </div>
                    <!-- 用户自定义输入 -->
                    <div v-if="scope.row.valueType===enums.userOptionType.INPUT_VALUE.value">
                      <el-input
                        :disabled="true"
                        :placeholder="(scope.row.valueDefault?`选填，默认值${scope.row.valueDefault}`:'必填')+'，十六进制'"
                        :value="userOptions[scope.row.id]"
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
                        style="width: 100%;"
                        @change="onUserOptionChange($event,scope.row)">
                        <el-option
                          v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                          :key="item.id"
                          :label="item"
                          :value="item"
                        />
                      </el-select>
                    </div>
                    <!-- 用户自定义输入 -->
                    <div v-if="scope.row.valueType===enums.userOptionType.INPUT_VALUE.value">
                      <el-input
                        v-model="userOptions[scope.row.id]"
                        :placeholder="scope.row.description"
                        @input="onUserOptionChange($event,scope.row)"
                      />
                    </div>
                  </template>
                </ux-table-column>
              </ux-grid>
              <el-divider/>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import enums from 'views/instructionGenerator/enums/enums'

export default {
  name: 'InstructionDetail',
  props: {
    from: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  watch: {
    from (newData) {
      this.blockCategory = newData
    }
  },
  data () {
    return {
      blockCategory: {},
      enums: enums,
      userOptions: {},
      dialogVisible: false,
      uuid: this.$fun.getUUID()
    }
  },
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionChange (value, object) {
      this.$set(this.userOptions, object.id, value)
    }
  }
}
</script>

<style scoped>
</style>
