/**
 * searchBar组件中各按钮显示隐藏映射表
 * isShowSatellite  型号卫星
 * isShowTime  入库时间
 * isShowTelemetryType  实时/延时
 * isShowAssociatedInstruction  关联指令信息
 * isShowQuery  查询按钮
 * isShowChartQuery  曲线查询
 * isShowExport  数据导出
 * tableComponentName  table组件名
 * paramsCanBeNull  查询参数是否可为空
 * isLazyLoading  是否为懒加载树
 * lazyLoadingApi  懒加载树API
 */

// 测试数据
export const nameComponentMaps = {
  参数查询: {
    id: 1,
    name: '参数查询',
    abbrName: '参数',
    isMultipleQueryTree: true, // 多选指令树
    isShowSatellite: true, // 型号卫星
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowAssociatedInstruction: true, // 关联指令信息
    isShowQuery: true, // 查询
    isShowChartQuery: true, // 曲线查询
    isLazyLoading: true,
    lazyLoadingApi: 'getComParamTree',
    isShowExport: true, // 数据导出
    exportConfig: [
      {
        name: 'seq',
        label: '序号',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'satellite',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'warehousingTime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'onboardTime',
        label: '星上时间',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'frameLength',
        label: '帧长度',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'frameData',
        label: '帧数据',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'describe',
        label: '包描述',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'package',
        label: '包数据',
        disabled: false,
        defaultValue: false,
      },
    ],
    tableComponentName: 'ParamTable',
    localStorageKey: {
      groupingData: 'groupingData',
      paramListConfig: 'paramListConfig',
    },
  },
  指令查询: {
    id: 2,
    name: '指令查询',
    abbrName: '指令',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    paramsCanBeNull: false, //查询参数是否可为空
    isLazyLoading: true,
    lazyLoadingApi: 'getCmdList',
    tableComponentName: 'InstructionTable',
    exportConfigApi: '/sat-ait/instruction/listPage',
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scSname',
        label: '指令名称',
        disabled: false,
        defaultValue: true,
      },
      {
        name: 'scBin',
        label: '指令码',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scResult',
        label: '上注结果',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'scPrej',
        label: '前判结果',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'scNexj',
        label: '后判结果',
        disabled: false,
        defaultValue: false,
      },
    ],
  },
  帧查询: {
    id: 3,
    name: '帧查询',
    abbrName: '帧',
    isShowSatellite: true, // 型号卫星
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowQueryOptions: true, // 查询选项
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    getListApi: 'getStyleBatchSateliteList',
    tableComponentName: 'FrameTable',
    exportConfigApi: '/sat-ait/frame/listPage',
    importBinField: 'stBin', // 导出的二进制字段
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'sdItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'sdStime',
        label: '星上时间',
        disabled: true,
        defaultValue: false,
      },
      {
        name: 'sdLen',
        label: '帧长度',
        disabled: true,
        defaultValue: false,
      },
      {
        name: 'flag',
        label: '实时延时',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'count',
        label: '帧计数',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'sdBin',
        label: '帧数据',
        disabled: false,
        defaultValue: true,
      },
      // {
      //   name: 'stBin',
      //   label: '包数据',
      //   disabled: false,
      //   defaultValue: false,
      // },
    ],
  },
  包查询: {
    id: 4,
    name: '包查询',
    abbrName: '遥测包',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowTimeType: false,
    isShowTelemetryType: true, // 实时/延时
    isShowError: true, // 正常/异常
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    getListApi: 'getPackageTree',
    tableComponentName: 'PackageTable',
    exportConfigApi: '/sat-ait/package/listPage',
    importBinField: 'stBin', // 导出的二进制字段
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stStime',
        label: '星上时间',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'codeDesc',
        label: '包名称',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stFlag',
        label: '实时延时',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stLen',
        label: '包长度',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stBin',
        label: '包数据',
        disabled: false,
        defaultValue: false,
      },
    ],
  },
  参数关联查询: {
    id: 5,
    name: '参数关联查询',
    abbrName: '参数',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowAssociatedSeconds: true, //关联秒值
    isShowTelemetryType: true, // 实时/延时
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    isLazyLoading: true,
    lazyLoadingApi: 'getParamsList',
    tableComponentName: 'ParamAssociationTable',
  },
  指令关联查询: {
    id: 6,
    name: '指令关联查询',
    abbrName: '指令',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowTelemetryType: false, // 实时/延时
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    lazyLoadingApi: 'getCmdList',
    telemeterApi: 'getParamsList',
    tableComponentName: 'OrderRelevanceTable',
  },
}

