<template>
  <el-dialog title="需求提交" :visible.sync="isVisible" width="35%" append-to-body>
    <el-form>
      <el-form-item label="需求名称" :label-width="formLabelWidth">
        <el-input
          style="width: 90%"
          placeholder="请输入自定义需求名称"
          v-model="form.name"
        />
      </el-form-item>

      <el-form-item label="需求卫星" :label-width="formLabelWidth">
        <el-select style="width: 90%" v-model="form.selectedSatIds" multiple>
          <el-option
            v-for="(item, index) in options.satellites"
            :key="index"
            :label="item.cnName"
            :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="侧摆角要求" :label-width="formLabelWidth" prop="lateralSwingAngle">
        <el-input
          style="width: 90%"
          v-model.number="form.lateralSwingAngle"
          :placeholder="'侧摆角要求'"
        />
      </el-form-item>

      <el-form-item label="云量限制" :label-width="formLabelWidth" prop="cloudPercent">
        <el-input
          style="width: 90%"
          v-model.number="form.cloudPercent"
          :placeholder="'云量百分比，0-100，默认为' + form.defaultCloudPercent"
        />
      </el-form-item>

      <el-form-item label="需求时间" :label-width="formLabelWidth">
        <el-date-picker
          style="width: 90%"
          v-model="form.timeRange"
          type="daterange"
          align="center"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="拍摄频次" :label-width="formLabelWidth">
        <el-input
          style="width: 90%"
          placeholder="请输入拍摄频次"
          v-model="form.frequency">
          <template slot="append">小时一次</template>
        </el-input>
      </el-form-item>

      <el-form-item label="需求优先级" :label-width="formLabelWidth">
        <el-input
          style="width: 90%"
          :placeholder="'0-100，数值越小优先级越高，默认为' + form.defaultPriority"
          v-model.number="form.priority"
        />
      </el-form-item>

      <el-form-item label="需求描述" :label-width="formLabelWidth">
        <el-input
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4}"
          style="width: 90%;"
          v-model="form.demandDesc"
        />
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
        <el-button @click="isVisible=false">取 消</el-button>
        <el-button type="primary" @click="saveDemand">确 定</el-button>
      </span>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import UserModel from 'api/sat-basic/UserModel'
import DemandModel from 'api/platform-demand/DemandModel'
import { cloneDeep } from 'lodash'

export default {
  name: 'DemandAdditionDialog',
  data () {
    return {
      isVisible: false,
      formLabelWidth: '90px',
      targetKey: null,
      options: {
        satellites: []
      },
      form: {
        name: null,
        selectedSatIds: [],
        lateralSwingAngle: null,
        cloudPercent: null,
        defaultCloudPercent: '25', // 默认的云量百分比，如用户不填写，则取默认值
        timeRange: [],
        frequency: null,
        priority: null,
        defaultPriority: '100', // 默认的任务优先级，如用户不填写，则取默认值
        demandDesc: null,
        geom: null
      }
    }
  },
  mounted () {
    this.$EventBus.$on('showDemandAdditionDialog', (target) => this.showDialog(target))
  },
  beforeDestroy () {
    this.$EventBus.$off('showDemandAdditionDialog')
  },
  methods: {
    showDialog (target) {
      /*  初始化data中数据 */
      this.resetData()

      /* 初始化form数据 */
      this.form.name = target.name
      this.form.demandDesc = target.description
      this.form.geom = target.geoJson.geometry
      this.targetKey = target.key

      /* 显示与数据初始化 */
      this.isVisible = true
      this.getSatelliteOptions()
    },
    async getSatelliteOptions () {
      let res = await UserModel.queryAuthedSatelliteGroup()
      const { data: { info } } = res
      let satelliteArr = []
      Object.values(info).forEach(e => {
        satelliteArr = satelliteArr.concat(e)
      })
      this.options.satellites = satelliteArr
    },
    async saveDemand () {
      let form = cloneDeep(this.form)
      let selectedSatIds = form.selectedSatIds
      let timeRange = form.timeRange

      /* 数据校验 */
      if (!selectedSatIds.length) {
        this.$toastUtil.showErrorMessage('未选择需求卫星！')
        return
      }
      if (timeRange.length !== 2) {
        this.$toastUtil.showErrorMessage('未输入需求时间！')
        return
      }
      if (!form.lateralSwingAngle) {
        this.$toastUtil.showErrorMessage('未输入侧摆角要求！')
        return
      }
      if (!form.frequency) {
        this.$toastUtil.showErrorMessage('未输入拍摄频次要求！')
        return
      }

      /* 赋值与设置默认值 */
      form.startTime = timeRange[0]
      form.endTime = timeRange[1]
      form.cloudPercent = form.cloudPercent || form.defaultCloudPercent
      form.priority = form.priority || form.defaultPriority
      form.geom = JSON.stringify(form.geom)
      form.satelliteIds = selectedSatIds

      let promise = await DemandModel.saveDemand(form)
      if (!promise.data.status) {
        this.$toastUtil.showSuccessMessage(`需求添加失败！原因：${promise.data.msg}`)
        return
      }
      this.$toastUtil.showSuccessMessage('需求添加成功！')
      this.$EventBus.$emit('updateAndAddToTarget', this.targetKey, form)
      this.isVisible = false
    },
    resetData () {
      Object.assign(this.$data, this.$options.data())
    }
  },
  computed: {
    ...mapState({})
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
