<template>
  <div class="station__main-container">
    <el-collapse accordion value="searchForm" class="station__search-form-collapse"
                 @change="onSearchCollapseChange">
      <!-- 折叠搜索栏 -->
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true" class="station__search-form">
          <!-- 站点运营商 -->
          <el-form-item label="站点运营商">
            <el-select v-model="search.providers" multiple
                       placeholder="请输入站点运营商" style="width: 170px;">
              <el-option v-for="item in option.providers" :key="item" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="站点名称">
            <el-input v-model="search.name" placeholder="请输入站点名称" style="width: 135px;"/>
          </el-form-item>
          <!-- 频段 -->
          <el-form-item label="站点频段">
            <el-select v-model="search.frequencyChannels" multiple
                       placeholder="请选择站点频段" style="width: 170px;">
              <el-option v-for="item in option.frequencyChannels" :key="item" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
          <!-- 功能 -->
          <el-form-item label="站点功能">
            <el-select v-model="search.functions" multiple
                       placeholder="请选择站点功能" style="width: 185px;">
              <el-option v-for="item in option.functions" :key="item" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
          <!-- 站点负责人 -->
          <el-form-item label="站点负责人">
            <el-input v-model="search.manager" placeholder="请输入站点负责人" style="width: 155px;"/>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- 站点数据表 -->
    <pl-table ref="plTable" :data="table.data" :height="table.height"
              v-loading.body="table.isLoading" element-loading-text="拼命加载中"
              element-loading-spinner="el-icon-loading" element-loading-background="rgba(255, 255, 255, 0.8)"
              border fit highlight-current-row stripe class="station__table" :row-class-name="paintRow">
      <pl-table-column align="center" label="序号" type="index" width="60"/>
      <pl-table-column align="center" label="名称" prop="name" min-width="90"/>
      <pl-table-column align="center" label="运营商" prop="provider" min-width="70"/>
      <pl-table-column align="center" label="标签颜色" min-width="80">
        <template slot-scope="scope">
          <el-color-picker :value="scope.row.labelColorHex" disabled/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="标注颜色" min-width="80">
        <template slot-scope="scope">
          <el-color-picker :value.sync="scope.row.pointColor" disabled/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="经度" prop="longitude" min-width="70"/>
      <pl-table-column align="center" label="纬度" prop="latitude" min-width="70"/>
      <pl-table-column align="center" label="高程(m)" prop="altitude" min-width="70"/>
      <pl-table-column align="center" label="最低仰角(°)" min-width="100">
        <template slot-scope="scope">
          <span v-if="scope.row.minElevation">{{ scope.row.minElevation }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="最高仰角(°)" prop="maxElevation" min-width="100">
        <template slot-scope="scope">
          <span v-if="scope.row.maxElevation" v-text="scope.row.maxElevation"/>
          <span v-else style="color: gray">无</span>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="频段" prop="frequencyChannel" min-width="100">
        <template slot-scope="scope">
          <el-tag v-for="item in scope.row.frequencyChannel.split('|')" :key="item" v-text="item"
                  effect="dark" type="danger" :size="'medium'" style="margin-right: 1px;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="功能" min-width="130">
        <template slot-scope="scope">
          <el-tag v-for="item in scope.row.function.split('|')" :key="item" v-text="item"
                  effect="dark" type="success" :size="'medium'" style="margin-right: 1px;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="天线口径(m)" prop="antennaAperture" min-width="100"/>
      <pl-table-column align="center" label="G/T" prop="gPerT" min-width="80"/>
      <pl-table-column align="center" label="EIRP" prop="eirp" min-width="60"/>
      <pl-table-column align="center" label="接收灵敏度" prop="receiverSensitivity" min-width="100"/>
      <pl-table-column align="center" label="天线增益" prop="antennaGain" width="80"/>
      <pl-table-column align="center" label="负责人" min-width="80">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.manager" :content="'手机号:'+scope.row.managerMobile" placement="bottom">
            <el-tag v-text="scope.row.manager"/>
          </el-tooltip>
          <span v-else style="color: gray" v-text="'暂未设定'"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="管理" min-width="100">
        <template slot-scope="scope">
          <el-button type="primary" @click="showManageDialog(scope.row.id)">管理</el-button>
        </template>
      </pl-table-column>
    </pl-table>

    <el-dialog class="station__cesium-dialog" :visible.sync="cesiumDialog.visible"
               :width="'75%'" :top="'10vh'">
      <CesiumViewer :stations="getStationPoints"/>
    </el-dialog>

    <!-- 添加/修改dialog -->
    <el-dialog class="station__manage-dialog" :title="manageDialog.statusDesc[manageDialog.status]"
               :visible.sync="manageDialog.visible" :close-on-click-modal="false">
      <el-form label-position="right" label-width="150px">
        <el-form-item label="站点名称" required>
          <el-input type="text" v-model="manageDialog.station.name" placeholder="请输入站点名称"/>
        </el-form-item>
        <el-form-item label="站点运营商" required>
          <el-input type="text" v-model="manageDialog.station.provider" placeholder="请输入站点运营商"/>
        </el-form-item>
        <el-form-item label="Cesium标签颜色" required>
          <div style="display: flex">
            <el-select v-model="manageDialog.station.labelColorHex" placeholder="请选择Cesium标签颜色" style="width: 170px;">
              <el-option v-for="item in getColorSelectOptions"
                         :key="item.label" :label="item.label" :value="item.value"/>
            </el-select>
            <el-color-picker v-model="manageDialog.station.labelColorHex" disabled style="height: 38px"/>
          </div>
        </el-form-item>
        <el-form-item label="Cesium标签偏移量X" required>
          <el-input type="text" v-model="manageDialog.station.labelOffsetX" placeholder="请输入Cesium标签偏移量X"/>
        </el-form-item>
        <el-form-item label="Cesium标签偏移量Y" required>
          <el-input type="text" v-model="manageDialog.station.labelOffsetY" placeholder="请输入Cesium标签偏移量Y"/>
        </el-form-item>
        <el-form-item label="Cesium站点颜色" required>
          <el-color-picker v-model="manageDialog.station.pointColor" style="height: 38px"/>
        </el-form-item>
        <el-form-item label="站点经度" required>
          <el-input type="text" v-model="manageDialog.station.longitude" placeholder="请输入站点经度"/>
        </el-form-item>
        <el-form-item label="站点纬度" required>
          <el-input type="text" v-model="manageDialog.station.latitude" placeholder="请输入站点纬度"/>
        </el-form-item>
        <el-form-item label="站点高度(m)" required>
          <el-input type="text" v-model="manageDialog.station.altitude" placeholder="请输入站点高度(°)"/>
        </el-form-item>
        <el-form-item label="最低仰角(°)" required>
          <el-input type="text" v-model="manageDialog.station.minElevation" placeholder="请输入最低仰角(°)"/>
        </el-form-item>
        <el-form-item label="最高仰角(°)" required>
          <el-input type="text" v-model="manageDialog.station.maxElevation" placeholder="请输入最高仰角(°)"/>
        </el-form-item>
        <el-form-item label="站点频段" required>
          <el-input type="text" v-model="manageDialog.station.frequencyChannel" placeholder="站点频段，不同频段以|隔离，例如：'X|S'"/>
        </el-form-item>
        <el-form-item label="站点功能" required>
          <el-input type="text" v-model="manageDialog.station.function" placeholder="站点功能，不同功能以|隔离，例如：'测控|数传'"/>
        </el-form-item>
        <el-form-item label="天线口径(m)" required>
          <el-input type="text" v-model="manageDialog.station.antennaAperture" placeholder="请输入天线口径(m)"/>
        </el-form-item>
        <el-form-item label="G/T(dB/k)" required>
          <el-input type="text" v-model="manageDialog.station.gPerT" placeholder="请输入G/T(dB/k)"/>
        </el-form-item>
        <el-form-item label="EIRP(dbw)" required>
          <el-input type="text" v-model="manageDialog.station.eirp" placeholder="请输入EIRP(dbw)"/>
        </el-form-item>
        <el-form-item label="接收灵敏度(dbm)" required>
          <el-input type="text" v-model="manageDialog.station.receiverSensitivity" placeholder="请输入接收灵敏度(dbm)"/>
        </el-form-item>
        <el-form-item label="天线增益(dbi)" required>
          <el-input type="text" v-model="manageDialog.station.antennaGain" placeholder="请输入天线增益(dbi)"/>
        </el-form-item>
        <el-form-item label="负责人" required>
          <el-input type="text" v-model="manageDialog.station.manager" placeholder="请输入负责人"/>
        </el-form-item>
        <el-form-item label="负责人联系方式" required>
          <el-input type="text" v-model="manageDialog.station.managerMobile" placeholder="请输入负责人联系方式"/>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <div style="float: left" v-if="manageDialog.status==='update'">
          <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                         title="是否确定删除该站点？" @onConfirm="removeStation">
            <el-button type="danger" slot="reference" size="medium">删除站点</el-button>
          </el-popconfirm>
          <el-button type="warning" slot="reference" size="medium" style="margin-left: 10px"
                     @click="toggleStationStatus">{{ manageDialog.station.status ? '禁用站点' : '启用站点' }}
          </el-button>
        </div>

        <el-button @click="manageDialog.visible=false">取 消</el-button>
        <el-button type="success" @click="saveOrUpdateStation">提 交</el-button>
      </div>
    </el-dialog>

    <!-- 右下角操作区 -->
    <div class="station__global-icon animate__animated animate__wobble">
      <el-button type="primary" icon="el-icon-global" circle @click="showCesiumDialog"/>
    </div>
    <div class="station__save-icon animate__animated animate__wobble">
      <el-button type="primary" icon="el-icon-save" circle @click="showSaveDialog"/>
    </div>
  </div>
</template>

<script>
import StationModel from 'api/StationModel'
import CesiumViewer from 'components/CesiumViewer'

export default {
  components: {
    CesiumViewer
  },
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      table: {
        dataBackup: [], /* 保留一份data原始数据，因为data在搜索后会被改变 */
        data: [],
        height: 800,
        isLoading: false
      },
      search: {
        providers: [],
        name: '',
        frequencyChannels: [],
        functions: [],
        manager: ''
      },
      option: {
        providers: [],
        frequencyChannels: [],
        functions: []
      },
      cesiumDialog: {
        visible: false
      },
      manageDialog: {
        status: 'save',
        statusDesc: {
          save: '新建站点',
          update: '更新站点'
        },
        visible: false,
        station: {} // 站点信息,字段信息详见（initManageDialog函数）
      }
    }
  },
  async created () {
    await this.listStation()
    this.getOptionFromTableData()
  },
  mounted () {
    this.calcTableHeight()
  },
  methods: {
    async listStation () {
      this.table.isLoading = true
      let promise = await StationModel.listStation(this.search)
      this.table.data = promise.data.info
      this.table.data.forEach(item => {
        this.$set(item, 'labelColorHex', this.$colorUtil.getColorHexByColorName(item.labelColor))
      })
      this.table.dataBackup = this.$fun.deepClone(this.table.data)
      this.table.isLoading = false
    },
    showCesiumDialog () {
      this.cesiumDialog.visible = true
    },
    getOptionFromTableData () {
      if (!this.table.data) {
        setTimeout(() => {
          this.getOptionFromTableData()
        }, 100)
        return
      }
      let providers = new Set()
      let frequencyChannels = new Set()
      let functions = new Set()
      this.table.data.forEach(item => {
        providers.add(item.provider)
        item.frequencyChannel.split('|').forEach(channel => {
          frequencyChannels.add(channel)
        })
        item.function.split('|').forEach(fun => {
          functions.add(fun)
        })
      })
      this.option.providers = providers
      this.option.frequencyChannels = frequencyChannels
      this.option.functions = functions
    },
    showManageDialog (id) {
      this.manageDialog.status = 'update'
      this.manageDialog.station = this.table.data.filter(item => item.id === id)[0]
      let { x, y } = JSON.parse(this.manageDialog.station.labelOffset)
      /* 这里不能给labelOffsetX直接赋值，否则会无法修改，vue不允许在已经创建的实例上添加新的根级响应式属性，但可以通过set添加 */
      this.$set(this.manageDialog.station, 'labelOffsetX', x)
      this.$set(this.manageDialog.station, 'labelOffsetY', y)
      this.manageDialog.visible = true
    },
    showSaveDialog () {
      this.manageDialog.status = 'save'
      this.manageDialog.station = {}
      this.manageDialog.visible = true
    },
    async saveOrUpdateStation () {
      let station = this.manageDialog.station
      /* 拼接labelOffset */
      let labelOffset = {
        x: parseFloat(station.labelOffsetX),
        y: parseFloat(station.labelOffsetY)
      }
      station.labelOffset = JSON.stringify(labelOffset)
      /* 获取labelColor */
      station.labelColor = this.$colorUtil.getColorNameByColorHex(station.labelColorHex)
      /* 对频段和功能进行排序 */
      this.manageDialog.station.frequencyChannel = this.$fun.sortString(this.manageDialog.station.frequencyChannel.split('|')).join('|')
      this.manageDialog.station.function = this.$fun.sortString(this.manageDialog.station.function.split('|')).join('|')
      /* 校验必填项 */
      if (!this.checkParams(station)) {
        return
      }
      let promise = await StationModel.saveOrUpdateStation(station)
      this.$toast.showMessage(`站点操作${promise ? '成功' : `失败,原因:${promise.data.msg}`}`, promise.data.status ? 'success' : 'error')
      this.manageDialog.visible = false
      await this.listStation()
    },
    async toggleStationStatus () {
      let promise = await StationModel.toggleStationStatus(this.manageDialog.station.id)
      this.$toast.showMessage(`站点状态修改${promise ? '成功' : `失败,原因:${promise.data.msg}`}`, promise.data.status ? 'success' : 'error')
      this.manageDialog.visible = false
      await this.listStation()
    },
    async removeStation () {
      let promise = await StationModel.removeStation(this.manageDialog.station.id)
      this.$toast.showMessage(`站点删除${promise ? '成功' : `失败,原因:${promise.data.msg}`}`, promise.data.status ? 'success' : 'error')
      this.manageDialog.visible = false
      await this.listStation()
    },
    onSearchCollapseChange () {
      setTimeout(() => {
        this.calcTableHeight()
      }, 500)
    },
    /**
     * 设置table高度
     */
    calcTableHeight () {
      this.$nextTick(() => {
        this.table.height = (document.body.clientHeight - 185)
        /* table高度发生变化后 重新布局及重载数据 避免表格布局、数据显示错乱问题 */
        this.$refs.plTable.doLayout()
        this.$refs.plTable.reloadData([])
        this.$refs.plTable.reloadData(this.table.data)
      })
    },
    checkParams (station) {
      let checkProps = ['name', 'provider', 'labelColor', 'labelOffset',
        'pointColor', 'longitude', 'latitude', 'altitude', 'minElevation',
        'maxElevation', 'frequencyChannel', 'function', 'antennaAperture',
        'gPerT', 'eirp', 'receiverSensitivity', 'antennaGain', 'manager', 'managerMobile']
      for (let i = 0, len = checkProps.length; i < len; i++) {
        let key = checkProps[i]
        if (station[key] === null || station[key] === '') {
          this.$toast.showMessage(`${key}不能为空!`, 'error')
          return false
        }
      }
      return true
    },
    /**
     * 根据条件给table中某row上色
     */
    paintRow ({ row, rowIndex }) {
      let rowData = this.table.data[rowIndex]
      if (!rowData.status) {
        return 'station-disabled'
      }
    }
  },
  computed: {
    getStationPoints () {
      let stationPointInfos = []
      this.table.data.forEach(item => {
        stationPointInfos.push({
          position: {
            lng: item.longitude,
            lat: item.latitude
          },
          name: item.name,
          pointColor: item.pointColor,
          labelColor: item.labelColor,
          labelOffset: item.labelOffset
        })
      })
      return stationPointInfos
    },
    getColorSelectOptions () {
      return this.$colorUtil.getSelectOptions()
    }
  },
  watch: {
    search: {
      handler (newSearch, oldSearch) {
        let result = this.table.dataBackup
        /* 根据站点运营商筛选 */
        if (newSearch.providers && newSearch.providers.length) {
          result = result.filter(item => {
            return newSearch.providers.includes(item.provider)
          })
        }
        /* 根据站点名称筛选 */
        if (newSearch.name) {
          result = result.filter(item => {
            return item.name.includes(newSearch.name)
          })
        }
        /* 根据站点频段筛选 */
        if (newSearch.frequencyChannels && newSearch.frequencyChannels.length) {
          result = result.filter(item => {
            return newSearch.frequencyChannels.every(value => {
              return item.frequencyChannel.split('|').includes(value)
            })
          })
        }
        /* 根据站点功能筛选 */
        if (newSearch.functions && newSearch.functions.length) {
          result = result.filter(item => {
            return newSearch.functions.every(value => {
              return item.function.split('|').includes(value)
            })
          })
        }
        /* 根据站点负责人筛选 */
        if (newSearch.manager) {
          result = result.filter(item => {
            return item.manager.includes(newSearch.manager)
          })
        }
        this.table.data = result
      },
      deep: true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$iconContainerSize: 6px;
$iconSize: 26px;

.station {
  /* 右下角操作按钮区 */
  &__global-icon {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 55px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 批量添加按钮 */
      .el-icon-global {
        background: url("../../../icons/png/global.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
  }

  /* 右下角操作按钮区 */
  &__save-icon {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 10px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 批量添加按钮 */
      .el-icon-save {
        background: url("../../../icons/png/add.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
  }

  /* 搜索表单 */
  &__search-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* collapse上的搜索bar */
  &__search-form-collapse {
    .el-collapse-item__content {
      padding-bottom: 0 !important;
    }

    .el-date-editor--datetimerange {
      width: 355px !important;
    }

    .el-form-item {
      margin-right: 20px !important;
    }
  }

  /* Cesium Dialog */
  &__cesium-dialog {
    .el-dialog__header {
      background-color: black;
    }

    .el-dialog__body {
      padding: 5px 0 0 0 !important;
      background-color: black;
      height: 80vh;
    }
  }

  /* 管理dialog */
  &__manage-dialog {
    .el-dialog__body {
      height: 50vh;
      overflow-y: scroll
    }

    .el-dialog__footer {
      padding-top: 20px;
    }

    .el-form-item__label {
      white-space: nowrap;
    }

    form {
      width: 480px;
      margin-left: 50px;
    }
  }

  /* 新建/编辑/批量新建站点dialog */
  &__edit-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }
  }

  &__main-container {
    /* table中的颜色选择器 */
    .el-color-picker {
      /* 颜色选择器不显示mask和箭头Icon */
      &__mask, &__icon {
        display: none !important;
      }
    }

    /* 被禁用的站点标灰 */
    .station-disabled {
      td {
        background-color: #d073756e !important;
        border: 0;
      }
    }
  }
}
</style>