// 在轨数据
export const InOrbitComponentMaps = {
  参数查询: {
    id: 1,
    name: '参数查询',
    abbrName: '参数',
    isAccurate: true,
    isSatelliteId: false, // 收集卫星唯一ID
    isMultipleQueryTree: true, // 多选指令树
    isShowSatellite: true, // 型号卫星
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowAssociatedInstruction: true, // 关联指令信息
    isShowQuery: true, // 查询
    paramsCanBeNull: false, //查询参数是否可为空
    isShowChartQuery: true, // 曲线查询
    isLazyLoading: true,
    // lazyLoadingApi: 'queryAuthedParamGroup',
    lazyLoadingApi: 'getComParamTree',
    isShowExport: true, // 数据导出
    exportConfig: [
      {
        name: 'seq',
        label: '序号',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'satellite',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'warehousingTime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'onboardTime',
        label: '星上时间',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'frameLength',
        label: '帧长度',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'frameData',
        label: '帧数据',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'describe',
        label: '包描述',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'package',
        label: '包数据',
        disabled: false,
        defaultValue: false,
      },
    ],
    tableComponentName: 'ParamTable',
    localStorageKey: {
      groupingData: 'inOrbitGroupingData',
      paramListConfig: 'inOrbitParamListConfig',
    },
  },
  指令查询: {
    id: 2,
    name: '指令查询',
    abbrName: '指令',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    paramsCanBeNull: false, //查询参数是否可为空
    isLazyLoading: true,
    lazyLoadingApi: 'getCmdList',
    tableComponentName: 'InstructionTable',
    exportConfigApi: '/sat-ait/instruction/listPage',
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scSname',
        label: '指令名称',
        disabled: false,
        defaultValue: true,
      },
      {
        name: 'scBin',
        label: '指令码',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'scResult',
        label: '上注结果',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'scPrej',
        label: '前判结果',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'scNexj',
        label: '后判结果',
        disabled: false,
        defaultValue: false,
      },
    ],
  },
  帧查询: {
    id: 3,
    name: '帧查询',
    abbrName: '帧',
    isShowSatellite: true, // 型号卫星
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowQueryOptions: true, // 查询选项
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    getListApi: 'getStyleBatchSateliteList',
    tableComponentName: 'FrameTable',
    exportConfigApi: '/sat-ait/frame/listPage',
    importBinField: 'stBin', // 导出的二进制字段
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stStime',
        label: '星上时间',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'codeDesc',
        label: '包名称',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stFlag',
        label: '实时延时',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stLen',
        label: '包长度',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stBin',
        label: '包数据',
        disabled: false,
        defaultValue: false,
      },
    ],
  },
  包查询: {
    id: 4,
    name: '包查询',
    abbrName: '遥测包',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowError: true, // 正常/异常
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    getListApi: 'getPackageTree',
    tableComponentName: 'PackageTable',
    exportConfigApi: '/sat-ait/package/listPage',
    importBinField: 'stBin', // 导出的二进制字段
    exportConfig: [
      {
        name: 'satelliteDesc',
        label: '所属星',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stItime',
        label: '入库时间',
        disabled: true,
        defaultValue: true,
      },
      {
        name: 'stStime',
        label: '星上时间',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'codeDesc',
        label: '包名称',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stFlag',
        label: '实时延时',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stLen',
        label: '包长度',
        disabled: false,
        defaultValue: false,
      },
      {
        name: 'stBin',
        label: '包数据',
        disabled: false,
        defaultValue: false,
      },
    ],
  },
  参数关联查询: {
    id: 5,
    name: '参数关联查询',
    abbrName: '参数',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowAssociatedSeconds: true, //关联秒值
    isShowTelemetryType: true, // 实时/延时
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    isLazyLoading: true,
    lazyLoadingApi: 'getParamsList',
    tableComponentName: 'ParamAssociationTable',
  },
  指令关联查询: {
    id: 6,
    name: '指令关联查询',
    abbrName: '指令',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowTelemetryType: false, // 实时/延时
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    lazyLoadingApi: 'getCmdList',
    telemeterApi: 'getParamsList',
    tableComponentName: 'OrderRelevanceTable',
  },
}
