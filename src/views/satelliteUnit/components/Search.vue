<template>
  <div class="search">
    <el-form :inline="true" :model="searchForm" class="demo-form-inline">
      <el-form-item label="星座卫星">
        <el-cascader
          v-model="searchForm.SatelliteId"
          size="small"
          :options="SatelliteGroup"
          filterable
          clearable
          @change="saveSatelliteId"
        ></el-cascader>
      </el-form-item>

      <el-form-item label="分系统">
        <el-select
          v-model="searchForm.sysCode"
          size="small"
          style="width: 200px"
          placeholder="请选择分系统"
          clearable
        >
          <el-option
            :label="item.label"
            :value="item.value"
            v-for="(item, index) in systemOptions"
            :key="index"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="厂家">
        <el-select
          v-model="searchForm.providerName"
          size="small"
          style="width: 250px"
          placeholder="请选择厂家"
          clearable
        >
          <el-option
            :label="item.label"
            :value="item.value"
            v-for="(item, index) in providerConfig"
            :key="index"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="部件">
        <el-cascader
          v-model="searchForm.unitGroup"
          :options="componentList"
          size="small"
          style="width: 250px"
          placeholder="请选择部件"
          clearable
        ></el-cascader>
      </el-form-item>

      <el-form-item label="" label-width="0">
        <el-button size="small" @click="addCots">
          <i class="el-icon-plus"></i>
          添加部件
        </el-button>
      </el-form-item>
    </el-form>

    <el-dialog
      :title="addType == 'add' ? '添加部件' : '编辑部件'"
      :visible.sync="dialogVisible"
      width="35%"
      :before-close="handleClose"
    >
      <div>
        <el-form
          :model="addForm"
          :rules="rules"
          ref="addForm"
          label-width="100px"
          class="add-form"
        >
          <el-form-item label="类型" prop="unitType">
            <el-select
              style="width: 100%"
              v-model="addForm.unitType"
              size="small"
              placeholder="请选择类型"
            >
              <el-option label="COST" value="COST"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="分系统" prop="sysCode">
            <el-select
              v-model="addForm.sysCode"
              size="small"
              style="width: 100%"
              placeholder="请输入分系统, 例如控制"
              clearable
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="(item, index) in systemOptions"
                :key="index"
              ></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="部件统称" prop="unitGroup">
            <el-select
              v-model="addForm.unitGroup"
              filterable
              allow-create
              default-first-option
              size="small"
              style="width: 100%"
              placeholder="请输入部件型号, 例如动量轮"
            >
              <el-option
                v-for="item in unitGroupVoList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="部件型号" prop="unitStyle">
            <el-input
              v-model="addForm.unitStyle"
              size="small"
              placeholder="请输入部件型号, 例如0.2Nms动量轮"
            ></el-input>
          </el-form-item>

          <el-form-item label="厂家名称" prop="providerName">
            <el-select
              v-model="addForm.providerName"
              filterable
              allow-create
              default-first-option
              size="small"
              style="width: 100%"
              placeholder="请输入厂家名称, 例如揽月"
            >
              <el-option
                v-for="item in providerConfig"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="所属设备" prop="device">
            <el-input
              v-model="addForm.device"
              size="small"
              placeholder="请输入所属设备, 例如动量轮X"
            ></el-input>
          </el-form-item>

          <el-form-item label="星座卫星" prop="satelliteIds">
            <el-cascader
              size="small"
              v-model="addForm.satelliteIds"
              :options="SatelliteGroup"
              :props="{ multiple: true }"
              collapse-tags
              style="width: 100%"
              @change="setSatelliteIds"
            ></el-cascader>
          </el-form-item>
          <div>
            <el-form-item label="负责人">
              <div class="add-user-list-content">
                <div
                  class="add-user-list"
                  v-for="(item, index) in addForm.list"
                  :key="index"
                >
                  <el-form-item
                    label-width="0"
                    :prop="`list[${index}].satName`"
                    :rules="[
                      {
                        required: true,
                        message: ' ',
                        trigger: 'change',
                      },
                    ]"
                  >
                    <el-input
                      v-model="item.satName"
                      :disabled="true"
                      size="small"
                      style="width: 100%"
                      class="ipt"
                    ></el-input>
                  </el-form-item>
                  <el-form-item
                    label=""
                    label-width="0"
                    :prop="`list[${index}].userId`"
                    :rules="[
                      {
                        required: true,
                        message: ' ',
                        trigger: 'change',
                      },
                    ]"
                  >
                    <el-select
                      v-model="item.userId"
                      filterable
                      size="small"
                      class="select"
                      style="width: 100%"
                      placeholder="请选择负责人"
                    >
                      <el-option
                        v-for="item in userList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </div>
              </div>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <span slot="footer" :class="{ 'dialog-footer': addType == 'edit' }">
        <el-popconfirm
          confirm-button-text="确认"
          cancel-button-text="取消"
          icon="el-icon-info"
          icon-color="red"
          title="确认删除？"
          @confirm="del"
          v-if="addType == 'edit'"
        >
          <el-button slot="reference" type="danger" :loading="delLoading" size="small">
            删除
          </el-button>
        </el-popconfirm>

        <div>
          <el-button size="small" @click="dialogVisible = false">取 消</el-button>
          <el-button
            size="small"
            :loading="saveLoading"
            type="primary"
            @click="saveSatelliteUnit"
          >
            确 定
          </el-button>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { systemOptions } from '../config/index.js'
