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
    paramsCanBeNull: true, //查询参数是否可为空
    isLazyLoading: true,
    lazyLoadingApi: 'getCmdList',
    tableComponentName: 'InstructionTable',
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
    tableComponentName: 'FrameTable',
  },
  包查询: {
    id: 4,
    name: '包查询',
    abbrName: '遥测包',
    isShowSatellite: true, // 型号卫星
    isShowCommonSelect: true, // 公用选择器
    isShowTime: true, // 入库时间
    isShowTelemetryType: true, // 实时/延时
    isShowQuery: true, // 查询
    isShowExport: true, // 数据导出
    getListApi: 'getPackageTree',
    tableComponentName: 'PackageTable',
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
  xxxx: {
    id: 7,
    name: 'xxxx',
    abbrName: 'xx',
  },
  yyyy: {
    id: 8,
    name: 'yyyy',
    abbrName: 'yy',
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
    isShowChartQuery: true, // 曲线查询
    isLazyLoading: true,
    lazyLoadingApi: 'queryAuthedParamGroup',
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
  },
}
