<!-- DataTransmissionSetting中的指令模板展示组件 -->
<template>
  <div>
    <el-collapse
      v-if="templateDetail"
      v-model="activeCollapseItems"
      @change="onCollapseChange()"
    >
      <el-collapse-item
        v-for="blockCategory in templateDetail.blockCategoryList"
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
              style="color: #fff"
              v-if="blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value"
              @click.stop="onCustomDialogOpen(blockCategory)"
            >
              自定义输入
            </el-button>
          </div>
        </template>
        <!-- 指令块内容显示 -->
        <div v-if="blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value">
          <ux-grid
            :key="uuid"
            :data="blockCategory.instructionBlockCategoryDetailList"
            :edit-config="{ trigger: 'click', mode: 'cell' }"
            :highlightCurrentRow="false"
            border="none"
            keep-source
            :ref="`displayTable${blockCategory.id}`"
            show-overflow
            style="width: 100%"
          >
            <ux-table-column align="center" title="序号" type="index" width="50" />
            <ux-table-column
              field="offsetTimeType"
              align="center"
              edit-render
              title="星时偏移基准"
              min-width="100"
            >
              <template v-slot:edit="scope">
                <el-select class="el-select-dark" v-model="scope.row.offsetTimeType">
                  <el-option
                    v-for="item in offsetTimeType"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  ></el-option>
                </el-select>
              </template>
              <template v-slot="{ row }">
                <el-input
                  class="el-input-dark"
                  size="small"
                  suffix-icon="el-icon-arrow-down"
                  :value="enums.offsetTimeType.getLabelByValue(row.offsetTimeType)"
                  style="width: 100%"
                />
              </template>
            </ux-table-column>
            <ux-table-column
              align="center"
              :edit-render="{ autofocus: '.el-input__inner' }"
              field="offsetTime"
              title="星时偏移量"
              min-width="100"
            >
              <template v-slot:edit="scope">
                <el-input
                  class="el-input-dark"
                  size="small"
                  v-model="scope.row.offsetTime"
                ></el-input>
              </template>
              <template v-slot="{ row }">
                <el-input
                  class="el-input-dark"
                  size="small"
                  suffix-icon="el-icon-arrow-down"
                  v-model="row.offsetTime"
                  style="width: 100%"
                />
              </template>
            </ux-table-column>
            <ux-table-column
              align="center"
              field="description"
              min-width="240"
              title="描述"
            >
              <template v-slot="scope">
                <span>{{ scope.row.description }}</span>
              </template>
            </ux-table-column>
            <ux-table-column
              :edit-render="{ autofocus: '.el-input__inner' }"
              align="center"
              field="name"
              min-width="200"
              title="内容"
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
                    class="el-input-dark"
                    size="small"
                    :placeholder="
                      scope.row.instructionDefault
                        ? `选填，默认值：${scope.row.instructionDefault}`
                        : '必填'
                    "
                    :value="userOptions[scope.row.id]"
                    style="width: 100%"
                    suffix-icon="el-icon-arrow-down"
                  />
                </div>
                <!-- 用户自定义输入 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.INPUT_VALUE.value
                  "
                >
                  <el-input
                    class="el-input-dark"
                    size="small"
                    :placeholder="
                      (scope.row.instructionDefault
                        ? `选填，默认值${scope.row.instructionDefault}`
                        : '必填') + '，十六进制'
                    "
                    :value="userOptions[scope.row.id]"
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
                    class="el-select-dark"
                    v-model="userOptions[scope.row.id]"
                    style="width: 100%"
                    @change="onUserOptionsChange($event, scope.row)"
                  >
                    <el-option
                      v-for="item in Object.keys(JSON.parse(scope.row.instructionOption))"
                      :key="item.id"
                      :label="item"
                      :value="item"
                    >
                    </el-option>
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div
                  v-if="
                    scope.row.instructionType === enums.userOptionType.INPUT_VALUE.value
                  "
                >
                  <el-input
                    class="el-input-dark"
                    size="small"
                    v-model="userOptions[scope.row.id]"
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
            <div>星时偏移量：{{ categoryType.offsetTime }}</div>
            <ux-grid
              :key="uuid"
              :data="categoryType.dataBlockType.dataBlockTypeDetailList"
              :edit-config="{ trigger: 'click', mode: 'cell' }"
              :highlightCurrentRow="false"
              border="none"
              keep-source
              show-overflow
            >
              <ux-table-column align="center" title="序号" type="index" width="50" />
              <ux-table-column
                align="center"
                field="byteOffset"
                title="字节位置"
                width="80"
              />
              <ux-table-column
                align="center"
                field="byteLength"
                title="字节长度"
                width="80"
              />
              <ux-table-column
                align="center"
                field="description"
                min-width="240"
                title="描述"
              />
              <ux-table-column
                :edit-render="{ autofocus: '.el-input__inner' }"
                align="center"
                field="name"
                min-width="230"
                title="内容"
              >
                <!-- 非编辑模式 -->
                <template v-slot="scope">
                  <!-- 固定数据块 -->
                  <div
                    v-if="scope.row.valueType === enums.userOptionType.FIXED_VALUE.value"
                  >
                    <span>{{ scope.row.valueOption }}</span>
                  </div>
                  <!-- 可选数据块 -->
                  <div
                    v-if="
                      scope.row.valueType === enums.userOptionType.SELECTABLE_VALUE.value
                    "
                  >
                    <el-input
                      class="el-input-dark"
                      size="small"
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
                  <!-- 用户自定义输入 -->
                  <div
                    v-if="scope.row.valueType === enums.userOptionType.INPUT_VALUE.value"
                  >
                    <el-input
                      class="el-input-dark"
                      size="small"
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
                  <div
                    v-if="scope.row.valueType === enums.userOptionType.FIXED_VALUE.value"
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
                      class="el-select-dark"
                      v-model="userOptions[scope.row.id]"
                      placeholder="请选择可选数据"
                      style="width: 100%"
                      @change="onUserOptionsChange($event, scope.row)"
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
                  <div
                    v-if="scope.row.valueType === enums.userOptionType.INPUT_VALUE.value"
                  >
                    <el-input
                      class="el-input-dark"
                      size="small"
                      v-model="userOptions[scope.row.id]"
                      :placeholder="scope.row.description"
                      @input="onUserOptionsChange($event, scope.row)"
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
    <el-dialog
      :visible.sync="customDialog.isVisible"
      custom-class="custom-define-template-dialog"
      append-to-body
    >
      <template slot="title">
        <div class="title">自定义模板内容</div>
      </template>
      <el-input
        class="el-input-dark"
        size="small"
        v-model="customDialog.content"
        :autosize="{ minRows: 20, maxRows: 20 }"
        :placeholder="customDialog.placeholder"
        type="textarea"
      />
      <div slot="footer" class="dialog-footer">
        <el-button type="info" @click="customDialog.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="onCustomDialogConfirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import enums from '../enums/enums'
