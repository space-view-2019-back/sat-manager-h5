<template>
  <div class="save">
    <div class="icons">
      <div class="save">
        <img
          @click="showSaveDialog"
          v-if="isSave"
          src="~@/assets/images/icon/save.png"
          alt=""
        />
        <img v-else src="~@/assets/images/icon/disableSave.png" alt="" />
      </div>
      <div class="download"><img src="~@/assets/images/icon/download.png" alt="" /></div>
    </div>

    <!-- 设置关联参数弹窗 -->
    <el-dialog :visible.sync="isSaveDialog" width="800px" :title="title">
      <el-form
        :model="formData"
        :rules="rules"
        ref="ruleForm"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="专业组" prop="roleGroup">
          <el-select v-model="formData.roleGroup" placeholder="请选择">
            <el-option
              v-for="item in professionalGroup"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="配置名称" prop="reportName">
          <el-input v-model="formData.reportName"></el-input>
        </el-form-item>

        <el-form-item label="可见范围" prop="permissionType">
          <el-radio-group v-model="formData.permissionType">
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
          prop="users"
          v-if="formData.permissionType === 4"
        >
          <el-select
            v-model="formData.users"
            multiple
            filterable
            remote
            reserve-keyword
            collapse-tags
            placeholder="请选择"
            :loading="loading"
          >
            <el-option
              v-for="item in userList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>

        <!-- <el-form-item
          label="指定组可见"
          prop="groups"
          v-if="formData.permissionType === 3"
        >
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

      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="isSaveDialog = false">取 消</el-button>
        <el-button type="primary" size="small" @click="saveTable">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import monitor from 'api/sat-basic/monitor'
import { visibleRanges } from './config'
import store from 'store/store'
import { mapState } from 'vuex'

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
    satellite: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    const checkUsers = (rule, value, callback) => {
      if (Array.isArray(value) && !value.length) {
        callback(new Error('请选择指定人'))
      } else {
        callback()
      }
    }
    return {
      // 可见范围
      visibleRanges,
      isSaveDialog: false,
      isSave: false,
      title: '保存',
      formData: {
        queryInfo: {}, // 参考之前的查询信息
        totalDetailList: [], // 参考参数报表JSON 串
        roleGroup: '', // 专业组必填
        reportName: '', // 报表名称必填
        permissionType: '', // 权限类型必填
        permissionInfo: '', // 权限信息,指定有用户或专业组必填，用【,】分开
        satelliteId: '', // 卫星ID必填
        users: [],
        groups: [],
        id: '',
      },
      rules: {
        reportName: [{ required: true, message: '请输入报表名称', trigger: 'blur' }],
        roleGroup: [{ required: true, message: '请选择专业组', trigger: 'blur' }],
        permissionType: [{ required: true, message: '请选择可见范围', trigger: 'blur' }],
        users: [
          {
            required: true,
            validator: checkUsers,
            message: '请选择指定人',
            trigger: 'blur',
          },
        ],
        groups: [{ required: true, message: '请选择指定组', trigger: 'blur' }],
      },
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
      reportId: 0,
    }
  },
  methods: {
    clearData() {
      this.formData = {
        queryInfo: {},
        totalDetailList: [],
        roleGroup: '',
        reportName: '',
        permissionType: '',
        permissionInfo: '',
        satelliteId: '',
        users: [],
        groups: [],
        id: '',
      }
    },
    showSaveDialog() {
      if (this.tableLoading) return
      this.isSaveDialog = true
      this.title = this.formData.id ? '编辑' : '保存'
    },
    async saveTable() {
      this.$refs['ruleForm'].validate(async (valid) => {
        if (!valid) {
          return false
        }
        const { roleGroup, reportName, permissionType, groups, users, id, timeType } =
          this.formData
        const query = {
          satelliteId: this.satellite.id,
          id: id || null,
          roleGroup,
          reportName,
          permissionType,
          queryInfo: id ? this.formData.queryInfo : this.search,
          totalDetailList: this.tableDataSaveData,
        }
        if (permissionType === 3) {
          query.permissionInfo = groups.join(',')
        }
        if (permissionType === 4) {
          query.permissionInfo = users.join(',')
        }
        try {
          const res = await monitor.saveOrUpdateReport(query)
          if (res.data.status) {
            this.$message.success('保存成功!')
            this.clearData()
            this.isSaveDialog = false
            if (this.title === '编辑') {
              this.$EventBus.$emit('renovate')
            }
          }
        } catch (error) {
          this.$message.error('保存失败')
        }
      })
    },
    setForm(data) {
      try {
        this.formData.permissionType = data.permissionType
        this.formData.reportName = data.reportName
        this.formData.roleGroup = Number(data.roleGroup)
        this.formData.id = data.id
        if (data.reportCondition) {
          this.formData.queryInfo = JSON.parse(data.reportCondition)
        }
        if (this.formData.permissionType === 3) {
          this.formData.groups = data.permissionInfo.split(',')
        }
        if (this.formData.permissionType === 4 && data.permissionInfo) {
          this.formData.users = data.permissionInfo.split(',')
        }
      } catch (error) {
        console.log(error)
      }
    },
  },
  mounted() {
    // 请求参数
    this.$EventBus.$on('monitorQueryList', (query) => {
      this.clearData()
      this.search = query
      this.isSave = true
    })
    // 请求参数变化
    this.$EventBus.$on('searchDataChange', () => {
      this.isSave = false
    })
    // 保存表格数据
    this.$EventBus.$on('tableDataSaveData', (data) => {
      this.tableDataSaveData = data
    })
    // 编辑
    this.$EventBus.$on('showEdit', (data) => {
      this.title = '编辑'
      // JSON字符串转对象
      this.setForm(data)
      this.isSaveDialog = true
    })
    // 回显数据
    this.$EventBus.$on('showTableInfo', (data) => {
      this.$nextTick(() => {
        this.title = '编辑'
        // JSON字符串转对象
        this.setForm(data)
        this.isSave = false
        // this.isSave = true
      })
    })
  },
  computed: {
    ...mapState({
      tableLoading: (state) => state.healthMonitor.tableLoading,
    }),
  },
  beforeDestroy() {
    this.$EventBus.$off('monitorQueryList')
    this.$EventBus.$off('tableDataSaveData')
    this.$EventBus.$off('searchDataChange')
    this.$EventBus.$off('showEdit')
  },
  watch: {
    isSaveDialog() {
      if (!this.isSaveDialog && this.title == '编辑') {
        this.clearData()
      }
      if (!this.isSaveDialog && !this.formData.id) {
        this.clearData()
      }
    },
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
