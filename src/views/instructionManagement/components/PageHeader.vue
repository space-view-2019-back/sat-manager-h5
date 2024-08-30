<template>
  <div class="instruction-manage-header">
    <div class="instruction-manage-header-main">
      <div class="header-main-left">
        <div class="instruction-manage-header-item">
          <div class="header-item-title">卫星选择</div>
          <div class="header-item-input">
            <el-cascader
              size="small"
              v-model="satelliteId"
              :options="constellationList"
              placeholder="请选择卫星"
              style="width: 220px"
              @change="changeTaskType"
            ></el-cascader>
          </div>
        </div>
        <div class="instruction-manage-header-item">
          <div class="header-item-title">模板类型</div>
          <div class="header-item-input">
            <el-select
              v-model="templateType"
              placeholder="请选择"
              size="small"
              @change="changeTemplateType"
            >
              <el-option
                v-for="item in instructionType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </div>
        </div>
        <div class="instruction-manage-header-item">
          <div class="header-item-title">任务类型</div>
          <div class="header-item-input">
            <el-select
              v-model="form.templateType"
              @change="changeTaskType(1)"
              clearable
              placeholder="请选择"
              size="small"
            >
              <el-option
                v-for="item in taskType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </div>
        </div>
      </div>
      <div class="header-main-right">
        <div class="instruction-manage-header-item">
          <el-button size="small" @click="editDetail(1)">新建模板</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small" @click="editDetail(2)">新建指令块</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small" @click="editDetail(3)">新建数据块</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small" @click="editDetail(4)">新建数据块数据域</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import UserModel from 'api/sat-basic/UserModel'

export default {
  name: 'PageHeader',
  props: ['type'],
  watch: {
    type(data) {
      this.templateType = data
    },
    satelliteId() {
      this.form.satelliteId = this.satelliteId[this.satelliteId.length - 1]
    },
  },
  data() {
    return {
      satelliteId: [0, '1'], // 分组卫星Id
      form: {
        satelliteId: 1,
      },
      satelliteList: [],
      templateType: this.type,
      satelliteMap: {},
      instructionType: [
        {
          value: 1,
          label: '指令模板',
        },
        {
          value: 2,
          label: '指令块模板',
        },
        {
          value: 3,
          label: '数据块模板',
        },
        {
          value: 4,
          label: '数据块数据域模板',
        },
      ],
      taskType: [
        {
          value: 1,
          label: '数传任务模板',
        },
        {
          value: 2,
          label: '成像任务模板',
        },
        {
          value: 3,
          label: '其他任务模板',
        },
        {
          value: 4,
          label: '载荷任务模板',
        },
        {
          value: 5,
          label: '载荷工作模板',
        },
      ],
      constellationList: [],
    }
  },
  created() {
    this.gatData()
    this.queryAuthedSatelliteGroup()
  },
  methods: {
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await SatelliteModel.querySatelliteGroup()
      console.log(res, 'res')
      this.constellationList = Object.keys(res.data.info).map((key, index) => ({
        label: key,
        value: index,
        children: res.data.info[key].map((i) => {
          return { label: i.cnName, value: i.id }
        }),
      }))
      console.log(this.constellationList, 'this.constellationList')
    },
    async gatData() {
      // 获取卫星列表
      const satelliteRes = await SatelliteModel.querySatelliteGroup()
      if (satelliteRes.data.status) {
        const {
          data: { info },
        } = satelliteRes
        const arr = []
        for (const key in info) {
          if (Object.prototype.hasOwnProperty.call(info, key)) {
            const obj = {
              name: key,
              options: info[key],
            }
            arr.push(obj)
          }
        }

        const { id: satelliteId } = arr[0].options[0]
        const form = {
          satelliteId,
        }
        this.form.satelliteId = satelliteId
        this.satelliteList = arr
        this.$emit('changeType', {
          templateType: this.templateType,
          form,
        })
      }
    },
    /**
     * 改变指令模板类型
     */
    changeTemplateType(templateType) {
      this.$emit('changeType', {
        templateType: templateType,
        form: this.form,
        type: 'templateType',
      })
    },
    /**
     * 改变任务类型
     */
    changeTaskType(type = 0) {
      this.$nextTick(() => {
        if (this.templateType !== 1 && type === 1) {
          return
        }
        this.$emit('changeType', {
          templateType: this.templateType,
          form: this.form,
        })
      })
    },
    editDetail(type) {
      this.$emit('editDetail', { type })
    },
  },
}
</script>

<style lang="scss" scoped>
.instruction-manage-header {
  height: 8vh;
  padding: 0 5px;
  background-color: #ffffff;
  border-radius: 3px;
  margin-bottom: 5px;

  .instruction-manage-header-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    height: 100%;

    .header-main-left,
    .header-main-right {
      display: flex;

      .instruction-manage-header-item {
        display: flex;
        align-items: center;
        margin-right: 10px;

        .header-item-title {
          margin-right: 5px;
        }
      }
    }
  }
}
</style>
