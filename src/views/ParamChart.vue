<template>
  <div class="param-query__main-container">
    <el-collapse accordion value="searchForm" class="param-query__search-form-collapse"
                 @change="onSearchCollapseChange">
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true" class="param-query__search-form">
          <!-- 查询参数选择 -->
          <el-form-item label="查询参数">
            <el-popover trigger="click" v-model="isShowParamTransferPopover">
              <wl-tree-transfer :title="['所有参数', '已选参数']" :defaultProps="{label:'label'}"
                                :from_data='paramTransferFromData' :to_data='paramTransferToData'
                                @addBtn='paramTransferAdd' @removeBtn='paramTransferRemove'
                                :style="[{'max-width':'800px'},{'max-height':'600px'}]"
                                width="100vw" height='100vh' filter transferOpenNode>
              </wl-tree-transfer>
              <div :style="[{display: 'flex'},{'justify-content': 'center'}]">
                <el-button @click="isShowParamTransferPopover=false">确定</el-button>
              </div>
              <el-button style="margin-right: 10px" slot="reference" @click="isShowParamTransferPopover=false">
                选择参数
              </el-button>
            </el-popover>
          </el-form-item>
          <!-- 入库时间/星上时间标志 -->
          <el-form-item :style="[{width: '110px'},{'margin-right': '0px'},{'margin-top': '1px'}]">
            <el-select v-model="searchTimeType" placeholder="时间类型">
              <el-option :key="1" label="星上时间" :value="1"/>
              <el-option :key="2" label="实际时间" :value="2"/>
            </el-select>
          </el-form-item>
          <!-- 时间选择器 -->
          <el-form-item label="">
            <el-date-picker v-model="searchTimeRange" type="datetimerange" :picker-options="timePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- 实时/延时标志 -->
          <el-form-item>
            <el-switch v-model="isDelay" active-color="darkseagreen" inactive-color="cornflowerblue"
                       active-text="延时" inactive-text="实时">
            </el-switch>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button type="primary" @click="QueryByCondition">查询</el-button>
          </el-form-item>
          <!-- 曲线Loading -->
          <el-form-item style="width: 60px;" v-loading="isQuerying"
                        element-loading-text="查询中.." element-loading-spinner="el-icon-loading">
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- 曲线绘制区 -->
    <div id="paramChart"></div>

    <!-- 位置滑块 -->
    <div class="param-query__position-slider-div" :style="{top:positionSlider.top+'px'}" v-if="isDisplaySlider">
      <el-slider v-model="positionSlider.value" vertical :height="positionSlider.height+'px'" :show-tooltip="false"
                 :max="positionSlider.max" :min="positionSlider.min" :step="0.01" @change="onPositionSliderChange"
                 class="param-query__position-slider">
      </el-slider>
    </div>

    <!-- 范围滑块 -->
    <div class="param-query__range-slider-div" :style="[{top:rangeSlider.top+'px'}]" v-if="isDisplaySlider">
      <el-slider v-model="rangeSlider.value" range vertical :height="rangeSlider.height+'px'" :show-tooltip="false"
                 :max="rangeSlider.max" :min="rangeSlider.min" :step="0.01" @change="onRangeSliderChange">
      </el-slider>
    </div>
  </div>
</template>

