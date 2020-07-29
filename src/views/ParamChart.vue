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
            <el-popover trigger="click" v-model="paramTransfer.isShowPopover">
              <wl-tree-transfer :title="['所有参数', '已选参数']" :defaultProps="{label:'label'}"
                                :from_data='paramTransfer.fromData' :to_data='paramTransfer.toData'
                                @addBtn='paramTransferAdd' @removeBtn='paramTransferRemove'
                                :style="[{'max-width':'800px'},{'max-height':'600px'}]"
                                width="100vw" height='100vh' filter transferOpenNode>
              </wl-tree-transfer>
              <div :style="[{display: 'flex'},{'justify-content': 'center'}]">
                <el-button @click="paramTransfer.isShowPopover=false">确定</el-button>
              </div>
              <el-button style="margin-right: 10px" slot="reference" @click="paramTransfer.isShowPopover=false">
                选择参数
              </el-button>
            </el-popover>
          </el-form-item>
          <!-- 入库时间/星上时间标志 -->
          <el-form-item :style="[{width: '110px'},{'margin-right': '0px'},{'margin-top': '1px'}]">
            <el-select v-model="searchTime.type" placeholder="时间类型">
              <el-option :key="1" label="星上时间" :value="1"/>
              <el-option :key="2" label="实际时间" :value="2"/>
            </el-select>
          </el-form-item>
          <!-- 时间选择器 -->
          <el-form-item label="">
            <el-date-picker v-model="searchTime.range" type="datetimerange" :picker-options="timePickerOptions"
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
                 :max="positionSlider.max" :min="positionSlider.min" :step="0.01" @input="onPositionSliderInput"
                 class="param-query__position-slider">
      </el-slider>
    </div>

    <!-- 范围滑块 -->
    <div class="param-query__range-slider-div" :style="[{top:rangeSlider.top+'px'}]" v-if="isDisplaySlider">
      <el-slider v-model="rangeSlider.value" range vertical :height="rangeSlider.height+'px'" :show-tooltip="false"
                 :max="rangeSlider.max" :min="rangeSlider.min" :step="0.01" @input="onRangeSliderInput">
      </el-slider>
    </div>
  </div>
</template>