import arrayUtil from 'utils/arrayUtil'

export default {
  props: {
    templateDetail: {
      type: Object,
    },
  },
  data() {
    return {
      activeCollapseItems: [],
      userOptions: {},
      uuid: '',
      enums: enums,
      activeItems: [],
      offsetTimeType: [
        {
          label: '任务开始时间',
          value: 1,
        },
        {
          label: '任务结束时间',
          value: 2,
        },
      ],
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
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionsChange(value, object) {
      this.$set(this.userOptions, object.id, value)
    },
    /**
     * 用于解决Table样式错误问题
     */
    onCollapseChange() {
      this.uuid = this.$fun.getUUID()
    },
    /**
     * 指令模板选项Getter
     */
    getUserOptions() {
      return this.userOptions
    },
    /**
     *获取指令模板选项Setter
     */
    setUserOptions(userOptions) {
      this.userOptions = userOptions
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
          item.match('(.*?)\\s+(.*?)\\s+(.*)(\\n?)')
          let timeOffset = RegExp.$1.replace('T0', 0)
          categoryDetails.push({
            description: RegExp.$2,
            instructionOption: RegExp.$3,
            instructionType: 1,
            offsetTimeType: 1,
            offsetTime: timeOffset,
          })
        })
      }
      let blockCategoryList = this.templateDetail.blockCategoryList
      let blockIndex = blockCategoryList.findIndex((item) => item.id === blockCategory.id)
      blockCategoryList.splice(blockIndex, 1, blockCategory)
      this.$toastUtil.showSuccessMessage('指令模板临时变更成功！')
      this.customDialog.isVisible = false
    },
    /**
     * 重置vm.$data中数据
     */
    resetData() {
      Object.assign(this.$data, this.$options.data())
      this.activeAllCollapseItem()
    },
    /**
     * 展开全部指令模板
     */
    activeAllCollapseItem() {
      if (arrayUtil.isNotEmpty(this.templateDetail.blockCategoryList)) {
        this.activeCollapseItems = this.templateDetail.blockCategoryList.map(
          (item) => item.id
        )
      }
    },
  },
  watch: {
    /**
     * 模板发送变化后清空用户之前所设置选项
     */
    templateDetail: {
      immediate: true,
      handler(newVal, oldVal) {
        /* 默认全部展开 */
        this.activeAllCollapseItem()
      },
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.el-collapse {
  border-color: transparent;
  :deep(.el-collapse-item__header) {
    color: #c7c5c5 !important;
    background: transparent;
    padding: 0 10px;
    border-color: #666;
  }
  :deep(.el-collapse-item__wrap) {
    background: transparent !important;
    border: none;
  }
  :deep(.el-collapse-item__content) {
    color: #c7c5c5 !important;
    background: transparent !important;
    padding: 10px;
    .el-divider {
      background: transparent;
    }
  }
  :deep(.elx-table) {
    background: transparent !important;
    .elx-table--header {
      background-color: #363737;
      border-radius: 12px;
    }
    .elx-table--header-wrapper,
    .elx-table--body-wrapper {
      color: #c7c5c5;
      background: transparent !important;
    }
    .elx-body--x-space {
      display: none;
    }
  }
  :deep(.el-input-dark) {
    .el-input__inner {
      color: #fff;
      font-size: 12px;
      background-color: #1d1d1d;
      border-color: #969899 !important;

      &:hover {
        border-color: lighten(#969899, 10%) !important;
      }
      &::placeholder {
        color: #777;
      }
    }
  }
}
:deep(.custom-define-template-dialog) {
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  padding: 8px;
  border-radius: 10px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .el-input-dark {
      border: none;
      textarea {
        border: none;
        color: #fff;
        font-size: 12px;
        background-color: #1d1d1d;
        border-color: #969899 !important;
        &:hover {
          border-color: lighten(#969899, 10%) !important;
        }
        &::placeholder {
          color: #777;
        }
      }
    }
  }
  .el-button {
    padding: 8px 12px;
    background: transparent !important;
    border: none !important;
  }
  .el-button--info {
    color: #909399;
  }
  .el-button--primary {
    color: #6dffe9;
    border: 1px solid #6dffe9;
  }
}
</style>
