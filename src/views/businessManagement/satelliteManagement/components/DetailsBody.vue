<template>
  <div class="details-body">
    <div class="details-body-left">
      <div class="tabs">
        <div class="tabs-title">
          <div style="font-weight: 600">
            {{ tabList.find((e) => e.key === activeTab).name }}
          </div>
          <div>数据更新时间：{{ form?.updateTime }}</div>
        </div>
        <div class="tabs-btns">
          <el-button
            type="text"
            icon="el-icon-arrow-left"
            @click="prePage"
            :disabled="curentTabPage === 0"
          ></el-button>
          <div class="tabs-btns-visible">
            <el-button
              v-for="(item, index) in tabList.slice(curentTabPage, curentTabPage + 4)"
              @click="changeTab(item.key)"
              size="small"
              :class="{ 'active-tab': activeTab === item.key }"
              :key="index"
              :disabled="option && item.key !== 0"
            >
              {{ item.name }}
            </el-button>
          </div>
          <el-button type="text" @click="nextPage" :disabled="curentTabPage === 3">
            <i class="el-icon-arrow-right el-icon--right"></i>
          </el-button>
        </div>
      </div>
      <div class="contents">
        <!-- 出厂参数 -->
        <tab-basic-config
          class="contents-item"
          :form="form"
          :option="option"
          :options="options"
          :stationOptions="stationOptions"
          :userList="userList"
          v-show="activeTab === 0"
        />
        <tab-factory-param class="contents-item" :form="form" v-show="activeTab === 1" />
        <tab-onorbit-param
          class="contents-item"
          :form="form"
          :visible="activeTab === 2"
          v-show="activeTab === 2"
        />
        <tab-track-control-param
          class="contents-item"
          :form="form"
          v-show="activeTab === 3"
        />
        <tab-tcp-config
          class="contents-item"
          :visible="activeTab === 4"
          :form="form"
          :providerOptions="providerOptions"
        />
        <tab-param-interpretation-rule
          class="contents-item"
          :visible="activeTab === 5"
          :form="form"
          :satelliteId="satelliteId"
        />
        <tab-robot-config
          class="contents-item"
          :robotData="robotData"
          :form="form"
          :visible="activeTab === 6"
        />
      </div>
    </div>
    <div class="details-body-right">
      <el-upload
        v-if="auth('edit', $route, form)"
        drag
        :limit="upload.limitNum"
        :auto-upload="false"
        accept=".png,.jpg,.jpeg"
        :action="UploadUrl()"
        :multiple="false"
        :show-file-list="false"
        :before-upload="beforeUploadFile"
        :on-change="onFileChange"
        :on-remove="onFileRemove"
        :on-exceed="onFileExceed"
        :on-error="onUploadError"
        :file-list="upload.fileList"
      >
        <img :src="getSatelliteUrl" />
        <div class="el-upload__text">
          图片拖到此处，或
          <em>点击上传</em>
        </div>
      </el-upload>
      <div class="no-edit-img" v-else>
        <img :src="getSatelliteUrl" />
      </div>
    </div>
  </div>
</template>

