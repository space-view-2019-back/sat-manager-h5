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
  pageNameTabs: state => state.realTimeDisplay.pageNameTabs,
  pageNameChartTabs: state => state.realTimeDisplay.pageNameChartTabs,
  activeTab: state => state.realTimeDisplay.activeTab
}

export default getters
