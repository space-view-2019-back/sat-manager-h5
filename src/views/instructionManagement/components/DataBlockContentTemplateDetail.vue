<template>
  <div>
    <div class="title">{{ blockCategory.name }}</div>
    <ux-grid
      :key="uuid"
      :data="blockCategory.dataBlockTypeDetailList"
      :edit-config="{ trigger: 'click', mode: 'cell' }"
      :highlightCurrentRow="false"
      border
      keep-source
      show-overflow
    >
      <ux-table-column align="center" title="序号" type="index" width="60" />
      <ux-table-column
        align="center"
        field="byteOffset"
        min-width="120"
        title="字节偏移量"
      />
      <ux-table-column
        align="center"
        field="byteLength"
        min-width="120"
        title="字节长度"
      />
      <ux-table-column align="center" field="description" min-width="240" title="描述" />
      <ux-table-column
        :edit-render="{ autofocus: '.el-input__inner' }"
        align="center"
        field="name"
        min-width="300"
        title="内容"
      >
        <!-- 非编辑模式 -->
        <template v-slot="scope">
          <!-- 固定数据块 || 数据块 || 角度转换 || 指令码 -->
          <div
            v-if="
              scope.row.valueType === enums.userOptionType.FIXED_VALUE.value ||
              scope.row.valueType === enums.userOptionType.DATA_BLOCK.value ||
              scope.row.valueType === enums.userOptionType.ANGLE_CONVERT.value ||
              scope.row.valueType === enums.userOptionType.INSTRUCTION.value
            "
          >
            <span>{{ scope.row.valueOption }}</span>
          </div>
          <!-- 可选数据块 -->
          <div v-if="scope.row.valueType === enums.userOptionType.SELECTABLE_VALUE.value">
            <el-input
              :disabled="true"
              :placeholder="
                scope.row.valueDefault
                  ? `选填，默认值：${scope.row.valueDefault}`
                  : '必填'
              "
              :value="userOptions[scope.row.id]"
              style="width: 100%"
              suffix-icon="el-icon-arrow-down"
            />
          </div>
          <!-- 用户自定义输入-->
          <div v-if="scope.row.valueType === enums.userOptionType.INPUT_VALUE.value">
            <el-input
              :disabled="true"
              :placeholder="
                (scope.row.valueDefault
                  ? `选填，默认值${scope.row.valueDefault}`
                  : '必填') + '，十六进制'
              "
              :value="userOptions[scope.row.id]"
            />
          </div>
        </template>

        <!-- 编辑模式 -->
        <template v-slot:edit="scope">
          <!-- 固定数据块 -->
          <div v-if="scope.row.valueType === enums.userOptionType.FIXED_VALUE.value">
            <span>{{ scope.row.valueOption }}</span>
          </div>
          <!-- 可选数据块 -->
          <div v-if="scope.row.valueType === enums.userOptionType.SELECTABLE_VALUE.value">
            <el-select
              v-model="userOptions[scope.row.id]"
              placeholder="请选择可选数据"
              style="width: 100%"
              @change="onUserOptionChange($event, scope.row)"
            >
              <el-option
                v-for="item in Object.keys(JSON.parse(scope.row.valueOption))"
                :key="item.id"
                :label="item"
                :value="item"
              />
            </el-select>
          </div>
          <!-- 用户自定义输入 -->
          <div v-if="scope.row.valueType === enums.userOptionType.INPUT_VALUE.value">
            <el-input
              v-model="userOptions[scope.row.id]"
              :placeholder="scope.row.description"
              @input="onUserOptionChange($event, scope.row)"
            />
          </div>
          <!-- 数据块 | 角度转换 | 指令码 -->
          <div
            v-if="
              scope.row.valueType === enums.userOptionType.DATA_BLOCK.value ||
              scope.row.valueType === enums.userOptionType.ANGLE_CONVERT.value ||
              scope.row.valueType === enums.userOptionType.INSTRUCTION.value
            "
          >
            <el-input
              v-model="scope.row.valueOption"
              :placeholder="scope.row.description"
              @input="onUserOptionChange($event, scope.row)"
            />
          </div>
        </template>
      </ux-table-column>
    </ux-grid>
  </div>
</template>

<script>
import enums from 'views/instructionGenerator/enums/enums'

export default {
  name: 'DataBlockContentTemplateDetail',
  props: {
    from: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    from: {
      deep: true,
      handler(newData) {
        this.blockCategory = newData
        console.log('🚀 ~ handler ~ this.blockCategory:', this.blockCategory)
      },
    },
  },
  data() {
    return {
      blockCategory: {},
      enums: enums,
      userOptions: {},
      dialogVisible: false,
      uuid: this.$fun.getUUID(),
    }
  },
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionChange(value, object) {
      this.$set(this.userOptions, object.id, value)
    },
  },
}
</script>

<style scoped>
.title {
  padding-bottom: 10px;
  font-weight: bold;
  font-size: 16px;
}
</style>
