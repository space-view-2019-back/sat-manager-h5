<template>
  <!-- 数据块模板信息-->
  <div class="instruction-block-dialog">
    <el-form ref="form" :model="form" label-width="80px">
      <el-form-item label="卫星">
        <el-select v-model="form.satelliteId" disabled placeholder="请选择卫星" style="width: 100%"
                   @change="changeSatellite">
          <el-option-group
            v-for="group in satelliteList"
            :key="group.name"
            :label="group.name">
            <el-option
              v-for="item1 in group.options"
              :key="item1.id"
              :label="item1.cnName"
              :value="item1.id">
            </el-option>
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="名称" required>
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.description"></el-input>
      </el-form-item>
      <el-form-item label="详情">
        <div>
          <el-button type="text" @click="changeTable">添加指令块</el-button>
        </div>
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-block-box inst-data-sort">
              <el-table
                :data="form.dataBlockInstructionCategoryTypeList"
                height="280"
                ref="instDataRef"
                :default-sort = "{prop: 'offsetTime'}"
                style="width: 100%">
                <el-table-column
                  label="虚拟信道识别字">
                  <template slot-scope="{row}">
                    <el-select v-model="row.channelCode" placeholder="请选择类型" size="small">
                      <el-option
                        v-for="item in instructionArr"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="offsetTimeType"
                  label="时间基准">
                  <template slot-scope="{row}">
                    <el-select v-model="row.offsetTimeType" placeholder="请选择基准" size="small">
                      <el-option
                        v-for="item in options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="offsetTime"
                  label="时间偏移量">
                  <template slot-scope="{row}">
                    <el-input v-model="row.offsetTime" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="描述"
                  width="150">
                  <template slot-scope="{row}">
                    <el-input v-model="row.description" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="数据域模板"
                  prop="address"
                  width="100">
                  <!--                  typeId-->
                  <template slot-scope="{row}">
                    <div @click="showModel(row)">
                      <template>
                        <span v-if="row.typeId">
                          {{ getName(row.typeId) }}
                        </span>
                        <template v-else>
                          <el-button size="small">选择模板</el-button>
                        </template>
                      </template>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  width="100">
                  <template slot-scope="{row, $index}">
                    <el-popconfirm
                      cancel-button-text='取消'
                      confirm-button-text='确认'
                      icon="el-icon-info"
                      icon-color="red"
                      title="删除后无法恢复！"
                      @confirm="delBlock(row, $index)"
                    >
                      <el-button slot="reference" type="text">删除</el-button>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-form-item>

      <el-form-item>
        <div style="width: 100%;text-align: right">
          <el-button type="primary" @click="onSubmit" :loading="loading">保存</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  name: 'InstructionDataDialog',
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      }
    },
    satelliteList: {
      type: Array,
      default: () => {
        return []
      }
    },
    selectForm: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dataTable: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    data (data) {
      if (data.satelliteId) {
        this.changeSatellite(data.satelliteId)
      }
      this.form = data
    },
    selectForm (data) {
      this.$set(this.newRow, 'typeId', data.id)
      // this.$set(this.newRow, 'typeName', data.name)
    }
  },
  data () {
    return {
      form: this.data,
      options: [
        {
          value: 1,
          label: '任务开始时间'
        },
        {
          value: 2,
          label: '任务结束时间'
        }
      ],
      instructionArr: [],
      newRow: {},
      taskType: [
        {
          value: 1,
          label: '数传任务模板'
        },
        {
          value: 2,
          label: '成像任务模板'
        },
        {
          value: 3,
          label: '其他任务模板'
        }
      ],
      loading: false
    }
  },
  computed: {
    getName () {
      return (id) => {
        return this.dataTable.filter(v => v.id === id)[0].name
      }
    }
  },
  mounted () {
    this.changeSatellite(this.form.satelliteId)
  },
  methods: {
    // 拖动排序
    async changeSatellite (satelliteId) {
      // 获取卫星指令虚拟信道识别字 satelliteId
      try {
        const instruction = await SatelliteModel.getInstructionVirtualChannel(satelliteId)

        const { data: { info: instructionInfo } } = instruction
        const instructionArr = []
        Object.keys(instructionInfo).forEach(key => {
          const obj = {
            value: instructionInfo[key],
            label: key
          }
          instructionArr.push(obj)
        })
        this.instructionArr = instructionArr
      } catch (e) {
        this.instructionArr = []
      }
    },
    changeTable () {
      if (!this.form.dataBlockInstructionCategoryTypeList) {
        this.$set(this.form, 'dataBlockInstructionCategoryTypeList', [])
      }
      this.form.dataBlockInstructionCategoryTypeList.push(
        {
          key: this.$fun.getUUID()
        }
      )
      this.$nextTick(() => {
        this.$refs.instDataRef.bodyWrapper.scrollTop = this.$refs.instDataRef.bodyWrapper.scrollHeight
      })
    },
    delBlock (row, index) {
      this.form.dataBlockInstructionCategoryTypeList.splice(index, 1)
    },
    showModel (row) {
      this.newRow = row
      this.$emit('showModel')
    },
    onSubmit () {
      // saveOrUpdateDataBlockTemplate
      this.loading = true
      if (!this.form.type) this.form.type = 2
      // if (this.form.dataBlockInstructionCategoryTypeList) {
      //   this.form.dataBlockInstructionCategoryTypeList.forEach((v, index) => {
      //     v.sort = index + 1
      //     delete v.key
      //     // delete v?.typeName
      //   })
      // }
      instructionTemplateModel.saveOrUpdateDataBlockTemplate(this.form).then(res => {
        const { data: { status } } = res
        this.loading = false
        if (status) {
          this.$message.success('成功')
          this.$emit('successFun')
        } else {
          this.$message.error('失败')
        }
      })
    }
  }
}
</script>

<style scoped>

</style>