<script>
  import 'zrender/lib/svg/svg'
  import ParamDataModel from '../api/ParamDataModel'
  import ParamModel from '../api/ParamModel'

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
        /* 时间搜索框 */
        searchTime: {
          type: 1, // 星上时间(1)/入库时间(2)标志
          range: null // 入库时间搜索所用参数
        },
        /* 实时(f)/延时标志(t)搜索所用参数 */
        isDelay: false,
        /* 参数穿梭框所用参数 */
        paramTransfer: {
          isShowPopover: false,
          fromData: [],
          toData: []
        },
        /* 数据分页 */
        page: {
          size: 500,
          total: 0,
          current: 1
        },
        isQuerying: false, // 是否正在查询标志
        selectedParams: [],
        selectedParamsParaValueRange: [],
        /* ECharts所用参数 */
        echartOption: {},
        echartObj: null,
        xDataZoom: {
          startValue: null,
          endValue: null
        },
        /* Position & Range Slider */
        isDisplaySlider: false,
        positionSlider: {
          height: 0,
          top: 0,
          max: 0,
          min: 0,
          value: 0,
          gridIndex: 0, // 当前操作grid的index,
          isInitialized: false // 是否被初始化完成
        },
        rangeSlider: {
          height: 0,
          top: 0,
          max: 0,
          min: 0,
          value: 0,
          gridIndex: 0, // 当前操作grid的index
          isInitialized: false // 是否被初始化完成
        }
      }
    },
    created () {
      this.initParamTransferData()
    },
    mounted () {
      /* 造测试数据 */
      // this.generateTestData()

      /* echarts宽度自适应 */
      window.onresize = () => {
        this.echartsAutoFit()
      }
    },
    methods: {
      initECharts () {
        if (this.echartObj) {
          this.echartObj.clear()
        }
        this.echartOption = {
          title: {
            text: '参数曲线'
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
          axisPointer: {
            link: { xAxisIndex: 'all' }
          },
          toolbox: {
            top: 20,
            right: 60,
            orient: 'vertical',
            feature: {
              saveAsImage: {}
            }
          },
          dataZoom: [],
          xAxis: {},
          yAxis: {}
        }
        /* 初始化echart obj */
        this.echartObj = this.$fun.initChart('paramChart', this.echartOption, { renderer: 'svg' })
        /* 监视datazoom resize */
        this.echartObj.on('datazoom', params => {
          let dataZoomId = params.dataZoomId
          switch (dataZoomId) {
            case 'xAxisInsideDataZoom':
            case 'xAxisSliderDataZoom': {
              let { startValue, endValue } = this.echartObj.getOption().dataZoom[1]
              this.xDataZoom.startValue = startValue
              this.xDataZoom.endValue = endValue
              break
            }
            default:
          }
        })

        /* 监视dataZoom line point click */
        this.echartObj.on('click', 'series.line', params => {
          this.isDisplaySlider = true
          let gridIndex = params.seriesIndex
          let currentGrid = this.echartOption.grid[gridIndex]
          let { y2, height } = currentGrid
          let currentGridY2 = parseFloat(y2.replace('%', ''))
          let currentGridHeight = parseFloat(height.replace('%', ''))

          /* 保存当前rangeSlider操作信息 */
          this.rangeSlider.gridIndex = gridIndex
          let rangeSliderRange = [currentGridY2, currentGridY2 + currentGridHeight]
          this.rangeSlider.value = rangeSliderRange

          /* 保存当前positionSlider操作信息 */
          this.positionSlider.gridIndex = gridIndex
          let rangeAverage = currentGridY2 + currentGridHeight / 2
          this.positionSlider.value = rangeAverage // 操作曲线的值(point被点击时slider变为point的当前值，slider change后被改变)
        })

        /* echartDiv高度自适应 */
        this.echartsAutoFit()
      },
      /**
       * 校验查询条件
       */
      validQueryCondition () {
        if (this.paramTransfer.toData.length === 0) {
          this.$prompt.showMessage('未选择查询参数!', 'error')
          return false
        }

        let isTimeRangeValid = this.searchTime.range && this.searchTime.range.length
        if (!isTimeRangeValid) {
          this.$prompt.showMessage('未选择查询时间范围!', 'error')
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
          this.$prompt.showMessage('查询中，请稍后！', 'error')
          return
        }
        /* 校验查询条件是否设置完全 */
        if (!this.validQueryCondition()) {
          this.isQuerying = false
          return
        }
        this.isQuerying = true
        this.page.current = 1
        this.getSelectedParams()
        this.initECharts()
        /* 获取制定时间段paraValue和星时范围 */
        let selectedParamIdArr = Object.values(this.selectedParams)
        let paraValueRangePromise = await ParamDataModel.getParamDataValueRange(selectedParamIdArr, this.isDelay, this.searchTime.range, this.searchTime.type)
        let satelliteTimeRangePromise = await ParamDataModel.getParamDataSatelliteTimeRange(selectedParamIdArr, this.isDelay, this.searchTime.range, this.searchTime.type)
        this.selectedParamsParaValueRange = paraValueRangePromise.data
        let satelliteTimeRange = satelliteTimeRangePromise.data
        /* 开始分片绘制曲线 */
        // 1. 首次分片
        let paramDataPagingPromise = await ParamDataModel.getParamDataGroupByParamIdPaging(selectedParamIdArr
          , this.isDelay, this.searchTime.range, this.searchTime.type, this.page.current, this.page.size)
        let page = paramDataPagingPromise.data
        let records = page.records
        /* 校验返回数据 */
        if (!records || !records.length) {
          this.$prompt.showMessage('无符合条件数据...', 'error')
          this.isQuerying = false
          return
        }
        /* 设置分片参数 */
        this.page.total = page.total
        records = records[0]
        // console.log('首次分片:' + records)
        /* 1.1 处理返回数据 */
        /* 1.1.1 生成dataset.source */
        let dataAll = this.handleParamDataPagingData(records)
        /* 1.1.2 生成生成series、xAxis、yAxis、dataZoom.yAxisIndex */
        let selectedParamsLength = Object.keys(this.selectedParams).length
        let series = []
        let xAxis = []
        let yAxis = []
        let yAxisIndex = []
        let dataZoomIndex = []
        let grid = []
        const gridMarginBottom = 8
        const gridMarginLeft = 8
        const gridMaxHeight = 92
        const gridMaxWidth = 82
        const gridInterval = (gridMaxHeight - gridMarginBottom) / selectedParamsLength // 这里的95是指曲线的高度最多能占容器95%
        let loopCount = 0
        for (let i = 0; i <= selectedParamsLength; i++) { // 这里比实际参数量多生成一份series、xAxis、yAxis和grid
          let paramName = Object.keys(this.selectedParams)[i]
          // 生成series
          series.push({
            type: 'line',
            name: paramName,
            xAxisIndex: loopCount,
            yAxisIndex: loopCount,
            data: i === selectedParamsLength ? [] : dataAll[loopCount]
          })
          // 生成xAxisDataZoomIndex
          dataZoomIndex.push(loopCount)
          // 生成xAxis
          xAxis.push({
            name: loopCount,
            show: i === selectedParamsLength,
            min: satelliteTimeRange[0],
            max: satelliteTimeRange[1],
            gridIndex: loopCount,
            type: 'time',
            splitLine: {
              show: false
            }
          })
          // 生成yAxis
          yAxis.push({
            gridIndex: loopCount,
            type: 'value',
            min: () => {
              if (i === selectedParamsLength) {
                return 0
              }
              let paramId = this.selectedParams[paramName]
              return this.selectedParamsParaValueRange[paramId].min
            },
            max: () => {
              if (i === selectedParamsLength) {
                return 0
              }
              let paramId = this.selectedParams[paramName]
              return this.selectedParamsParaValueRange[paramId].max
            },
            show: false,
            name: paramName
          })

          if (i === selectedParamsLength) {
            grid.push({
              x: `${gridMarginLeft}%`, // magrin-left
              y2: `${gridMarginBottom}%`, // margin-bottom
              height: '0%', // -0.5表grid与grid之间间隔0.5%
              width: `${gridMaxWidth}%`
            })
          } else {
            grid.push({
              x: `${gridMarginLeft}%`, // magrin-left
              y2: `${gridMarginBottom + gridInterval * loopCount}%`, // margin-bottom
              height: `${gridInterval - 0.5}%`, // -0.5表grid与grid之间间隔0.5%
              width: `${gridMaxWidth}%`
            })
          }

          yAxisIndex.push(loopCount)
          loopCount++
        }

        // 利用grid中的maxHight作为slider的最大值 y2的最小值作为slider的最小值
        this.positionSlider.min = this.rangeSlider.min = gridMarginBottom
        this.positionSlider.max = this.rangeSlider.max = gridMaxHeight

        // 1.1.3 set echarts option
        this.echartOption.series = series
        this.echartOption.xAxis = xAxis
        this.echartOption.yAxis = yAxis
        this.echartOption.grid = grid
        this.echartOption.dataZoom.push({
            id: 'xAxisSliderDataZoom',
            type: 'slider',
            xAxisIndex: dataZoomIndex,
            show: true,
            startValue: 0,
            endValue: 500,
            height: 14,
            bottom: 5,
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
            }
          },
          {
            id: 'xAxisInsideDataZoom',
            type: 'inside',
            xAxisIndex: dataZoomIndex,
            startValue: 0,
            endValue: 500
          }
        )
        // 1.1.4 设置option
        this.echartObj.setOption(this.echartOption)
        this.changeXAxisDataZoomRange(satelliteTimeRange[0], satelliteTimeRange[1])
        // 2. 判断有无必要进行后续分片
        if (this.page.total < this.page.size) {
          this.isQuerying = false // 结束loading
          return
        }
        // 3. 后续分片(setTimeOut->不阻塞方法完成)
        setTimeout(async () => {
          while (this.page.current * this.page.size < this.page.total) {
            ++this.page.current
            paramDataPagingPromise = await ParamDataModel.getParamDataGroupByParamIdPaging(Object.values(this.selectedParams)
              , this.isDelay, this.searchTime.range, this.searchTime.type, this.page.current, this.page.size)
            records = paramDataPagingPromise.data.records[0]
            // console.log('后续分片:' + records)
            dataAll = this.handleParamDataPagingData(records)
            // 3.1 动态插入数据
            dataAll.forEach((data, index) => {
              this.echartObj.appendData({
                seriesIndex: index,
                data: data
              })
            })
            // 3.2 分片后保持当前dataZoom不变
            this.changeXAxisDataZoomRange(this.xDataZoom.startValue, this.xDataZoom.endValue)
          }

          // 3.3 结束loading
          this.isQuerying = false
        }, 100)
      },
      /**
       * 处理分片后的参数paraValue为dataset.source所需格式
       */
      handleParamDataPagingData (records) {
        let dataAll = []
        for (let paramId in records) {
          let dataIndex = Object.values(this.selectedParams).indexOf(paramId)
          let paramDataList = records[paramId]
          let dataChildren = []
          paramDataList.forEach(item => {
            dataChildren.push([item.satelliteTime, item.paraValue])
          })
          dataAll[dataIndex] = dataChildren
        }
        return dataAll
      },
      /**
       * 初始化参数穿梭框数据
       */
      async initParamTransferData () {
        this.paramTransfer.toData = []
        let promise = await ParamModel.getParamSearchTreeOptions()
        let respData = promise.data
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
        this.paramTransfer.fromData = paramTransferData
      },
      /**
       * 监听参数穿梭框组件添加
       */
      paramTransferAdd (fromData, toData, obj) {
        this.paramTransfer.toData = toData
      },
      /**
       * 监听参数穿梭框组件移除
       */
      paramTransferRemove (fromData, toData, obj) {
        this.paramTransfer.toData = toData
      },
      /**
       * 搜索条件Collapse toggle时回调
       */
      onSearchCollapseChange (activeName) {
        setTimeout(() => {
          // 重接计算chart的高度
          this.echartsAutoFit()
        }, 500)
      },
      /**
       * 获取穿梭框中已选查询参数
       */
      getSelectedParams () {
        let selectedParams = {} // key-'paramCode_paraName(satelliteCnName)' value-'param_id'
        let satelliteLen = this.paramTransfer.toData.length // 选了多少颗卫星的参数
        this.paramTransfer.toData.forEach(satellite => {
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
      echartsAutoFit () {
        if (!this.echartObj) {
          return
        }
        let clientHeight = document.body.clientHeight
        const pageHeaderHeight = 60 // Header高度
        const elMainPadding = 10
        let searchFormHeight = document.getElementsByClassName('el-collapse')[0].offsetHeight
        let searchFormWidth = document.getElementsByClassName('el-collapse')[0].offsetWidth
        this.$prompt.showMessage(searchFormWidth)
        const searchFormPadding = 25
        let top = pageHeaderHeight + elMainPadding + searchFormHeight + searchFormPadding
        let chartHeight = (clientHeight - top) + 'px'
        this.positionSlider.top = this.rangeSlider.top = top + 32
        this.positionSlider.height = this.rangeSlider.height = clientHeight - top - 115
        this.echartObj.resize({
          height: chartHeight,
          width: searchFormWidth
        })
      },
      /**
       * 格式化echartsToolTipsInfo
       */
      echartsToolTipsFormatter (params, ticket, callback) {
        let paramLength = params.length
        if (!paramLength) {
          return
        }
        let formattedTime = this.$fun.formatTimeStamp(params[0].axisValue)
        let tipString = `${formattedTime}<br/>`
        for (let i = 0; i < paramLength; i++) {
          let param = params[i]
          let data = param.data
          tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`
          tipString += ((i === 0 ? '<span style=color:#cddc39>' : '') + `${param.seriesName} : ${data[1]}<br/>` + (i === 0 ? '</span>' : ''))
        }
        return tipString
      },
      /**
       * 造测试数据
       */
      generateTestData () {
        this.initParamTransferData()
        setTimeout(() => {
          this.searchTime.range = ['2020-07-23 00:00:00', '2020-07-23 14:48:20']
          this.searchTime.type = 2
          this.isDelay = true
          this.paramTransfer.toData = [{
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
          this.$prompt.showMessage('测试数据生成成功！')
        }, 2000)
      },
      /**
       * Position Slider Change回调函数 松开鼠标后触发
       */
      onPositionSliderInput (positionCurrentValue) {
        let gridIndex = this.positionSlider.gridIndex
        let currentGrid = this.echartOption.grid[gridIndex]
        let { y2, height } = currentGrid
        let currentGridY2 = parseFloat(y2.replace('%', ''))
        let currentGridHeight = parseFloat(height.replace('%', ''))
        let positionPreValue = currentGridY2 + currentGridHeight / 2

        let positionDValue = positionCurrentValue - positionPreValue
        this.echartOption.grid[gridIndex].y2 = `${currentGridY2 + positionDValue}%`
        this.rangeSlider.value = [currentGridY2 + positionDValue, currentGridY2 + currentGridHeight + positionDValue]
        this.positionSlider.value = (this.rangeSlider.value[1] + this.rangeSlider.value[0]) / 2

        this.echartObj.setOption({
          grid: this.echartOption.grid
        })
      },
      /**
       * Range Slider Change回调函数 松开鼠标后触发
       */
      onRangeSliderInput (currentValue) {
        let gridIndex = this.rangeSlider.gridIndex
        let min = Math.min(currentValue[0], currentValue[1])
        this.echartOption.grid[gridIndex].height = `${Math.abs(currentValue[1] - currentValue[0])}%`
        this.echartOption.grid[gridIndex].y2 = `${min}%`
        this.positionSlider.value = (currentValue[0] + currentValue[1]) / 2

        this.echartObj.setOption({
          grid: this.echartOption.grid
        })
      },
      /**
       * 改变XAxis DataZoom的显示范围
       */
      changeXAxisDataZoomRange (startValue, endValue) {
        if (isNaN(startValue)) {
          startValue = new Date(startValue).getTime()
        }
        if (isNaN(endValue)) {
          endValue = new Date(endValue).getTime()
        }
        this.echartObj.dispatchAction({
          type: 'dataZoom',
          batch: [{
            id: 'xAxisSliderDataZoom',
            startValue: startValue,
            endValue: endValue
          }, {
            id: 'xAxisInsideDataZoom',
            dataZoomIndex: 1,
            startValue: startValue,
            endValue: endValue
          }]
        })
        this.xDataZoom.startValue = startValue
        this.xDataZoom.endValue = endValue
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
    right: 4%;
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