<script>
import TabFactoryParam from './tabs/TabFactoryParam'
import TabOnorbitParam from './tabs/TabOnorbitParam'
import TabTrackControlParam from './tabs/TabTrackControlParam'
import TabBasicConfig from './tabs/TabBasicConfig'
import TabTcpConfig from './tabs/TabTcpConfig'
import TabParamInterpretationRule from './tabs/TabParamInterpretationRule'
import TabRobotConfig from './tabs/TabRobotConfig'
import satelliteModel from 'api/sat-basic/SatelliteModel'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  components: {
    TabFactoryParam,
    TabOnorbitParam,
    TabTrackControlParam,
    TabBasicConfig,
    TabTcpConfig,
    TabParamInterpretationRule,
    TabRobotConfig,
  },
  props: {
    stationOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
    option: {
      type: Boolean,
      default: true, // true-新增，false-编辑
    },
    providerOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
    title: {
      type: String,
      default: () => {
        return '卫星信息'
      },
    },
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      },
    },
    options: {
      type: Array,
      default: () => {
        return []
      },
    },
    robotData: {
      type: Array,
      default: () => {
        return []
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      },
    },
    userList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  watch: {
    satelliteId(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.activeTab = 0
      }
    },
  },
  data() {
    return {
      upload: {
        loading: false,
        limitNum: 1, // 上传excel时，同时允许上传的最大数
        fileList: [], // excel文件列表
      },
      curentTabPage: 0,
      activeTab: 0,
      tabList: [
        {
          name: '基础配置',
          key: 0,
        },
        {
          name: '出厂参数',
          key: 1,
        },
        {
          name: '在轨参数',
          key: 2,
        },
        {
          name: '轨控参数',
          key: 3,
        },
        {
          name: 'TCP配置',
          key: 4,
        },
        {
          name: '参数判读规则',
          key: 5,
        },
        {
          name: '机器人配置',
          key: 6,
        },
      ],
      emptySatelliteUrl:
        this.form.avatar || require('images/background/empty_satellite.png'),
    }
  },
  computed: {
    getSatelliteUrl() {
      return this.form.avatar || require('images/background/empty_satellite.png')
    },
  },
  methods: {
    prePage() {
      this.curentTabPage && this.curentTabPage--
    },
    nextPage() {
      if (this.curentTabPage < 3) {
        this.curentTabPage++
      }
    },
    changeTab(key) {
      // 新增状态下，卫星还不存在，只能激活第一个（基础配置）
      if (this.option && key !== 0) {
        return
      }
      this.activeTab = key
    },
    UploadUrl: function () {
      return ''
    },
    /**
     * 文件超出个数限制时的钩子
     */
    onFileExceed(files, fileList) {
      this.$toastUtil.showWarningMessage(
        `只能选择 ${this.upload.limitNum} 个文件，当前共选择了 ${
          files.length + fileList.length
        } 个`
      )
    },
    /**
     * 文件状态改变时的钩子
     */
    async onFileChange(file, fileList) {
      this.upload.fileList.push(file.raw)
      await this.uploadFile(file.raw)
    },
    /**
     * 文件删除时触发
     */
    onFileRemove(file, fileList) {
      this.upload.fileList = []
    },
    /**
     * 上传文件之前的钩子, 参数为上传的文件,若返回 false 或者返回 Promise 且被 reject，则停止上传
     */
    beforeUploadFile(file) {
      let extension = file.name.substring(file.name.lastIndexOf('.') + 1)
      let fileSize = file.size / 1024 / 1024
      if (!['png', 'jpg', 'jpeg'].includes(extension)) {
        this.$toastUtil.showMessage('只能上传后缀是png、jpg、jpeg的文件', 'warning')
      }
      if (fileSize > 5) {
        this.$toastUtil.showWarningMessage('文件大小不得超过5M')
      }
    },
    /**
     * 文件上传失败时的钩子
     */
    onUploadError(err, file, fileList) {
      this.$toastUtil.showErrorMessage(`文件上传失败，原因：${err}`)
    },
    /**
     * 文件上传
     */
    async uploadFile(file) {
      this.upload.loading = true
      await this.$threadUtil.sleep(100)
      let form = new FormData()
      form.append('satelliteId', this.form.id)
      form.append('file', file)
      satelliteModel.updateSatellitePicture(form).then((res) => {
        if (res?.data?.status) {
          this.$message.success('上传图片成功')
          this.upload.fileList = []
          this.form.avatar = res.data.info
          this.$EventBus.$emit('getData', this.form)
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.details-body {
  display: flex;
  align-items: stretch;
  height: 600px;
  .details-body-left {
    width: calc(68% - 2px);
    min-width: 800px;
    margin: 0 10px 0 0;
    border: 1px solid #f0f0f0;
    box-shadow: 1px 1px 2px #ddd;

    .tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 78px;
      margin-top: 11px;
      .tabs-title {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 320px;
        height: 100%;
        padding-left: 20px;
        div:last-child {
          color: #5c5f62;
        }
      }
      .tabs-btns {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 500px;
        height: 100%;
        .el-button {
          font-size: 18px;
        }
        .is-disabled {
          cursor: not-allowed !important;
        }

        .tabs-btns-visible {
          display: flex;
          justify-content: center;
          width: 360px;
          .el-button {
            color: #999999;
            margin: 0 0 0 -1px;
            border-radius: 0;
            font-size: 12px;
            // 选择ul中的第一个li
            &:nth-child(1) {
              border-top-left-radius: 4px;
              border-bottom-left-radius: 4px;
            }
            &:last-child {
              border-top-right-radius: 4px;
              border-bottom-right-radius: 4px;
            }
          }
          .active-tab {
            font-weight: 600;
            position: relative;
            color: #1890ff;
            border-color: #1890ff;
            z-index: 1;
          }
        }
      }
    }
    .contents {
      height: 480px;
      overflow-y: auto;
      .contents-item {
        height: 100%;
      }
    }
  }
  .details-body-right {
    width: 32%;
    margin: 0 0 0 10px;
    margin-left: 0;
    border: 1px solid #f0f0f0;
    box-shadow: -1px 1px 2px #ddd;
    overflow-y: auto;
    ::v-deep .el-upload {
      width: 100% !important;
      height: 400px;
    }
    ::v-deep .el-upload-dragger {
      position: relative;
      left: 5%;
      top: 2%;
      width: 90% !important;
      height: 400px;
      border: none;
      img {
        position: relative;
        top: 2%;
        height: calc(98% - 20px);
      }
      .el-upload__text {
        position: absolute;
        bottom: 0px;
        left: 50%;
        transform: translateX(-50%);
      }
    }
    .no-edit-img {
      position: relative;
      width: 100% !important;
      height: 400px;
      img {
        position: relative;
        width: 80%;
        margin-left: 10%;
      }
    }
  }
}
</style>