<script>
  import 'zrender/lib/svg/svg'

  export default {
    data () {
      return {
        tableMaxHeight: '800px',
        /* 入库时间/星时搜索共用参数 */
        timePickerOptions: {
          shortcuts: [
            this.$fun.generateShortcut('近3时', 'hour', 3),
            this.$fun.generateShortcut('近6时', 'hour', 6),
            this.$fun.generateShortcut('近12时', 'hour', 12),
            this.$fun.generateShortcut('近1天', 'day', 1),
            this.$fun.generateShortcut('近2天', 'day', 2),
            this.$fun.generateShortcut('近3天', 'day', 3),
            this.$fun.generateShortcut('近1周', 'day', 7),
            this.$fun.generateShortcut('近1月', 'month', 1)
          ]
        },
        /* 星上时间(1)/入库时间(2)标志 */
        searchTimeType: 1,
        /* 入库时间搜索所用参数 */
        searchTimeRange: null,
        /* 实时(f)/延时标志(t)搜索所用参数 */
        isDelay: false,
        /* 参数穿梭框所用参数 */
        isShowParamTransferPopover: false,
        paramTransferFromData: [], // 包含所有level数据
        paramTransferToData: [],
        /* ECharts所用参数 */
        echartOption: {},
        echartObj: null,
        yOffset: 1.5,
        selectedParams: [],
        selectedParamsRange: [],
        pageSize: 500, // 后端接口配置的最大限制为500
        totalSize: 0,
        currentPage: 1,
        xDataZoomStartValue: 0,
        xDataZoomEndValue: 500,
        isQuerying: false, // 是否正在查询标志
        /* Position & Range Slider */
        isDisplaySlider: false,
        positionSlider: {
          height: 0,
          top: 0,
          value: 0,
          beforeValue: 0,
          max: 0,
          min: 0,
          series: {
            // seriesName,seriesIndex
          }
        },
        rangeSlider: {
          height: 0,
          top: 0,
          value: [0, 0],
          beforeValue: [0, 0],
          max: 0,
          min: 0,
          series: {}
        },
        /* 通过positionSlider和rangeSlider操作的series状态记录 */
        seriesStatus: {
          // { 整体偏移量,名称,index,最终rangeSlider范围,最低点值,最高点值}
        }
      }
    },
    created () {
      this.initParamTransferData(1)
    },
    mounted () {
      /* 造测试数据 */
      // this.generateTestData()
    },
    methods: {
      initECharts () {
        if (this.echartObj) {
          this.echartObj.clear()
        }
        this.echartOption = {
          title: {
            text: '参数历史曲线'
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              label: {
                show: false
              }
            },
            enterable: true,
            formatter: this.echartsToolTipsFormatter,
            extraCssText: 'max-height:50%;overflow:auto',
            showDelay: 0
          },
          legend: {
            type: 'scroll',
            animation: true,
            width: '80%',
            align: 'right',
            selector: [
              {
                type: 'all or inverse',
                title: '全选'
              },
              {
                type: 'inverse',
                title: '反选'
              }
            ]
          },
          toolbox: {
            top: 20,
            left: 0,
            orient: 'vertical',
            feature: {
              dataZoom: {},
              restore: {},
              saveAsImage: {}
            }
          },
          dataZoom: [
            {
              id: 'xAxisSliderDataZoom',
              type: 'slider',
              xAxisIndex: [0],
              show: true,
              startValue: 0,
              endValue: 500,
              height: 14,
              bottom: 10,
              borderColor: 'transparent',
              backgroundColor: '#e2e2e2',
              // 拖拽手柄样式 svg 路径
              handleIcon: 'M512 512m-208 0a6.5 6.5 0 1 0 416 0 6.5 6.5 0 1 0-416 0Z M512 192C335.264 192 192 335.264 192 512c0 176.736 143.264 320 320 320s320-143.264 320-320C832 335.264 688.736 192 512 192zM512 800c-159.072 0-288-128.928-288-288 0-159.072 128.928-288 288-288s288 128.928 288 288C800 671.072 671.072 800 512 800z',
              handleColor: '#aab6c6',
              handleSize: 20,
              handleStyle: {
                borderColor: '#aab6c6',
                shadowBlur: 4,
                shadowOffsetX: 1,
                shadowOffsetY: 1,
                shadowColor: '#e5e5e5'
              },
              dataBackground: {
                lineStyle: {
                  // opacity: 0
                },
                areaStyle: {
                  // opacity: 0
                }
              }
            },
            {
              id: 'xAxisInsideDataZoom',
              type: 'inside',
              xAxisIndex: [0],
              startValue: 0,
              endValue: 500
            }
          ],
          xAxis: {
            type: 'time'
          },
          yAxis: {}
        }
        /* 清空历史数据 */
        this.seriesStatus = {}
        this.positionSlider = {
          height: 0,
          top: 0,
          value: 0,
          beforeValue: 0,
          max: 0,
          min: 0,
          series: {}
        }
        this.rangeSlider = {
          height: 0,
          top: 0,
          value: [0, 0],
          beforeValue: [0, 0],
          max: 0,
          min: 0,
          series: {}
        }
        /* 初始化echart obj */
        this.echartObj = this.$fun.initChart('paramChart', this.echartOption, { renderer: 'svg' })
        /* 监视datazoom resize */
        this.echartObj.on('datazoom', params => {
          let dataZoomId = params.dataZoomId
          switch (dataZoomId) {
            case 'xAxisInsideDataZoom':
            case 'xAxisSliderDataZoom':
              this.xDataZoomStartValue = this.echartObj.getOption().dataZoom[1].startValue
              this.xDataZoomEndValue = this.echartObj.getOption().dataZoom[1].endValue
              break
            case 'yAxisSliderDataZoom': {
              let yAxisMax = --Object.getOwnPropertyNames(this.selectedParams).length * this.yOffset
              let max = yAxisMax * (params.end / 100)
              let min = yAxisMax * (params.start / 100)
              this.rangeSlider.max = this.positionSlider.max = max
              this.rangeSlider.min = this.positionSlider.min = min
              this.rangeSlider.value = this.rangeSlider.beforeValue
              this.positionSlider.value = this.positionSlider.beforeValue
            }
              break
            default:
          }
        })

        /* 监视dataZoom line point click */
        this.echartObj.on('click', 'series.line', params => {
          this.isDisplaySlider = true
          let seriesName = params.seriesName
          let seriesIndex = params.seriesIndex
          /* 保存对象操作历史操作记录 */
          if (!this.seriesStatus[seriesName]) {
            let seriesStatus = {}
            seriesStatus.index = seriesIndex
            this.seriesStatus[seriesName] = seriesStatus
            this.seriesStatus[seriesName].maxValue = seriesIndex * this.yOffset + 1
            this.seriesStatus[seriesName].minValue = seriesIndex * this.yOffset
          }

          let yAxisMax = --Object.getOwnPropertyNames(this.selectedParams).length * this.yOffset
          /* 保存当前rangeSlider操作信息 */
          this.rangeSlider.series.name = seriesName // 操作曲线的seriesName
          this.rangeSlider.series.index = seriesIndex // 操作曲线的seriesIndex
          let rangeRecord = this.seriesStatus[seriesName].range
          if (rangeRecord) {
            this.rangeSlider.beforeValue = rangeRecord // 操作曲线的值（change前）
            this.rangeSlider.value = rangeRecord
          } else {
            let range = [seriesIndex * this.yOffset, (seriesIndex + 1) * this.yOffset - 0.5]
            this.rangeSlider.beforeValue = range // 操作曲线的值（change前）
            this.rangeSlider.value = range
          }
          this.rangeSlider.max = this.rangeSlider.max === 0 ? yAxisMax : this.rangeSlider.max
          /* 保存当前positionSlider操作信息 */
          this.positionSlider.series.name = seriesName // 操作曲线的seriesName
          this.positionSlider.series.index = seriesIndex // 操作曲线的seriesIndex
          let rangeSliderValueAverage = (this.rangeSlider.value[0] + this.rangeSlider.value[1]) / 2
          this.positionSlider.beforeValue = rangeSliderValueAverage // 操作曲线的值（change前）
          this.positionSlider.value = rangeSliderValueAverage // 操作曲线的值(point被点击时slider变为point的当前值，slider change后被改变)
          this.positionSlider.max = this.positionSlider.max === 0 ? yAxisMax : this.positionSlider.max
        })

        /* echartDiv高度自适应 */
        this.autoFitChartDiv()
      },
      /**
       * 校验查询条件
       */
      validQueryCondition () {
        if (this.paramTransferToData.length === 0) {
          this.$fun.showMessage('未选择查询参数!', 'error')
          return false
        }

        let isTimeRangeValid = this.searchTimeRange && this.searchTimeRange.length
        if (!isTimeRangeValid) {
          this.$fun.showMessage('未选择查询时间范围!', 'error')
          return false
        }
        return true
      },
      /**
       * 搜索框条件查询
       */
      async QueryByCondition () {
        /* 校验是否正在查询中 */
        if (this.isQuerying) {
          this.$fun.showMessage('查询中，请稍后！', 'error')
          return
        }
        /* 校验查询条件是否设置完全 */
        if (!this.validQueryCondition()) {
          this.isQuerying = false
          return
        }
        this.isQuerying = true
        this.isDisplaySlider = false
        this.currentPage = 1
        this.getSelectedParams()
        this.initECharts()
        /* 获取 */
        let selectedParamsRangePromise = await this.getParamValueRange()
        this.selectedParamsRange = selectedParamsRangePromise.data
        /* 开始分片绘制曲线 */
        // 1. 首次分片
        let paramDataPagingPromise = await this.getParamDataPaging()
        let page = paramDataPagingPromise.data
        let records = page.records
        /* 校验返回数据 */
        if (!records || !records.length) {
          this.$fun.showMessage('无符合条件数据...', 'error')
          this.isQuerying = false
          return
        }
        /* 设置分片参数 */
        this.totalSize = page.total
        records = records[0]
        // console.log('首次分片:' + records)
        /* 1.1 处理返回数据 */
        // 1.1.1 生成生成dataset.dimensions和series、yAxis、dataZoom.yAxisIndex
        let series = []
        let yAxis = []
        let yAxisIndex = []
        let dimensions = ['time']
        let loopCount = 0
        let selectedParamsLength = --Object.getOwnPropertyNames(this.selectedParams).length
        for (let paramName in this.selectedParams) {
          dimensions.push(paramName)
          series.push({
            type: 'line',
            name: paramName,
            encode: {
              x: 'time',
              y: paramName
            },
            yAxisIndex: loopCount
          })
          yAxis.push({
            type: 'value',
            // 同时设置min和max为dataMin和dataMax可按量纲显示
            min: 0,
            max: selectedParamsLength * this.yOffset,
            show: false,
            name: paramName
          })
          yAxisIndex.push(loopCount)
          loopCount++
        }
        // 1.1.2 生成dataset.source
        let source = this.handleParamDataPagingData(records)
        // 1.1.3 set echarts option
        this.echartOption.dataset = {}
        this.echartOption.dataset.dimensions = dimensions
        this.echartOption.dataset.source = source
        this.echartOption.series = series
        this.echartOption.yAxis = yAxis
        this.echartOption.dataZoom.push({
            id: 'yAxisSliderDataZoom',
            type: 'slider',
            yAxisIndex: yAxisIndex,
            show: true,
            // showDetail: false,// 不能使用这个 会导致取不到范围值
            labelFormatter: () => { // 直接返回空label达到隐藏label目的
              return ''
            },
            filterMode: 'none',
            width: 14,
            right: 80,
            borderColor: 'transparent',
            backgroundColor: '#e2e2e2',
            // 拖拽手柄样式 svg 路径
            handleIcon: 'M512 512m-208 0a6.5 6.5 0 1 0 416 0 6.5 6.5 0 1 0-416 0Z M512 192C335.264 192 192 335.264 192 512c0 176.736 143.264 320 320 320s320-143.264 320-320C832 335.264 688.736 192 512 192zM512 800c-159.072 0-288-128.928-288-288 0-159.072 128.928-288 288-288s288 128.928 288 288C800 671.072 671.072 800 512 800z',
            handleColor: '#aab6c6',
            handleSize: 20,
            handleStyle: {
              borderColor: '#aab6c6',
              shadowBlur: 4,
              shadowOffsetX: 1,
              shadowOffsetY: 1,
              shadowColor: '#e5e5e5'
            },
            dataBackground: {
              lineStyle: {
                opacity: 0
              },
              areaStyle: {
                opacity: 0
              }
            }
          }
        )
        // 1.1.4 设置option
        this.echartObj.setOption(this.echartOption)
        this.echartObj.dispatchAction({
          type: 'dataZoom',
          batch: [{
            // 第一个 dataZoom 组件
            id: 'xAxisSliderDataZoom',
            startValue: this.xDataZoomStartValue,
            endValue: this.xDataZoomEndValue
          }, {
            // 第二个 dataZoom 组件
            id: 'xAxisInsideDataZoom',
            dataZoomIndex: 1,
            startValue: this.xDataZoomStartValue,
            endValue: this.xDataZoomEndValue
          }]
        })
        let firstPagingTimeRange = Object.keys(records)
        this.xDataZoomStartValue = new Date(firstPagingTimeRange[0]).getTime()
        this.xDataZoomEndValue = new Date(firstPagingTimeRange[firstPagingTimeRange.length - 1]).getTime()
        this.echartObj.dispatchAction({
          type: 'dataZoom',
          batch: [{
            // 第一个 dataZoom 组件
            id: 'xAxisSliderDataZoom',
            startValue: this.xDataZoomStartValue,
            endValue: this.xDataZoomEndValue
          }, {
            // 第二个 dataZoom 组件
            id: 'xAxisInsideDataZoom',
            dataZoomIndex: 1,
            startValue: this.xDataZoomStartValue,
            endValue: this.xDataZoomEndValue
          }]
        })
        // 2. 判断有无必要进行后续分片
        if (this.totalSize < this.pageSize) {
          this.isQuerying = false // 结束loading
          return
        }
        this.$fun.showMessage('数据量大，预显示部分数据，请拖动时间轴预览全部数据', 'success', '5000')
        // 3. 后续分片(setTimeOut->不阻塞方法完成)
        setTimeout(async () => {
          while (this.currentPage * this.pageSize < this.totalSize) {
            this.currentPage += 1
            paramDataPagingPromise = await this.getParamDataPaging()
            records = paramDataPagingPromise.data.records[0]
            console.log('后续分片:' + records)
            source = this.handleParamDataPagingData(records)
            // 3.1 动态插入数据
            this.echartOption.dataset.source.push(...source)
            this.echartObj.setOption({
              dataset: {
                source: this.echartOption.dataset.source
              }
            }, false, true)
            // 3.2 分片后保持当前dataZoom不变
            this.echartObj.dispatchAction({
              type: 'dataZoom',
              batch: [{
                // 第一个 dataZoom 组件
                id: 'xAxisSliderDataZoom',
                startValue: this.xDataZoomStartValue,
                endValue: this.xDataZoomEndValue
              }, {
                // 第二个 dataZoom 组件
                id: 'xAxisInsideDataZoom',
                dataZoomIndex: 1,
                startValue: this.xDataZoomStartValue,
                endValue: this.xDataZoomEndValue
              }]
            })
          }

          // 3.3 结束loading
          this.isQuerying = false
        }, 100)
      },
      /**
       * 分片获取按星时分组的各参数paraValue
       */
      getParamDataPaging () {
        return new Promise((resolve, reject) => {
          this.$axios
            .post(`${this.$var.baseUrl.satManager}/param/getParamDataPaging`, {
              paraIdArr: Object.values(this.selectedParams),
              isDelay: this.isDelay,
              searchTimeRange: this.searchTimeRange,
              searchTimeType: this.searchTimeType,
              current: this.currentPage,
              size: this.pageSize
            })
            .then(response => {
              resolve(response)
            })
            .catch(error => {
              reject(error)
              this.$fun.showMessage('获取历史数据失败', 'error')
            })
        })
      },
      /**
       * 处理分片后的参数paraValue为dataset.source所需格式
       */
      handleParamDataPagingData (records) {
        let source = []
        for (let key in records) {
          let sourceItem = {}
          sourceItem.time = key
          records[key].forEach((item) => {
            let paramId = item.paramId
            let index = Object.values(this.selectedParams).indexOf(paramId)
            let rangeInfo = this.selectedParamsRange[paramId]
            let value
            if (rangeInfo.max === rangeInfo.min) { // 若最大值等于最小值
              value = 0
            } else {
              value = (parseFloat(item.paraValue) - rangeInfo.min) / (rangeInfo.max - rangeInfo.min)
            }
            let paramInfo = Object.keys(this.selectedParams)[index]
            sourceItem[paramInfo] = value + (index * this.yOffset)
            sourceItem[paramInfo + '_raw'] = item.paraValue
          })
          source.push(sourceItem)
        }
        return source
      },
      /**
       * 获取查询时间段各参数的最大值最小值信息 用于按比例缩放参数paraValue
       */
      getParamValueRange () {
        return new Promise((resolve, reject) => {
          this.$axios
            .post(`${this.$var.baseUrl.satManager}/param/getParamValueRange`, {
              paraIdArr: Object.values(this.selectedParams),
              isDelay: this.isDelay,
              searchTimeRange: this.searchTimeRange,
              searchTimeType: this.searchTimeType
            })
            .then(response => {
              resolve(response)
            })
            .catch(error => {
              reject(error)
              this.$fun.showMessage('获取历史数据失败', 'error')
            })
        })
      },
      /**
       * 初始化参数穿梭框数据
       */
      initParamTransferData () {
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/param/getParamSearchTreeOptions`, {})
          .then(response => {
            this.paramTransferToData = []
            let respData = response.data
            let paramTransferData = []
            for (let satelliteInfo in respData) {
              let level1 = {}
              level1.id = satelliteInfo
              level1.pid = 0
              level1.label = satelliteInfo.split('_')[1]
              level1.children = []
              for (let pkgInfo in respData[satelliteInfo]) {
                let level2 = {}
                level2.id = satelliteInfo + '_' + pkgInfo
                level2.pid = satelliteInfo
                level2.label = pkgInfo
                level2.children = []
                respData[satelliteInfo][pkgInfo].forEach(item => {
                  let level3 = {}
                  level3.id = item.id
                  level3.pid = satelliteInfo + '_' + pkgInfo
                  level3.label = item.paraCode + '_' + item.paraName
                  level3.children = []
                  level2.children.push(level3)
                })
                level1.children.push(level2)
              }
              paramTransferData.push(level1)
            }
            this.paramTransferFromData = paramTransferData
          })
          .catch(error => {
            console.log(error)
          })
      },
      /**
       * 监听参数穿梭框组件添加
       */
      paramTransferAdd (fromData, toData, obj) {
        this.paramTransferToData = toData
      },
      /**
       * 监听参数穿梭框组件移除
       */
      paramTransferRemove (fromData, toData, obj) {
        this.paramTransferToData = toData
      },
      /**
       * 搜索条件Collapse toggle时回调
       */
      onSearchCollapseChange (activeName) {
        setTimeout(() => {
          // 重接计算chart的高度
          this.autoFitChartDiv()
        }, 500)
      },
      /**
       * 获取穿梭框中已选查询参数
       */
      getSelectedParams () {
        let selectedParams = {} // key-'paramCode_paraName(satelliteCnName)' value-'param_id'
        let satelliteLen = this.paramTransferToData.length // 选了多少颗卫星的参数
        this.paramTransferToData.forEach(satellite => {
          satellite.children.forEach(pkg => {
            pkg.children.forEach(param => {
              if (satelliteLen !== 1) {
                // 选择了多星的参数则参数名后添加卫星名称
                selectedParams[`${param.label}(${satellite.id.split('_')[1]})`] = param.id
              } else {
                // 选择了单星的参数则参数名后不用添加卫星名称
                selectedParams[param.label] = param.id
              }
            })
          })
        })
        this.selectedParams = selectedParams
      },
      /**
       * 计算曲线宽高
       */
      autoFitChartDiv () {
        let clientHeight = document.body.clientHeight
        const pageHeaderHeight = 60 // Header高度
        const elMainPadding = 10
        let searchFormHeight = document.getElementsByClassName('el-collapse')[0].offsetHeight
        const searchFormPadding = 25
        let top = pageHeaderHeight + elMainPadding + searchFormHeight + searchFormPadding
        let chartHeight = (clientHeight - top) + 'px'
        this.positionSlider.top = this.rangeSlider.top = top + 32
        this.positionSlider.height = this.rangeSlider.height = clientHeight - top - 115
        this.echartObj.resize({ height: chartHeight })
      },
      /**
       * 格式化echartsToolTipsInfo
       */
      echartsToolTipsFormatter (params, ticket, callback) {
        let formattedTime = this.$fun.formatTimeStamp(params[0].axisValue)
        let datasetSource = this.echartOption.dataset.source
        if (!datasetSource) {
          return
        }
        let currentData = datasetSource.find(item => {
          return item.time === formattedTime
        })
        let tipString = formattedTime + '<br />'
        let indexColor
        for (let i = 0, length = params.length; i < length; i++) {
          let seriesName = params[i].seriesName
          let seriesValue = currentData[seriesName + '_raw']
          if (!seriesValue) {
            continue
          }
          indexColor = params[i].color
          tipString += '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:' + indexColor + '"></span>'
          tipString += seriesName + '：' + seriesValue + '<br />'
        }
        return tipString
      },
      /**
       * 造测试数据
       */
      generateTestData () {
        this.initParamTransferData()
        setTimeout(() => {
          this.searchTimeRange = ['2020-07-16 09:48:20', '2020-07-20 11:48:20']
          this.searchTimeType = 2
          this.isDelay = true
          this.paramTransferToData = [{
            id: '3_鸿雁一号',
            pid: 0,
            label: '鸿雁一号',
            children: [{
              id: '3_鸿雁一号_NS_电源速变',
              pid: '3_鸿雁一号',
              label: 'NS_电源速变',
              children: [{
                id: 'c40b2e1f-f7ef-4d60-8f57-39da2dc517d3',
                pid: '3_鸿雁一号_NS_电源速变',
                label: 'NS010_母线电压',
                children: []
              }, {
                id: '1fb148f8-2520-4d66-9dc7-a6e35d3142f0',
                pid: '3_鸿雁一号_NS_电源速变',
                label: 'NS011_蓄电池组电压',
                children: []
              }]
            }]
          }]
          this.$fun.showMessage('测试数据生成成功！')
        }, 2000)
      },
      /**
       * Position Slider Change回调函数 松开鼠标后触发
       */
      onPositionSliderChange (currentValue) {
        let seriesName = this.positionSlider.series.name
        let beforeValue = this.positionSlider.beforeValue
        let dValue = currentValue - beforeValue
        /* 记录position series当前偏移量 */
        this.seriesStatus[seriesName].offset = currentValue - this.seriesStatus[seriesName].value
        /* 保存slider当前位置 */
        this.positionSlider.beforeValue = currentValue
        /* 偏移series 最大值和最小值 */
        this.seriesStatus[seriesName].maxValue += dValue
        this.seriesStatus[seriesName].minValue += dValue
        /* 偏移range slider */
        let rangeValue = [this.seriesStatus[seriesName].minValue, this.seriesStatus[seriesName].maxValue]
        this.rangeSlider.value = this.rangeSlider.beforeValue = this.seriesStatus[seriesName].range = rangeValue
        /* 偏移series */
        this.echartOption.dataset.source.forEach(item => {
          if (item[seriesName] !== null) {
            item[seriesName] += dValue
          }
        })
        this.echartObj.setOption({
          dataset: {
            source: this.echartOption.dataset.source
          }
        })
      },
      /**
       * Range Slider Change回调函数 松开鼠标后触发
       */
      onRangeSliderChange (currentValue) {
        let beforeValue = this.rangeSlider.beforeValue
        let isOutOfRange = currentValue[0] !== beforeValue[0] && currentValue[1] !== beforeValue[1]
        let isRnageSame = currentValue[0] === currentValue[1]
        if (isOutOfRange || isRnageSame) {
          this.rangeSlider.value = beforeValue
          return
        }

        let seriesName = this.rangeSlider.series.name
        if (currentValue[1] !== beforeValue[1]) { /* 若rangeSlider上端移动 */
          let currentMinValue = this.seriesStatus[seriesName].minValue
          let coefficient = (currentValue[1] - currentMinValue) / (beforeValue[1] - currentMinValue)
          this.echartOption.dataset.source.forEach((item, index) => {
            if (item[seriesName] !== null) {
              let seriesValue = item[seriesName]
              item[seriesName] = currentMinValue + (seriesValue - currentMinValue) * coefficient
            }
          })
          let maxValue = this.seriesStatus[seriesName].maxValue
          this.seriesStatus[seriesName].maxValue = currentMinValue + (maxValue - currentMinValue) * coefficient
          this.positionSlider.value = this.positionSlider.beforeValue = currentMinValue + (this.positionSlider.value - currentMinValue) * coefficient
        } else { /* 若rangeSlider下端移动 */
          let currentMaxValue = this.seriesStatus[seriesName].maxValue
          let coefficient = (currentValue[0] - currentMaxValue) / (beforeValue[0] - currentMaxValue)
          this.echartOption.dataset.source.forEach((item) => {
            if (item[seriesName] !== null) {
              let seriesValue = item[seriesName]
              item[seriesName] = currentMaxValue + (seriesValue - currentMaxValue) * coefficient
            }
          })
          let minValue = this.seriesStatus[seriesName].minValue
          this.seriesStatus[seriesName].minValue = currentMaxValue + (minValue - currentMaxValue) * coefficient
          this.positionSlider.value = this.positionSlider.beforeValue = currentMaxValue + (this.positionSlider.value - currentMaxValue) * coefficient
        }
        this.echartObj.setOption({
          dataset: {
            source: this.echartOption.dataset.source
          }
        })
        /* 处理完后将当前rangeValue保存 */
        this.rangeSlider.beforeValue = currentValue
        this.seriesStatus[seriesName].range = currentValue
      }
    }
  }
</script>

<style>
  .param-query__search-form-collapse {
    padding-bottom: 0 !important;
  }

  /* 搜索表单 */
  .param-query__search-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* 限制时间选择框的宽度 */
  .el-picker-panel {
    max-width: 100vw;
    overflow: scroll;
  }

  /* 时间选择框长度 */
  .el-date-editor--datetimerange.el-input__inner {
    width: 420px !important;
  }

  /* position-slider-div和range-slider-div */
  .param-query__position-slider-div, .param-query__range-slider-div {
    position: absolute;
    right: 6.5%;
  }

  /* positionSliderWrapper */
  .param-query__position-slider-div .el-slider__button-wrapper {
    padding-left: 23px;
    margin-left: -23px;
  }

  /* positionSlider箭头样式 */
  .param-query__position-slider-div .el-slider__button {
    background: transparent !important;
    border-radius: unset;
    border: unset;
    width: 0;
    height: 0;
    margin-right: 9px;
    border-right: 24px solid #66b1ff;
    border-top: 7px solid transparent;
    border-bottom: 7px solid transparent;
    transition: .2s;
    user-select: none;
  }
</style>
