<!-- DataTransmissionSetting中的指令模板展示组件 -->
<template>
  <el-collapse v-model="activeCollapseItems" @change="onCollapseChange()" v-if="templateDetail">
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
          <ux-table-column type="index" title="序号" width="50" align="center"/>
          <ux-table-column type="index" title="星时偏移基准" width="110" align="center">
            <template v-slot="scope">
              <span>{{ enums.offsetTimeType.getLabelByValue(scope.row.offsetTimeType) }}</span>
            </template>
          </ux-table-column>
          <ux-table-column type="index" title="星时偏移量" width="100" align="center">
            <template v-slot="scope">
              <span>{{ scope.row.offsetTime }}</span>
            </template>
          </ux-table-column>
          <ux-table-column type="index" title="描述" min-width="240" align="center">
            <template v-slot="scope">
              <span>{{ scope.row.description }}</span>
            </template>
          </ux-table-column>
          <ux-table-column field="name" title="内容" min-width="200" align="center"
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
                  @change="onUserOptionsChange($event,scope.row)"
                  style="width: 100%;">
                  <el-option
                    v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                    :label="item"
                    :value="item"
                    :key="item.id">
                  </el-option>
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
          <ux-grid border show-overflow keep-source
                   :data="categoryType.dataBlockType.dataBlockTypeDetailList"
                   :highlightCurrentRow="false"
                   :edit-config="{trigger: 'click', mode: 'cell'}"
                   :key="uuid">
            <ux-table-column type="index" title="序号" width="50" align="center"/>
            <ux-table-column title="字节位置" field="byteOffset" width="80" align="center"/>
            <ux-table-column title="字节长度" field="byteLength" width="80" align="center"/>
            <ux-table-column title="描述" field="description" min-width="240" align="center"/>
            <ux-table-column field="name" title="内容" min-width="230" align="center"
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
                    @change="onUserOptionsChange($event,scope.row)"
                    style="width: 100%;">
                    <el-option
                      v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                      :label="item"
                      :value="item"
                      :key="item.id"/>
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div v-if="scope.row.valueType===enums.userOptionType.INPUT_VALUE.value">
                  <el-input
                    :placeholder="scope.row.description"
                    v-model="userOptions[scope.row.id]"
                    @input="onUserOptionsChange($event,scope.row)"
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
import enums from '../../enums/enums'
import arrayUtil from 'utils/arrayUtil'

export default {
  props: {
    templateDetail: {
      type: Object
    }
  },
  data () {
    return {
      activeCollapseItems: [],
      userOptions: {},
      uuid: '',
      enums: enums
    }
  },
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionsChange (value, object) {
      this.$set(this.userOptions, object.id, value)
    },
    /**
     * 用于解决Table样式错误问题
     */
    onCollapseChange () {
      this.uuid = this.$fun.getUUID()
    },
    /**
     * 指令模板选项Getter
     */
    getUserOptions () {
      return this.userOptions
    },
    /**
     *获取指令模板选项Setter
     */
    setUserOptions (userOptions) {
      this.userOptions = userOptions
    }
  },
  watch: {
    /**
     * 模板发送变化后清空用户之前所设置选项
     */
    templateDetail (newVal, oldVal) {
      /* 默认全部展开 */
      if (arrayUtil.isNotEmpty(newVal.blockCategoryList)) {
        this.activeCollapseItems = newVal.blockCategoryList.map(item => item.id)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .el-collapse-item__content {
  padding-bottom: 0;
}
</style>
