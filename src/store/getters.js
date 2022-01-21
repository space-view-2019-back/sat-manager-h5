const getters = {
  targetTable: state => state.imagingPlanning.targetList,
  manualList: state => state.imagingPlanning.manualList,
  subscribedUserConfig: state => state.realTimeDisplay.subscribedUserConfig,
  showGroup: state => state.paramQuery.showGroup,
  geoJsonList: state => state.imagingPlanning.geoJsonList,
  resultList: state => state.imagingPlanning.resultList,
  resultListAuto: state => state.imagingPlanning.resultListAuto,
  satellite: state => state.commonState.satellite,
  satelliteInfo: state => state.commonState.satelliteInfo,
  selectedPkgNamesInTab: state => state.realTimeDisplay.selectedPkgNamesInTab,
  pageNameChartTabs: state => state.realTimeDisplay.pageNameChartTabs,
  activeTab: state => state.realTimeDisplay.activeTab,
  pkgArr: state => state.realTimeDisplay.pkgArr,
  tipShow: state => state.imagingPlanning.tipShow,
  planList: state => state.imagingPlanning.planList
}

export default getters