import cotsComponentApi from 'api/sat-basic/cotsComponent.js'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import UserModel from 'api/sat-basic/UserModel'
import store from 'store/store'

export default {
  props: {
    SatelliteGroup: {
      type: Array,
      default: () => [],
    },
    satelliteGroupList: {
      type: Object,
      default: () => ({}),
    },
    userList: {
      type: Array,
      default: () => [],
    },
    unitGroupList: {
      type: Array,
      default: () => [],
    },
    providerConfig: {
      type: Array,
      default: () => [],
    },
    componentList: {
      type: Array,
      default: () => [],
    },
    unitGroupVoList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      systemOptions,
      dialogVisible: false,
      addType: 'add',
      saveLoading: false,
      delLoading: false,
      current: 1,
      pageSize: '10',
      searchForm: {
        sysCode: '', // 分系统
        providerName: '', // 厂家名称
        unitGroup: '',
        SatelliteId: '',
      },
      addForm: {
        satelliteIds: [],
        unitType: 'COST', // 部件类型
        sysCode: '', // 分系统
        unitGroup: '', // 部件统称
        unitStyle: '', // 部件型号
        providerName: '', // 厂家名称
        device: '', // 所属设备
        // 部件负责人存json
        list: [
          {
            satId: '',
            satName: '',
            userId: '',
          },
        ],
      },
      rules: {
        unitType: [{ required: true, message: ' ', trigger: 'change' }],
        sysCode: [{ required: true, message: ' ', trigger: 'change' }],
        unitGroup: [{ required: true, message: ' ', trigger: 'change' }],
        unitStyle: [{ required: true, message: ' ', trigger: 'change' }],
        providerName: [{ required: true, message: ' ', trigger: 'change' }],
        device: [{ required: true, message: ' ', trigger: 'change' }],
        satelliteIds: [{ required: true, message: ' ', trigger: 'change' }],
      },
    }
  },
  created() {
    this.queryAuthedParamGroup()
    this.getList()
  },
  watch: {
    searchForm: {
      deep: true,
      handler() {
        this.getList()
      },
    },
    dialogVisible() {
      if (!this.dialogVisible) {
        this.resSetAddFrom()
      }
    },
    SatelliteGroup: {
      deep: true,
      handler() {
        this.initSatelliteId()
      },
    },
  },
  methods: {
    saveSatelliteId(data) {
      localStorage.setItem('satelliteUnit-satelliteId', JSON.stringify(data))
      this.initSatelliteId()
    },
    initSatelliteId() {
      const localSatelliteIdJSON = localStorage.getItem('satelliteUnit-satelliteId')
      if (localSatelliteIdJSON) {
        this.searchForm.SatelliteId = JSON.parse(localSatelliteIdJSON)
      } else if (!this.searchForm.SatelliteId && this.SatelliteGroup.length) {
        this.searchForm.SatelliteId = this.SatelliteGroup[0].children[0].value
      }
      this.getParamOptions(this.searchForm.SatelliteId)
    },
    async getList() {
      if (!this.searchForm.SatelliteId) {
        return
      }
      const query = {
        size: this.pageSize,
        current: this.current,
        satelliteId: this.searchForm.SatelliteId[this.searchForm.SatelliteId.length - 1],
        sysCode: this.searchForm.sysCode,
        unitStyle: this.searchForm.unitStyle,
        providerName: this.searchForm.providerName,
        unitGroup: this.searchForm.unitGroup[this.searchForm.unitGroup.length - 1],
      }
      const res = await cotsComponentApi.getSatelliteUnitList(query)
      if (res.data.status) {
        this.$EventBus.$emit('tableList', res.data.info)
      }
    },
    /**
     * 保存
     */
    saveSatelliteUnit() {
      this.$refs['addForm'].validate(async (valid) => {
        if (valid) {
          const query = {
            ...this.addForm,
            unitPersonList: this.addForm.list,
            id: this.addType == 'add' ? null : this.addForm.id,
          }
          delete query.list
          delete query.satelliteIds

          this.saveLoading = true
          const res = await cotsComponentApi.saveSatelliteUnit(query)
          if (res.data.status) {
            this.$toastUtil.showMessage('添加成功', 'success')
            this.getList()
            this.resSetAddFrom()
            this.dialogVisible = false
          }
          this.saveLoading = false
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    /**
     * 删除
     */
    async del() {
      this.delLoading = true
      const res = await cotsComponentApi.satelliteUnitDelete(this.addForm.id)
      if (res.data.status) {
        this.$toastUtil.showMessage('删除成功', 'success')
        this.getList()
        this.resSetAddFrom()
        this.dialogVisible = false
      }
      this.delLoading = true
    },
    setSatelliteIds() {
      const arr = []
      for (let i = 0; i < this.addForm.satelliteIds.length; i++) {
        const [key, satId] = this.addForm.satelliteIds[i]
        arr.push({
          satId: satId,
          satName: this.satelliteGroupList[key].find((i) => i.id == satId)?.cnName,
          userId: '',
        })
      }
      this.addForm.list = arr
    },
    resSetAddFrom() {
      if (!this.$refs['addForm']) {
        this.resSetAddFrom()
        return
      }
      setTimeout(() => {
        this.addForm = {
          satelliteIds: [],
          unitType: 'COST', // 部件类型
          sysCode: '', // 分系统
          unitGroup: '', // 部件统称
          unitStyle: '', // 部件型号
          providerName: '', // 厂家名称
          device: '', // 所属设备
          // 部件负责人存json
          list: [
            {
              satId: '',
              satName: '',
              userId: '',
            },
          ],
        }
        this.$refs['addForm'].resetFields()
      }, 100)
    },
    addCots() {
      this.dialogVisible = true
      this.addType = 'add'
      this.$nextTick(() => {
        this.resSetAddFrom()
      })
    },
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      /* 如果vuex已经存在此数据，不再请求 */
      let res = await UserModel.queryAuthedParamGroup()
      if (res.data.status) {
        let satIdPackageNameBParamsMaps = Object.freeze(res.data.info)
        store.commit(
          'faultManagement/SET_SATID_PACKAGE_MAPS',
          satIdPackageNameBParamsMaps
        )
      }
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      let packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!packageNameBParamsMap) {
        this.$message.warning('当前卫星没有参数，请选择其他卫星')
        store.commit('faultManagement/SET_PACKAGE_NAME_TREE', [])
        return
      }
      let packageNameTree = []
      let packageIdNameMaps = {}
      Object.keys(packageNameBParamsMap)?.forEach((e) => {
        let newItem = {
          label: e,
          value: e,
          children: [],
        }
        newItem.children = packageNameBParamsMap[e].map((e) => {
          packageIdNameMaps[e.id] = `${e.paraCode}-${e.paraName}`
          return {
            label: `${e.paraCode}-${e.paraName}`,
            value: `${e.paraCode}*${e.id}*${e.procDesc}`,
          }
        })
        packageNameTree.push(newItem)
      })
      store.commit(
        'faultManagement/SET_PACKAGE_ID_NAME_MAPS',
        Object.freeze(packageIdNameMaps)
      )
      store.commit(
        'faultManagement/SET_PACKAGE_NAME_TREE',
        Object.freeze(packageNameTree)
      )
    },
    onSubmit() {
      console.log('submit!')
    },
    handleClose(done) {
      done()
    },
  },
  mounted() {
    this.$EventBus.$on('editCost', (data) => {
      this.dialogVisible = true
      this.addType = 'edit'
      const list = []
      const satelliteIds = []
      Object.keys(data.showList).forEach((key) => {
        const item = data.showList[key]
        item.forEach((i) => {
          satelliteIds.push([key, i.satId])
          list.push({
            satId: i.satId,
            satName: i.satelliteName,
            userId: i.userId,
          })
        })
      })
      data['list'] = list
      data['satelliteIds'] = satelliteIds
      this.addForm = { ...this.addForm, ...cloneDeep(data) }
      console.log(this.addForm)
    })
    this.$EventBus.$on('handleSizeChange', (data) => {
      this.current = 1
      this.pageSize = data.size
      console.log(data.size, 'data.size')
      this.getList()
    })
    this.$EventBus.$on('handleCurrentChange', (data) => {
      this.current = data.current
      this.getList()
    })
  },
  computed: {
    ...mapState({
      satIdPackageNameBParamsMaps: (state) =>
        state.faultManagement.satIdPackageNameBParamsMaps,
    }),
  },
  beforeDestroy() {
    this.$EventBus.$off('editCost')
    this.$EventBus.$off('handleSizeChange')
    this.$EventBus.$off('handleCurrentChange')
  },
}
</script>

<style lang="scss" scoped>
.search {
  padding: 15px 20px;
  background-color: #fff;

  .el-form-item {
    margin-right: 100px;

    &:last-child {
      margin-right: 0;
      width: 100px;
      height: 40px;
      :deep(.el-form-item__content) {
        width: 100%;
        height: 40px;
      }
    }
  }

  .add {
    display: flex;
    justify-content: end;
  }

  .add-form {
    .el-form-item {
      margin-bottom: 1px;
      margin-right: 50px;
      width: auto !important;

      :deep(.el-form-item__content) {
        width: auto !important;
        // width: 100% !important;
        // margin-left: 0 !important;
      }

      :deep(.el-form-item__label) {
        display: flex;
        justify-content: flex-start;

        &::before {
          display: none;
        }
      }
      :deep(.add-user-list-content) {
        height: 20vh;
        overflow: auto;

        .el-form-item {
          margin: 0;
          width: 50% !important;
        }
        .add-user-list {
          display: flex;

          .el-input__inner {
            border-radius: 0;
          }
        }
      }
    }
    :deep(.is-required) {
      .el-form-item__label {
        display: flex;
        justify-content: flex-start;

        &::after {
          content: '*';
          color: #f56c6c;
          margin-left: 0.25rem;
          line-height: 45px;
        }
      }
    }
  }

  :deep(.el-dialog__body) {
    padding-top: 10px;
    padding-left: 40px;
  }

  :deep(.dialog-footer) {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
