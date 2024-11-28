<template>
  <div>
    <el-dialog
      title="参数配置"
      :visible.sync="dialogVisible"
      width="60%"
      :before-close="handleClose"
      append-to-body
      :modal="false"
    >
      <el-form
        :model="form"
        ref="numberValidateForm"
        label-width="90px"
        class="demo-ruleForm"
      >
        <el-form-item label="配置名称：">
          <el-input
            v-model.number="form.name"
            style="width: 300px"
            size="small"
            clearable
          ></el-input>
        </el-form-item>
      </el-form>
      <vxe-table :data="searchList" stripe :height="400">
        <vxe-column align="center" type="seq" width="50" title="序号"></vxe-column>
        <vxe-column align="center" property="date" title="配置类型" width="80">
          <template #default="{ row }">
            <div>
              {{ getConfigurationTypes(row.conditionType) }}
            </div>
          </template>
        </vxe-column>
        <vxe-column align="center" property="date" title="专业组" width="120">
          <template #default="{ row }">
            <div>
              <el-tag type="success">{{ getCycleType(row.roleGroup) }}</el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column
          align="center"
          field="conditionName"
          title="配置名称"
          width="120"
        ></vxe-column>
        <vxe-column align="center" title="创建人" min-width="70">
          <template #default="{ row }">
            <div>
              {{ userList.find((e) => e.value === row.createUserId)?.label || row.createUserId }} 
            </div>
          </template>
        </vxe-column>
        <vxe-column
          align="center"
          field="createTime"
          title="创建时间"
          width="170"
        ></vxe-column>
        <vxe-column align="center" title="可见范围" width="120">
          <template #default="{ row }">
            <div v-for="item in visibleRanges" :key="item.value">
              <el-tag :type="item.type" v-if="row.permissionType === item.value">
                {{ item.label }}
              </el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column align="center" title="可见详情" min-width="230">
          <template #default="{ row }">
            <div v-if="row.permissionType == 4">
              <el-tag
                type="warning"
                style="margin-right: 10px"
                v-for="(item, index) in getInfoList(
                  row.permissionType,
                  row.permissionInfo
                )"
                :key="index"
                v-if="index < 3"
              >
                {{ item }}
              </el-tag>
            </div>
            <div v-else>-</div>
          </template>
        </vxe-column>
        <vxe-column title="操作" min-width="100" align="center">
          <template #default="{ row }">
            <el-button type="text" @click="showInfo(row)" style="margin-right: 10px">
              详情
            </el-button>

            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              icon="el-icon-info"
              icon-color="red"
              title="确定删除?"
              @click.stop="() => {}"
              @confirm="removeParamCondition(row)"
            >
              <el-button slot="reference" type="text">删除</el-button>
            </el-popconfirm>
          </template>
        </vxe-column>
      </vxe-table>
    </el-dialog>
  </div>
</template>

<script>
import monitor from 'api/sat-basic/monitor'
import globalFunction from 'utils/globalFunction'
import { visibleRanges, configurationTypes } from './config'

export default {
  name: 'ParamsConfigDIalog',
  props: {
    dialogVisible: {
      type: Boolean,
      default: false,
    },
    satellite: {
      type: Object,
      default: () => ({}),
    },
    userList: {
      type: Array,
      default: () => [],
    },
    professionalGroup: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      configurationTypes,
      visibleRanges,
      visible: false,
      searchList: [],
      queryConfigs: [],
      form: {
        name: '',
      },
    }
  },
  methods: {
    async removeParamCondition(row) {
      const res = await monitor.removeParamCondition(row.id)
      if (res.data.status) {
        this.$message.success('删除成功!')
        this.getConditionList()
      }
    },
    showInfo(row) {
      this.visible = false
      this.$emit('showConfigInfo', row)
    },
    getConfigurationTypes(conditionType) {
      return this.configurationTypes.find((e) => e.value == conditionType)?.label
    },
    getCycleType(roleGroup) {
      return this.professionalGroup.find((e) => e.value == roleGroup)?.label
    },
    getInfoList(permissionType, permissionInfo) {
      if (!permissionInfo) {
        return '-'
      }
      const userId = permissionInfo.split(',')
      if (permissionType == 4) {
        return this.userList
          .map((user) => {
            if (userId.includes(user.value)) {
              return user.label
            }
          })
          .filter((i) => i)
      }
      return '-'
    },
    handleClose(done) {
      this.visible = false
    },
    /* 获取参数查询条件列表 */
    getConditionList: globalFunction.debounce(async function (change) {
      if (!this.satellite) {
        setTimeout(() => {
          this.getConditionList()
        }, 100)
        return
      }
      const res = await monitor.getConditionList(this.satellite.id)
      if (res.data.status) {
        this.queryConfigs = res.data.info.map((item) => ({
          ...item,
          value: item.id,
          label: item.conditionName,
        }))
        this.searchList = [...this.queryConfigs]
      }
    }, 100),
  },
  watch: {
    dialogVisible(val) {
      this.visible = val
    },
    'form.name'() {
      this.searchList = this.queryConfigs.filter((item) =>
        item.conditionName.includes(this.form.name)
      )
    },
    visible() {
      if (!this.visible) {
        this.$emit('update:dialogVisible', false)
      } else {
        this.getConditionList()
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding: 10px;
  .el-form-item {
    margin-bottom: 10px;
  }
}
</style>
