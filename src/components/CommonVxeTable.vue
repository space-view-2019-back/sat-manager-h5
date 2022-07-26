<template>
  <div>
    <vxe-table
      :ref="refs"
      resizable
      show-overflow
      :border="border"
      :height="height"
      :scroll-y="{ gt: 20 }"
      :loading="loading"
      :tree-config="treeConfig"
      :data="data"
      :checkbox-config="checkboxConfig"
      @checkbox-change="selectEvent"
    >
      <vxe-column type="checkbox" title="参数" tree-node min-width="280">
        <template #default="{ row }">
          <span> {{ row.name }} </span>
          <span v-if="row.customized" :class="{ custom_name: row.customized }">(自定义)</span>
        </template>
      </vxe-column>
      <vxe-column title="状态" width="120" align="center" v-if="isShowStatus">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
        </template>
      </vxe-column>
      <vxe-column title="编辑状态" width="100" align="center" v-if="isShowEditStatus">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.editStatus)">{{ getStatusLabel(row.editStatus) }}</el-tag>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
export default {
  name: 'CommonVxeTable',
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
    border: {
      type: String,
      default: () => {
        return 'inner'
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    treeConfig: {
      type: Object,
      default: () => {
        return {
          transform: true,
          keyField: 'id',
        }
      },
    },
    tableData: {
      type: Array,
      default: () => {
        return []
      },
    },
    checkboxConfig: {
      type: Object,
      default: () => {
        return {
          checkField: 'checked',
          labelField: 'name',
          showHeader: false,
        }
      },
    },
    isShowStatus: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    isShowEditStatus: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    getStatusType: {
      type: Function,
    },
    getStatusLabel: {
      type: Function,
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
    /**
     * 复选框勾选事件
     */
    selectEvent(e) {
      this.$emit('sonEvent', 'selectEvent', e)
    },
  },
}
</script>
<style lang="scss" scoped>
.custom_name {
  color: #f00;
}
</style>>