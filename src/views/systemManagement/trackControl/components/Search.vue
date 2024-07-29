<template>
  <div class="parameter-image-search">
    <el-form :inline="true" :model="formData" class="form-image-search">
      <el-form-item label="卫星选择">
        <el-cascader
          size="small"
          v-model="formData.satelliteId"
          :options="constellationList"
          placeholder="卫星选择"
          style="width: 220px"
          @change="getList"
          clearable
        ></el-cascader>
      </el-form-item>
      <el-form-item label="文件名称">
        <el-input v-model="formData.fileName" size="small" clearable />
      </el-form-item>
      <el-form-item label="时间选择">
        <el-date-picker
          v-model="formData.time"
          :picker-options="timePickerOptions"
          type="daterange"
          align="right"
          unlink-panels
          format="yyyy 年 MM 月 dd 日"
          value-format="yyyy-MM-dd HH:mm:ss"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
        ></el-date-picker>
      </el-form-item>
    </el-form>

    <div class="query">
      <el-button type="primary" @click="onSubmit" size="mini">查询</el-button>
      <el-button type="success" @click="showUploadFile" size="mini">数据录入</el-button>
    </div>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import dateUtil from 'utils/dateUtil'

export default {
  data() {
    let self = this
    return {
      startTime: '',
      constellationList: [],
      satelliteMap: {},
      formData: {
        time: [],
        satelliteId: '',
        fileName: '',
      },
      timePickerOptions: {
        onPick(data) {
          if (!data.maxDate && data.minDate) {
            self.startTime = data.minDate.getTime()
          }
        },
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'day', 30),
          this.$fun.generateShortcut('近3月', 'day', 30 * 3),
          this.$fun.generateShortcut('近1年', 'day', 30 * 12),
        ],
      },
    }
  },

  methods: {
    getList() {
      this.$EventBus.$emit('parameterImageQuery', this.formData)
    },
    showUploadFile() {
      this.$EventBus.$emit('openUploadFile')
    },
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      this.constellationList = Object.keys(res.data.info).map((key, index) => ({
        label: key,
        value: index,
        children: res.data.info[key].map((i) => {
          this.satelliteMap[i.id] = { ...i }
          return { label: i.cnName, value: i.id }
        }),
      }))
    },
    onSubmit() {
      if (!this.formData.time.length) {
        return this.$toastUtil.showMessage('请选择时间', 'warning')
      }
      this.$EventBus.$emit('parameterImageQuery', this.formData)
    },
  },
  mounted() {
    const startTime = dateUtil.plusSecond(new Date(), -(3600 * 24 * 3), 'string')
    this.formData.time = [startTime, dateUtil.formatByDefault(new Date())]
    this.queryAuthedSatelliteGroup()
    this.$EventBus.$emit('parameterImageQuery', this.formData)
  },
}
</script>
<style lang="scss" scoped>
.parameter-image-search {
  padding: 10px 20px 20px;
  background-color: #fff;

  :deep(.el-form-item) {
    margin-bottom: 0;
    margin-right: 40px;
  }

  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
