<template>
  <el-dialog :visible.sync="isSaveDataDialog" width="800px" title="保存">
    <template #title>
      <div @click.stop="() => {}">{{ title }}</div>
    </template>
    <div class="save" @click.stop="() => {}">
      <el-form
        :model="formData"
        :rules="rules"
        ref="Form"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="专业组" prop="professionalGroup">
          <el-select v-model="formData.professionalGroup" placeholder="请选择">
            <el-option
              v-for="item in professionalGroup"
              :key="item.value"
              :label="item.label"
              :value="Number(item.value)"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="配置名称" prop="configName">
          <el-input v-model="formData.configName"></el-input>
        </el-form-item>

        <el-form-item label="配置类型" prop="configurationType">
          <el-select v-model="formData.configurationType" placeholder="请选择">
            <el-option
              v-for="item in configurationTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="可见范围" prop="visibleRange">
          <el-radio-group v-model="formData.visibleRange">
            <el-radio
              :label="item.value"
              border
              v-for="(item, index) in visibleRanges"
              :key="index"
            >
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          label="指定人可见"
          prop="visibleRange"
          v-if="formData.visibleRange === 4"
        >
          <el-select
            v-model="formData.appointor"
            multiple
            filterable
            collapse-tags
            placeholder="请选择"
          >
            <el-option
              v-for="item in userList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>

        <!-- <el-form-item label="指定组可见" prop="groups" v-if="formData.visibleRange === 3">
          <el-select
            v-model="formData.groups"
            multiple
            filterable
            remote
            reserve-keyword
            placeholder="请选择"
            :loading="loading"
          >
            <el-option
              v-for="item in professionalGroup"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item> -->
      </el-form>
    </div>

    <div class="footer save-parameter-footer" @click.stop="() => {}">
      <el-button size="mini" type="primary" @click="validate">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import monitor from 'api/sat-basic/monitor'
import { visibleRanges } from './config'
export default {
  props: {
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
      // 可见范围
      visibleRanges,
      search: {},
      title: '保存',
      queryParams: {},
      isSaveDataDialog: false,
      formData: {
        configName: '',
        professionalGroup: '',
        configurationType: '',
        visibleRange: '',
        appointor: '',
      },
      rules: {
        configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
        professionalGroup: [{ required: true, message: '请选择专业组', trigger: 'blur' }],
        configurationType: [
          { required: true, message: '请选择配置类型', trigger: 'blur' },
        ],
        visibleRange: [{ required: true, message: '请选择可见范围', trigger: 'blur' }],
        appointor: [{ required: true, message: '请选择指定人', trigger: 'blur' }],
      },
      // 专业组
      ProfessionalGroup: [],
      // 配置类型
      configurationTypes: [
        {
          label: '单星配置',
          value: 1,
        },
        {
          label: '星座配置',
          value: 2,
        },
      ],
      // 模糊搜索
      staffList: [],
      loading: false,
    }
  },
  methods: {
    /* 获取form表单数据 */
    getForm() {
      return this.formData
    },
    reset() {
      this.formData = {
        configName: '',
        professionalGroup: '',
        configurationType: '',
        visibleRange: '',
        appointor: '',
      }
    },
    validate() {
      this.$refs['Form'].validate((valid) => {
        if (valid) {
          this.saveParameter()
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    async saveParameter() {
      let query = {}
      query.queryInfo = {
        paramList: this.queryParams.map((i) => ({
          ...i,
          validInfo: i.validInfo == ',' ? '' : i.validInfo,
        })),
      }

      query.satelliteId = this.satellite.id
      query.conditionName = this.formData.configName
      query.roleGroup = this.formData.professionalGroup
      query.permissionType = this.formData.visibleRange
      query.conditionType = this.formData.configurationType
      query.id = this.formData.id || null

      const { visibleRange } = this.formData
      // 私人 | 公开可见
      if (visibleRange === 1 || visibleRange === 2) {
        query.permissionInfo = null
      }

      // 指定组可见
      if (visibleRange === 3) {
        query.permissionInfo = this.formData.groups.join(',')
      }

      // 指定人可见
      if (visibleRange === 4) {
        query.permissionInfo = this.formData.appointor.join(',')
      }

      const res = await monitor.saveOrUpdateCondition(query)
      if (res.data.status) {
        this.$message.success('保存成功!')
        this.reset()
        this.$EventBus.$emit('saveParameterClose')
        this.isSaveDataDialog = false
      }
    },
    setFormData(config) {
      this.formData.professionalGroup = Number(config.roleGroup)
      this.formData.configName = config.conditionName
      this.formData.configurationType = config.conditionType
      this.formData.id = config.id
      this.formData.visibleRange = config.permissionType
      if (this.formData.visibleRange === 3) {
        this.formData.groups = config.permissionInfo.split(',')
      }
      if (this.formData.visibleRange === 4) {
        this.formData.appointor = config.permissionInfo.split(',')
      }
    },
  },
  mounted() {
    this.$EventBus.$on('showSaveParameterDialog', (queryParams, config) => {
      this.title = '保存'
      this.queryParams = queryParams
      this.isSaveDataDialog = true
      this.reset()
      // if (config) {
      //   this.title = '更新'
      //   this.setFormData(config)
      // } else {
      //   this.reset()
      // }
    })
    this.$EventBus.$on('showEditParameterDialog', (config) => {
      this.title = '更新'
      const paramList = JSON.parse(config.conditionContent)?.paramList
      this.queryParams = paramList

      this.setFormData(config)

      this.isSaveDataDialog = true
    })
  },
  watch: {
    isSaveDataDialog() {
      if (!this.isSaveDataDialog) {
        this.reset()
        setTimeout(() => {
          document.querySelector('.el-popover__reference-wrapper .el-button').click()
        }, 10)
      }
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
}
</script>

<style scoped lang="scss">
.icons {
  position: fixed;
  bottom: 40px;
  right: 20px;
  width: 20px;
  height: 60px;

  img {
    width: 20px;
    cursor: pointer;
  }
}
</style>
