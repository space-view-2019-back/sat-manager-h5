<template>
  <div class="imaging-common-table">
    <el-table
      :ref="refs"
      :data="data"
      :height="height"
      v-loading="loading"
      header-cell-class-name="table-header-style"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
      :row-class-name="rowClass"
    >
      <el-table-column
        v-if="isShowSelection"
        type="selection"
        :selectable="checkSelectable"
        width="45"
      ></el-table-column>
      <el-table-column
        v-if="isShowIndex"
        label="序号"
        type="index"
        width="55"
      ></el-table-column>
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          :key="index"
          :label="item.label"
          :prop="item.prop"
          :sortable="!!item.sortable"
          :width="item.width"
        >
          <template slot-scope="scope">
            <span v-if="item.render">{{ item.render(scope.row, scope.$index) }} </span>
            <span v-else>{{ scope.row[item.prop] }} </span>
          </template>
        </el-table-column>
      </template>
      <el-table-column :width="configWidth" label="操作">
        <template slot-scope="scope">
          <template v-for="(item, index) in tableConfig">
            <template v-if="item.slot">
              <el-popconfirm
                v-if="
                  item.slot == 'instructionChangeStatus' && showInstructionChangeStatus
                "
                :key="index"
                :title="`是否确认${scope.row.openApi ? '关闭' : '开放'}`"
                @confirm="optionEvent(item.event, scope.row, scope.$index)"
              >
                <el-button
                  slot="reference"
                  type="text"
                  size="mini"
                  style="margin-right: 10px"
                  :style="{ color: scope.row.openApi ? '#f56c6c' : '#67c23a' }"
                >
                  {{ scope.row.openApi ? '关闭' : '开放' }}</el-button
                >
              </el-popconfirm>
            </template>
            <template v-else-if="item.render">
              <el-button
                :key="index"
                :type="item.type"
                size="mini"
                @click="optionEvent(item.event, scope.row, scope.$index)"
                >{{ item.render(scope.row, scope.$index) }}
              </el-button>
            </template>
            <template v-else>
              <el-button
                :key="index"
                :type="item.type"
                size="mini"
                :disabled="scope.row[item.disabled]"
                @click="optionEvent(item.event, scope.row, scope.$index)"
                >{{ item.label }}
              </el-button>
            </template>
          </template>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'CommonTable',
  props: {
    height: {
      type: Number,
      default: () => {
        return 400
      },
    },
    refs: {
      type: String,
      default: () => {
        return ''
      },
    },
    configWidth: {
      type: Number,
      default: () => {
        return 160
      },
    },
    tableData: {
      type: Array,
      default: () => {
        return []
      },
    },
    isShowSelection: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    isShowIndex: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    tableColumn: {
      type: Array,
      default: () => {
        return []
      },
    },
    tableConfig: {
      type: Array,
      default: () => {
        return []
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    showInstructionChangeStatus: {
      type: Boolean,
      default: () => {
        return false
      },
    },
  },
  data() {
    return {
      data: this.tableData,
    }
  },
  watch: {
    tableData(data) {
      this.data = data
    },
  },
  methods: {
    handleSelectionChange(e) {
      this.$emit('selectionChangeFun', e)
    }, // 向父组件传递操作行事件
    optionEvent(event, row, index) {
      if (event) {
        this.$emit('optionEvent', {
          event,
          row,
          index,
        })
      }
    }, // 清空表格选中状态
    setCurrent(ref) {
      this.$refs[ref]?.clearSelection()
    },
    checkSelectable(row) {
      return !row.disabled
    },
    rowClass({ row }) {
      if (row.disabled) return 'disabled'
      return ''
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-table__row.disabled {
  background-color: #dddddd;
}
</style>
