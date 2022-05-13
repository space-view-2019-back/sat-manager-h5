<template>
  <div>
    <el-dialog
      :before-close="handleClose"
      :title="title"
      :visible.sync="isVisible"
      :width="width"
      class="table-dialog"
    >
      <div>
        <el-tabs v-model="activeName" :before-leave="beforeLeave">
          <el-tab-pane label="基本配置" name="first">
            <el-form ref="formData" :model="formData" :rules="rules" label-position="top" label-width="100px">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="卫星名称" prop="cnName">
                    <el-input v-model="formData.cnName"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="卫星代号" prop="alias">
                    <el-input v-model="formData.alias"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="轨道高度" prop="orbitHeight">
                    <el-input v-model="formData.orbitHeight"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="轨道倾角" prop="orbitDip">
                    <el-input v-model="formData.orbitDip"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="两行数编号" prop="catalogNumber">
                    <el-input v-model="formData.catalogNumber"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="与地面站约定卫星标识" prop="stationCatalogNumber">
                    <el-input v-model="formData.stationCatalogNumber"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="发射时间" required>
                    <el-date-picker
                      v-model="formData.launchTime"
                      placeholder="选择日期时间"
                      type="datetime"
                      value-format="yyyy-MM-dd hh:mm:ss">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="所属星座" required>
                    <el-select v-model="formData.constellationId" clearable placeholder="请选择">
                      <el-option
                        v-for="item in options"
                        :key="item.id"
                        :label="item.constellationName"
                        :value="item.id"
                      >
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="可用地面站：" required>
                <el-select v-model="formData.stationIdList" clearable multiple placeholder="请选择地面站" style="width: 100%">
                  <el-option
                    v-for="item in stationOptions"
                    :key="item.id"
                    :disabled="item.disabled"
                    :label="item.name"
                    :value="item.id"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item><h3>机器人配置</h3></el-form-item>
              <el-form-item>
                <el-table ref="robotTable" :data="robotList" :loading="loading">
                  <el-table-column label="机器人名称" prop="remark">
                    <template slot-scope="{row}">
                      <span> {{ row.robotInfo.remark }} </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="机器人webhook" prop="webhook">
                    <template slot-scope="{row}">
                      <span> {{ row.robotInfo.webhook }} </span>
                    </template>
                  </el-table-column>
                  >
                  <el-table-column label="机器人自签signKey" prop="signKey">
                    <template slot-scope="{row}">
                      <span> {{ row.robotInfo.signKey }} </span>
                    </template>
                  </el-table-column>
                  >
                  <el-table-column width="120">
                    <template slot-scope="{row}">
                      <el-button type="text" @click="updateRobot(row)">修改</el-button>
                      <el-popconfirm
                        v-if="!showTip"
                        cancel-button-text='取消'
                        confirm-button-text='确定'
                        icon="el-icon-info"
                        icon-color="red"
                        title="是否确认删除?"
                        @confirm="removeDingRobot(row)"
                      >
                        <!--                        @confirm="delRoleType(row, rowIndex)"-->
                        <el-button slot="reference" type="text">删除</el-button>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
                <span class="add-robot" @click="addRobot">
                  ＋新增机器人
                </span>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="参数判读规则" name="second">
            <div class="demand-put">
              <div class="put-item">
                <el-input v-model="queryCondition.name" placeholder="请输入参数名" style="width: 200px"/>
                <el-input v-model="queryCondition.code" placeholder="请输入参数代号" style="width: 200px"/>
                <el-button size="small" type="primary" @click="searchCondition">搜索</el-button>
                <el-button size="small" @click="resetTable">重置</el-button>
                <el-button size="small" @click="openVisible">新增</el-button>
              </div>
              <span v-if="showTip" class="tip-text">
                点击保存后即成功新增或修改
              </span>
            </div>
            <ux-grid ref="plxTable"
                     :data="tableData.slice((currentPage-1)*10,currentPage*10)"
                     :edit-config="{trigger: 'click', mode: 'cell'}"
                     :highlightCurrentRow="false"
                     :tree-config="{children: 'associateRules'}"
                     border
                     height="440"
                     keep-source
                     row-id="fakeId"
                     show-overflow>
              <template slot="empty">
                <span>暂无数据</span>
              </template>
              <ux-table-column type="index" width="80">
                <template v-slot="{ row, rowIndex }">
                  <span> {{ row.hasChild ? '' : rowIndex }} </span>
                </template>
              </ux-table-column>
              <ux-table-column field="paraName" min-width="140" title="参数名" tree-node/>
              <ux-table-column field="paraCode" min-width="60" title="参数代号"/>
              <ux-table-column edit-render field="ruleType" title="判读规则" width="120">
                <template v-slot:edit="scope">
                  <el-select v-model="scope.row.ruleType" @change="changeType(scope.row)">
                    <el-option
                      v-for="item in typeList"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"/>
                  </el-select>
                </template>
                <template v-slot="{ row }">{{ getLabel(row.ruleType) }}</template>
              </ux-table-column>
              <ux-table-column edit-render field="ruleDesc" min-width="120" title="判读描述">
                <template v-slot:edit="scope">
                  <template v-if="scope.row.procId === 77">
                    <el-select
                      v-model="scope.row.ruleDesc"
                      collapse-tags
                      :multiple="scope.row.ruleType === 2 || scope.row.ruleType === 3">
                      <el-option
                        v-for="item in paramProcDesc(scope.row)"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"/>
                    </el-select>
                  </template>
                  <template v-else>
                    <el-input v-model="scope.row.ruleDesc"/>
                  </template>
                </template>
                <template v-slot="{ row }">
                  {{ getParamProcDescLabel(row) }}
                </template>
              </ux-table-column>
              <ux-table-column edit-render field="errorRange" min-width="100" title="允许最小偏差范围">
                <template v-slot:edit="scope">
                  <el-input v-model="scope.row.errorRange"></el-input>
                </template>
              </ux-table-column>
              <ux-table-column field="isAssociated" min-width="80" title="是否关联判读规则">
                <template v-slot="{row}">
                  <template v-if="row.hasChild">
                    <span>未关联</span>
                  </template>
                  <el-switch
                    v-else
                    v-model="row.isAssociated"
                    active-color="#13ce66"
                    inactive-color="#ff4949">
                  </el-switch>
                </template>
              </ux-table-column>
              <ux-table-column field="status" min-width="60" title="是否启用">
                <template v-slot="{row}">
                  <template v-if="row.hasChild">
                    <span>默认</span>
                  </template>
                  <template v-else>
                    <el-switch
                      v-model="row.status"
                      active-color="#13ce66"
                      inactive-color="#ff4949">
                    </el-switch>
                  </template>
                </template>
              </ux-table-column>
              <ux-table-column min-width="200" title="关联判读规则">
                <template v-slot="{row}">
                  <template v-if="row.isAssociated">
                    <el-button @click="addAssociated(row)">新增关联</el-button>
                  </template>
                  <template v-else-if="row.hasChild">
                    <el-button @click="addChildRule(row)">
                      选择关联对象
                    </el-button>
                  </template>
                  <template v-else>
                    <span>未关联</span>
                  </template>
                </template>
              </ux-table-column>
              <ux-table-column title="操作" width="180">
                <template v-slot="{ row, rowIndex }">
                  <el-button v-if="!row.hasChild" :loading="row.loading" @click="saveEvent(row, rowIndex)">{{
                      row.loading ? '保存中' : '保存'
                    }}
                  </el-button>
                  <el-popconfirm
                    v-if="!showTip"
                    cancel-button-text='取消'
                    confirm-button-text='确定'
                    icon="el-icon-info"
                    icon-color="red"
                    title="是否确认删除?"
                    @confirm="delRoleType(row, rowIndex)"
                  >
                    <el-button slot="reference">删除</el-button>
                  </el-popconfirm>
                </template>
              </ux-table-column>
            </ux-grid>
            <el-pagination
              :current-page="currentPage"
              :total="total"
              background
              layout="total, prev, pager, next"
              style="margin-top: 15px;text-align: center"
              @current-change="handleCurrentChange">
            </el-pagination>
          </el-tab-pane>
          <!-- Tcp配置 -->
          <el-tab-pane label="Tcp配置" name="three">
            <el-form ref="formTcp" :model="formTcp" :rules="rulesTcp" label-position="top" label-width="100px">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="连接名" prop="name">
                    <el-input v-model="formTcp.name" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="卫星名称">
                    <el-input :value="formData.cnName" disabled></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="供应商" prop="providerId">
                    <el-select v-model="formTcp.providerId" clearable placeholder="请选择地面站" style="width: 100%">
                      <el-option
                        v-for="item in providerOptions"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      >
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="域名" prop="host">
                    <el-input v-model="formTcp.host" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="端口号" prop="port">
                    <el-input v-model="formTcp.port" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="使用类型" prop="type">
                     <el-select v-model="formTcp.type" clearable placeholder="使用类型" style="width: 100%">
                      <el-option
                        v-for="item in typeOptions"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                      >
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="两行编号" prop="catalogNumber">
                    <el-input v-model="formTcp.catalogNumber" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="Tcp描述">
                    <el-input v-model="formTcp.tcpDesc" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="3">
                  <el-form-item label="是否为测试tcp">
                    <el-switch v-model="formTcp.isTest"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="3">
                  <el-form-item label="是否为服务端">
                    <el-switch v-model="formTcp.isServer"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="2">
                  <el-form-item label="是否禁用">
                    <el-switch v-model="formTcp.isDisable"></el-switch>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="saveChange">确 定</el-button>
      </span>
    </el-dialog>
    <!--机器人信息-->
    <el-dialog :visible.sync="visible" title="机器人信息">
      <el-form :model="robotForm" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="机器人名称" required>
              <el-input v-model="robotForm.remark"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机器人webhook" required>
              <el-input v-model="robotForm.webhook"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="机器人signKey" required>
              <el-input v-model="robotForm.signKey"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否测试" required>
              <el-select v-model="robotForm.isTest" placeholder="是否测试">
                <el-option
                  v-for="item in testOptions"
                  :key="item.key"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="信息类型" required>
              <el-select style="width: 100%" v-model="robotForm.msgTypes" multiple placeholder="信息类型">
                <el-option
                  v-for="item in levelOption"
                  :key="item.value"
                  :label="item.desc"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="addRobotFun">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="paramVisible" @opened="openParam">
      <div class="visible-param">
        <paramSelect ref="paramSelect" :satellite="this.formData">
          <template #btn>
            <el-button size="mini" @click="getInfo">
              配置规则
            </el-button>
          </template>
        </ParamSelect>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import satelliteModel from 'api/sat-satellite/SatelliteModel'
