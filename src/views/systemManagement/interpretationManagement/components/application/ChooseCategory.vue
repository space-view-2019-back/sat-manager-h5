<template>
  <div class="category-container">
    <MessageLabel class="message-label" v-loading="isLoading">
      <span style="margin-right: 10px">当前卫星和分类:</span>
      <span>{{ getCategoryStr }}</span>
    </MessageLabel>
    <!-- 内容详情 -->
    <div class="content-detail">
      <!-- 指令公共前/后判 -->
      <div class="content-detail-instruction-public" v-if="isShowInsPublic">
        <div class="content-detail-title">详细分类</div>
        <el-radio-group v-model="instructionContent" @change="changeInsContent">
          <el-radio
            v-for="item in instructionContentOptions"
            :key="item.id"
            :label="item.id"
          >
            {{ item.name }}
          </el-radio>
        </el-radio-group>
      </div>
      <!-- 指令私有前/后判 -->
      <div v-if="isShowInsPrivate">
        <div class="content-detail-title">选择指令</div>
        <instruction-picker
          v-if="satellite"
          :flowMainData="flowMainData"
          v-bind="$attrs"
          :satelliteId="Number(satellite.id)"
        />
      </div>
      <!-- 参数判读报警 -->
      <div v-if="isParamAlarm">
        <el-form class="fault-form" :model="ruleDescForm">
          <el-form-item
            label="规则描述"
            prop="ruleDesc"
            :rules="{
              required: true,
              message: '规则描述不能为空',
              trigger: 'blur',
            }"
          >
            <el-input
              v-model="ruleDescForm.ruleDesc"
              @change="changeRuleDesc"
              clearable
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <!-- 故障诊断处置 -->
      <div class="content-detail-fault-diagnosis" v-if="isShowFaultDiagnosis">
        <div class="content-detail-title">故障信息</div>
        <el-form
          :model="errorInfo"
          :rules="rules"
          ref="faultRef"
          label-width="140px"
          class="fault-form"
        >
          <el-form-item label="故障代号" prop="code">
            <el-input v-model="errorInfo.code" clearable></el-input>
          </el-form-item>
          <el-form-item label="故障名称" prop="name">
            <el-input v-model="errorInfo.name" clearable></el-input>
          </el-form-item>
          <el-form-item label="责任分系统" prop="mainSystem">
            <el-select v-model="errorInfo.mainSystem" placeholder="请选择责任分系统">
              <el-option
                v-for="item in mainSystemOptions"
                :key="item.key"
                :label="item.label"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="相关分系统" prop="relatedSystem">
            <el-select v-model="errorInfo.relatedSystem" placeholder="请选择相关分系统">
              <el-option
                v-for="item in relatedSystemOptions"
                :key="item.key"
                :label="item.label"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="故障等级" prop="presetLevel">
            <el-select v-model="errorInfo.presetLevel" placeholder="请选择故障等级">
              <el-option
                v-for="item in presetLevelOptions"
                :key="item.key"
                :label="item.label"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="优先级别" prop="priority">
            <el-input
              v-model.number="errorInfo.priority"
              placeholder="故障等级相同时，根据优先级别值再次分优先级"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item label="运管系统故障等级" prop="level">
            <el-select v-model="errorInfo.level" placeholder="请选择运管系统故障等级">
              <el-option
                v-for="item in levelOptions"
                :key="item.key"
                :label="item.label"
                :value="item.key"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import InstructionPicker from './InstructionPicker.vue'
import ParamSelect from './ParamSelect.vue'
import MessageLabel from 'components/MessageLabel'
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import UserModel from 'api/sat-basic/UserModel'