import paramSelect from 'components/ParamSelect'
import { cloneDeep, isArray, random } from 'lodash'

export default {
  name: 'Modal',
  props: {
    width: {
      type: String,
      default: () => {
        return '80%'
      }
    },
    stationOptions: {
      type: Array,
      default: () => {
        return []
      }
    },
    options: {
      type: Array,
      default: () => {
        return []
      }
    },
    providerOptions: {
      type: Array,
      default: () => {
        return []
      }
    },
    title: {
      type: String,
      default: () => {
        return '卫星信息'
      }
    },
    isVisible: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    robotData: {
      type: Array,
      default: () => {
        return []
      }
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      }
    }
  },
  data () {
    const rules = { 
      cnName: [{
        required: true,
        message: '请输入卫星名称',
        trigger: 'blur'
      }],
      alias: [{
        required: true,
        message: '请输入卫星代号',
        trigger: 'blur'
      }],
      orbitHeight: [{
        required: true,
        message: '请输入轨道高度',
        trigger: 'blur'
      }],
      orbitDip: [{
        required: true,
        message: '请输入轨道倾角',
        trigger: 'blur'
      }],
      catalogNumber: [{
        required: true,
        message: '请输入两行数编号',
        trigger: 'blur'
      }],
      stationCatalogNumber: [{
        required: true,
        message: '请输入与地面站约定卫星标识',
        trigger: 'blur'
      }]
    }
    const rulesTcp = {
      name: [{
        required: true,
        message: '请输入名称',
        trigger: 'blur'
      }],
      providerId: [{
        required: true,
        message: '请选择供应商',
        trigger: 'blur'
      }],
      host: [{
        required: true,
        message: '请输入域名',
        trigger: 'blur'
      }],
      port: [{
        required: true,
        message: '请输入端口号',
        trigger: 'blur'
      }],
      type: [{
        required: true,
        message: '请选择使用类型',
        trigger: 'blur'
      }],
    }
    const typeList = [
      {
        label: '阈值',
        value: 1
      }, {
        label: '状态(判读描述中输正常值)',
        value: 2
      }, {
        label: '状态(判读描述中输异常值)',
        value: 3
      }, {
        label: '随时间不变',
        value: 4
      }, {
        label: '随时间递减',
        value: 5
      }, {
        label: '随时间递增',
        value: 6
      }, {
        label: '关联计算',
        value: 7
      }, {
        label: '范围变化',
        value: 9
      }]
    return {
      rules: rules,
      rulesTcp: rulesTcp,
      paramVisible: false,
      activeName: 'first',
      formData: this.form,
      formTcp: {
        satelliteId: '',
        providerId: '',
        name: '',
        host: '',
        port: '',
        isDisable: false,
        isTest: false,
        type: '',
        tcpDesc: '',
        catalogNumber: '',
        isServer: false
      },
      isOver: false,
      isSuccess: true,
      visible: false,
      robotForm: {},
      testOptions: [{
        key: 1,
        value: true,
        label: '测试'
      }, {
        key: 2,
        value: false,
        label: '正式'
      }], // * 默认普通信息0
      // * 紧急信息1 ，需要@相关负责人
      levelOption: [],
      robotList: this.robotData, // 指定卫星与钉钉机器人的关联数组
      satelliteAsRobot: [],
      typeList: typeList, // 查询参数
      query: {
        satelliteId: null,
        size: 10,
        current: 1
      },
      queryCondition: {
        name: null,
        size: 10,
        current: 1,
        code: null
      },
      total: 0,
      // 自动获取所有数据还是手动搜索
      useOption: true,
      showTip: false,
      pageSize: 10,
      isAdd: false,
      tableData: [],
      // 保存接口返回的数据，用来判断行是否改变，umyui自带判断方法无法监听下拉框多选数据改变
      ruleData: [],
      isAddChild: false,
      rowRule: {},
      // 当前页数
      currentPage: 1,
      typeOptions: [{
        id:'1',
        name:'遥测帧接收'
      },{
        id:'2',
        name:'指令发送'
      },{
        id:'3',
        name:'实时数传接收'
      }],
    }
  },
  watch: {
    form (newData) {
      this.formData = newData
    },
    robotData (newData) {
      this.robotList = newData
      this.$nextTick(() => {
        this.setCheckSelection()
      })
    }
  },
  components: {
    paramSelect
  },
  created () {
    this.getMsgTypeList()
  },
  computed: {
    getLabel () {
      return function (val) {
        const item = this.typeList.filter(item => item.value === val)[0]
        return item ? item.label : '无'
      }
    }
  },
  methods: {
    async getMsgTypeList () {
      const res = await satelliteModel.msgTypeList()
      const {
        data: {
          info = [],
          status
        }
      } = res
      if (status) {
        this.levelOption = info
      }
    },
    handleClose (done) {
      // this.$refs.plxTable?.reloadData([])
      if (this.option) {
        this.$confirm('输入未保存，是否退出？')
          .then(_ => {
            this.$emit('update:isVisible', false)
          })
          .catch(_ => {
          })
      } else {
        this.$emit('update:isVisible', false)
      }
      this.isOver = false
      this.activeName = 'first'
      this.showTip = false
      this.tableData = []
      this.total = 0
    },
    /**
     * 点击保存
     */
    async saveEvent (row, index) {
      const copyRow = cloneDeep(row)
      delete copyRow?._XID
      // 判断是否发生改变
      // 局部保存，并将行数据恢复到初始状态（如果 第二个参数record 为空则不改动行数据，只恢复状态）
      // 必须执行这个，不然下次点击保存，还是保存成功哦！状态没改变哦
      this.$refs.plxTable.reloadRow(row, null, null)
      // ...保存逻辑相关（后端呀，或者前端呀）
      if (!row.satelliteId) {
        row.satelliteId = this.formData.id
      }
      if (!row.ruleType || (!row.ruleDesc || row.ruleDesc.length < 1)) {
        this.$message.warning('判读规则及描述为必选项！')
        return
      }
      this.$set(row, 'loading', true)
      const ruleDesc = cloneDeep(row.ruleDesc)
      if (isArray(ruleDesc)) {
        row.ruleDesc = ruleDesc.join()
      }
      try {
        const res = await satelliteModel.saveOrUpdateParamRule(row)
        const { data: { status } } = res
        if (status) {
          this.$message({
            message: '修改成功',
            type: 'success'
          })
        }

        if (isArray(ruleDesc)) {
          row.ruleDesc = ruleDesc.slice(',')
        }
      } catch (e) {
        this.$message.warning('被关联对象必须选择判读规则，请注意检查!')
      }
      this.$set(row, 'loading', false)
      console.log(this.currentPage)
    },
    saveChange () {
      if (this.activeName === 'first') {
        this.$refs.formData.validate(valid => {
          if (valid) {
            this.$emit('sonEvent', 'saveSatellite', this.satelliteAsRobot)
          }
        })
      }else if (this.activeName === 'three') {
        this.formTcp.satelliteId = this.form.id
        this.$refs.formTcp.validate(valid => {
          if (valid) {
            this.$emit('sonEvent', 'saveTcp', this.formTcp)
          }
        })
      }
    }, 
    
    // 多选
    // handleSelectionChange (e) {
    //   const arr = []
    //   e.forEach(v => {
    //     const { id: dingRobotId } = v
    //     const data = {
    //       dingRobotId
    //     }
    //     arr.push(data)
    //   })
    //   this.satelliteAsRobot = arr
    //   this.$emit('sonEvent', 'satelliteAsRobot', arr)
    // },
    // 设置机器人多选框
    setCheckSelection () {
      this.robotList.forEach(v => {
        if (v.isBindSatellite) {
          this.$nextTick(() => {
            this.$refs.robotTable?.toggleRowSelection(v)
          })
        }
      })
    }, // 新增机器人
    async addRobotFun () {
      const { id = null } = this.formData
      if (!this.robotForm.satelliteId) {
        this.robotForm.satelliteId = id
      }
      const params = cloneDeep(this.robotForm)
      if (!params.msgTypes || params.msgTypes.length < 1) {
        this.$message.warning('请选择消息类型!')
        return
      }
      params.msgTypes = params.msgTypes.join()
      const res = await satelliteModel.addOrUpdateRobot(params)
      const { data } = res
      if (data.status) {
        this.$message.success('成功')
        this.visible = false
        this.$parent.getRobotDetail(id)
      }
    },
    // 删除判断规则
    async delRoleType (row, index) {
      const {
        id,
        hasChild
      } = row
      let { visibleData } = this.$refs.plxTable.getTableData()
      if (hasChild) {
        visibleData = this.filterNode(visibleData, row, 'fakeId')
        // 获取之前已经展开的
        let eExpand = this.$refs.plxTable.getTreeExpandRecords()
        // 获取之前滚动的位置
        let scrollTop = this.$refs.plxTable.tableExample().getScroll().scrollTop
        // 删除完数据了，你可能需要重新载入数据
        this.$refs.plxTable.reloadData(visibleData).then(() => {
          // 需要在reloadData方法之前调用，然后把之前展开的用变量保存起来！
          eExpand.forEach(row => {
            this.$refs.plxTable.setTreeExpand(row, true)
          })
          // 如果不调用滚动到之前的表格位置，那么你会感觉到当你重新赋值数据的时候，会滚动到顶部!
          // 注意树表格改变数据源滚动条滚动到顶部，你设置dataChangesScrollTop为false是一样滚动到顶部的，所以你还是用下面的方式滚动回去吧！
          this.$refs.plxTable.pagingScrollTopLeft(scrollTop)
        })
        return
      }
      if (!id) {
        // 该规则尚未保存到后台
        console.log(row.id)
      } else {
        // 该规则存在后台
        const res = await satelliteModel.deleteParamRule(id)
        const { data } = res
        if (data.status) {
          this.$message.success('删除成功')
          await this.searchCondition()
        }
      }
    },
    filterNode (data, row, rowId) {
      let newData = data.filter(x => x[rowId] !== row[rowId])
      newData.forEach(x => x.associateRules && (x.associateRules = this.filterNode(x.associateRules, row, rowId)))
      return newData
    },
    async getData () {
      this.pageSize = 10
      this.currentPage = 1
      this.isAdd = false
      this.query.satelliteId = this.satelliteId
      const res = await satelliteModel.queryAllRule(this.query)
      const {
        data: {
          status = false,
          info = []
        }
      } = res
      if (status) {
        // this.$refs.plxTable.reloadData(info)
        this.total = info.length
        // info.forEach(v => {
        //   v._id = v.id || this.$fun.getUUID()
        // })
        info.forEach(v => {
          if (v.associateRules && v.associateRules.length > 0) {
            v.associateRules.forEach(item => {
              item.hasChild = true
            })
          }
        })
        // this.$refs.plxTable.reloadData(info)
        this.tableData = cloneDeep(info)
        this.tableData.forEach(v => {
          if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
            const data = cloneDeep(v.ruleDesc)
            v.ruleDesc = data.split(',')
          }
        })
      } else {
        this.isSuccess = false
      }
    },
    /**
     * tab切换 切查看配置参数
     */
    beforeLeave (active, old) {
      if (active === 'second') {
        this.getData()
      }
    },
    // 搜索判读规则
    async searchCondition () {
      this.useOption = false
      this.currentPage = 1
      this.showTip = false
      this.queryCondition.satelliteId = this.satelliteId
      const res = await satelliteModel.queryParamRuleByCondition(this.queryCondition)
      const {
        data: {
          info = [],
          status = false
        }
      } = res
      if (status) {
        // this.total = total
        info.forEach(v => {
          if (v.associateRules && v.associateRules.length > 0) {
            v.associateRules.forEach(item => {
              item.hasChild = true
            })
          }
        })
        this.total = info.length
        this.tableData = cloneDeep(info)
        this.tableData.forEach(v => {
          if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
            const data = cloneDeep(v.ruleDesc)
            v.ruleDesc = data.split(',')
          }
        })
        // this.$refs.plxTable.reloadData(info)
      } else {
        this.isSuccess = false
      }
    },
    handleCurrentChange (e) {
      this.currentPage = e
      // this.query.current = e
      // this.queryCondition.current = e
      // if (this.useOption) {
      //   this.getData()
      // } else {
      //   this.searchCondition()
      // }
    },
    // 重置搜索
    resetTable () {
      this.useOption = true
      this.showTip = false
      this.queryCondition.name = null
      this.queryCondition.code = null
      this.queryCondition.current = 1
      this.getData()
    },
    openParam () {
      this.$refs.paramSelect.onParamSelectVisible()
    },
    async getInfo () {
      // this.pageSize = 1000
      this.showTip = true
      this.currentPage = 1
      const params = this.$refs.paramSelect.getSelectedParams()
      params.forEach(v => {
        v.paramId = v.id
        delete v.id
      })

      if (!this.isAddChild) {
        params.forEach(v => {
          v.fakeId = new Date().getTime() + random(1111, 9999999)
          v.isAssociated = false
          v.paramProcDesc = v.procDesc
          v.ruleDesc = null
          delete v.procDesc
        })
        // 新增主规则
        this.total = params.length
        this.tableData = params
        // this.$refs.plxTable.reloadData(params)
      } else {
        // 新增被关联规则
        if (params.length > 1) {
          this.$message.warning('一次只能关联一条规则!')
          return
        }
        const {
          paraCode,
          paraName,
          paramId,
          procDesc,
          procId
        } = params[0]
        this.$set(this.rowRule, 'paraCode', paraCode)
        this.$set(this.rowRule, 'paraName', paraName)
        this.$set(this.rowRule, 'paramId', paramId)
        this.$set(this.rowRule, 'paramProcDesc', procDesc)
        this.$set(this.rowRule, 'procId', procId)
      }
      this.paramVisible = false
    },
    // 判读规则提取
    paramProcDesc (row) {
      const str = row.paramProcDesc
      if (!str || str.length < 1) {
        return []
      }
      return this.getArr(str, row)
    },
    getArr (str, row) {
      const oneArr = str.split('|')
      const arr = []
      if (oneArr.length > 0) {
        oneArr.forEach(v => {
          const obj = {
            value: v.split('-')[0],
            label: v.split('-')[1]
          }
          arr.push(obj)
        })
      }
      return arr
    },
    getParamProcDescLabel (row) {
      const str = row.paramProcDesc
      if (!str || row.procId !== 77) {
        return row.ruleDesc
      }
      const arr = this.getArr(str, row)
      if (row.procId === 77 && (row.ruleType === 2 || row.ruleType === 3)) {
        if (arr.length > 0 && isArray(row.ruleDesc)) {
          const label = arr.filter(v => v.value === row.ruleDesc[0])
          if (label && label.length > 0) {
            if (row.ruleDesc.length <= 1) {
              return label[0].label
            } else {
              return label[0].label + '+' + (row.ruleDesc.length - 1)
            }
          } else {
            return null
          }
        } else {
          return row.ruleDesc
        }
      }
      if (arr.length > 0) {
        const label = arr.filter(v => v.value === row.ruleDesc)
        if (label && label.length > 0) {
          return label[0].label
        } else {
          return null
        }
      } else {
        return row.ruleDesc
      }
    },
    // 新增机器人
    addRobot () {
      this.robotForm = {}
      this.visible = true
    },
    // 修改机器人
    updateRobot (row) {
      console.log(row.robotInfo)
      const data = cloneDeep(row.robotInfo)
      data.msgTypes = data.msgTypes.split(',').map(Number).filter(v => v)
      this.robotForm = data
      this.visible = true
    },
    // 删除机器人
    async removeDingRobot (row) {
      const { id: rRobotId } = row
      const res = await satelliteModel.removeDingRobot(rRobotId)
      const { data: { status } } = res
      if (status) {
        this.$message.success('删除成功')
        const { id = null } = this.formData
        this.$parent.getRobotDetail(id)
      }
    },
    // 新增关联
    addAssociated (row) {
      let arr = row.associateRules
      if (!arr) {
        arr = []
      }
      // 生成随机数字
      const fakeId = new Date().getTime() * Math.round(Math.random() * 10)
      arr.push({
        hasChild: true,
        status: true,
        fakeId
      })
      this.$refs.plxTable.setTreeExpand(row, true)
      this.$set(row, 'associateRules', arr)
    },
    addChildRule (row) {
      this.rowRule = row
      this.isAddChild = true
      this.paramVisible = true
    },
    openVisible () {
      this.paramVisible = true
      this.isAddChild = false
    },
    // 改变类型
    changeType (row) {
      let {
        ruleType,
        procId,
        ruleDesc
      } = row
      if (procId === 77 && (ruleType === 2 || ruleType === 3)) {
        row.ruleDesc = []
      } else {
        if (isArray(ruleDesc) && ruleDesc.length === 1) {
          row.ruleDesc = ruleDesc.join()
        } else {
          row.ruleDesc = null
        }
      }
    }
  },
}
</script>

<style lang="scss" scoped>
.add-robot {
  margin: 20px 0;
  display: block;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  box-shadow: 0 0 1px 1px #D9D9D9;
  border: 1px dashed #D9D9D9;
  border-radius: 5px;
}

.load-more {
  margin: 20px 0 10px;
  text-align: center;

  .add-person-apply {
    padding: 10px 100px;
    background-color: white;
    border-style: dashed;
    border-color: #dcdfe6;
    color: #333;
  }

  .add-person-apply:active, .add-person-apply:focus {
    background-color: white;
    border-color: #dcdfe6;
    color: #333;
  }
}

.demand-put {
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;

  .put-item {
    display: flex;
  }

  .el-input {
    margin-right: 10px;
  }

  .tip-text {
    color: #d9480f;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    margin-right: 20px;
  }
}

.visible-param {
  /deep/ .el-table__header-wrapper .el-checkbox {
    display: none;
  }
}

.table-dialog {
  /deep/ .el-dialog__body {
    padding: 10px 15px;
    height: 600px;
    //overflow-y: scroll;
    position: relative;
  }

  /deep/ .el-tabs__content {
    height: 540px;
    overflow-y: scroll;
  }
}
</style>