export default {
  components: { InstructionPicker, MessageLabel, ParamSelect },
  props: {
    flowMainData: Object,
  },
  data() {
    return {
      isLoading: false,
      /* 故障消息相关 */
      errorInfo: {
        /* 故障编号 */
        code: '',
        /* 故障名称 */
        name: '',
        /* 责任分系统（数据间逗号隔开）String */
        mainSystem: '',
        /* 相关分系统（数据间逗号隔开）String */
        relatedSystem: '',
        /* 优先级别 */
        priority: '',
        /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
        presetLevel: '',
        /* 运管系统故障等级 */
        level: '',
      },
      /* 规则描述 */
      ruleDescForm: {
        ruleDesc: '',
      },
      /* 星座和卫星映射 */
      constellationNameSatellitesMap: {},
      rules: {
        code: [{ required: true, message: '请输入故障代号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入故障名称', trigger: 'blur' }],
        mainSystem: [{ required: true, message: '请选择责任分系统', trigger: 'change' }],
        relatedSystem: [
          { required: true, message: '请选择相关分系统', trigger: 'change' },
        ],
        priority: [
          {
            required: true,
            type: 'number',
            message: '请输入优先级别(数字)',
            trigger: 'blur',
          },
        ],
        presetLevel: [{ required: true, message: '请选择故障等级', trigger: 'change' }],
        level: [{ required: true, message: '请选择运管系统故障等级', trigger: 'change' }],
      },
      /* 责任分系统可选 */
      mainSystemOptions: [
        {
          key: 'MainSystem1',
          label: 'MainSystem1',
        },
        {
          key: 'MainSystem2',
          label: 'MainSystem2',
        },
        {
          key: 'MainSystem3',
          label: 'MainSystem3',
        },
        {
          key: 'MainSystem4',
          label: 'MainSystem4',
        },
      ],
      /* 相关分系统可选 */
      relatedSystemOptions: [
        {
          key: 'RelatedSystem1',
          label: 'RelatedSystem1',
        },
        {
          key: 'RelatedSystem2',
          label: 'RelatedSystem2',
        },
        {
          key: 'RelatedSystem3',
          label: 'RelatedSystem3',
        },
        {
          key: 'RelatedSystem4',
          label: 'RelatedSystem4',
        },
      ],
      /* 故障等级可选 */
      presetLevelOptions: [
        {
          key: 1,
          label: '灾难性故障',
        },
        {
          key: 2,
          label: '关键性故障',
        },
        {
          key: 3,
          label: '非主要故障',
        },
        {
          key: 4,
          label: '轻度故障',
        },
      ],
      /* 运管系统故障等级可选 */
      levelOptions: [
        {
          key: 1,
          label: '一级',
        },
        {
          key: 2,
          label: '二级',
        },
        {
          key: 3,
          label: '三级',
        },
        {
          key: 4,
          label: '四级',
        },
      ],
      /* 指令公共前后判默认分类 */
      instructionContent: 20,
      instructionContentOptions: [
        {
          id: 20,
          name: '间接指令',
        },
        {
          id: 30,
          name: '程控数据块',
        },
        {
          id: 40,
          name: '程控指令块',
        },
      ],
      categoryMap: {
        11: '直接指令公共前/后判',
        21: '间接指令公共前/后判',
        31: '程控数据块公共前/后判',
        41: '程控指令块公共前/后判',
        51: '指令私有前/后判',
        61: '故障指令私有前/后判',
        71: '故障指令组私有前/后判',
        101: '遥测参数判读规则',
        111: '自定义参数判读规则',
        201: '故障判读规则',
      },
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
    getCategoryStr() {
      let firstKey = Object.keys(this.flowMainData)[0]
      /* 获取卫星id对应的卫星名 */
      let satelliteId = this.flowMainData[firstKey].satelliteId
      let satelliteName = ''
      Object.values(this.constellationNameSatellitesMap).find((e) => {
        let flag = e.find((item) => {
          if (item.id === satelliteId) {
            satelliteName = item.cnName
            return true
          }
        })
        return flag
      })
      this.instructionContent = Number(firstKey) - 1
      if (satelliteName) {
        this.isLoading = false
        return `【${satelliteName}】 ${this.categoryMap[firstKey]}`
      }
    },
    /* 满足指令公共类型且id不存在(modify模式） */
    isShowInsPublic() {
      let firstKey = Object.keys(this.flowMainData)[0]
      let insPublicList = ['11', '12', '21', '22', '31', '32', '41', '42']
      return insPublicList.includes(firstKey) && !this.flowMainData[firstKey]['id']
    },
    /* 类型为指令私有前后判、遥测参数判读规则、自定义参数判读规则时，显示指令可选列表 */
    isShowInsPrivate() {
      let preType = Object.keys(this.flowMainData)[0]
      return preType === '51'
    },
    /* 是否显示参数报警 */
    isParamAlarm() {
      let preType = Object.keys(this.flowMainData)[0]
      return ['101', '111'].includes(preType)
    },
    /* 是否显示故障判读规则 */
    isShowFaultDiagnosis() {
      let firstKey = Object.keys(this.flowMainData)[0]
      return firstKey === '201'
    },
  },
  created() {
    this.isLoading = true
    this.queryAuthedSatelliteGroup()
    /* 回显表单数据，使用浅拷贝，可以修改元数据 */
    let preJudgeObj = Object.values(this.flowMainData)[0]
    this.errorInfo = preJudgeObj.errorInfo
    /* 回显规则描述 */
    this.ruleDescForm.ruleDesc = preJudgeObj.ruleDesc
  },
  methods: {
    /**
     * 指令公共前后判的详细分类变化
     */
    changeInsContent(type) {
      let copyFlowMainData = cloneDeep(this.flowMainData)
      Object.values(copyFlowMainData).forEach((e, index) => {
        copyFlowMainData[type + index + 1] = e
        delete copyFlowMainData[e.type]
        copyFlowMainData[type + index + 1]['type'] = type + (index + 1)
      })
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    },
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      this.constellationNameSatellitesMap = res.data.info
    },
    /**
     * 修改规则描述
     */
    changeRuleDesc(value) {
      let preJudgeObj = Object.values(this.flowMainData)[0]
      preJudgeObj.ruleDesc = value
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.category-container {
  .interpretation-type,
  .detail-type {
    margin-bottom: 22px;
    &-title {
      font-size: 18px;
      margin-bottom: 8px;
      font-family: '微软雅黑';
    }
    .el-radio-group {
      display: flex;
      flex-direction: column;
      .el-radio {
        margin: 6px;
      }
    }
  }
  .content-detail {
    &-title {
      font-size: 18px;
      margin-bottom: 10px;
    }
    &-instruction-public {
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
    &-fault-diagnosis {
      .el-select {
        width: 100%;
      }
    }
  }
  .message-label {
    margin: 20px 0;
    height: 30px;
    color: #444;
  }
}
</style>
