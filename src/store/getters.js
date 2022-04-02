const getters = {
  subscribedUserConfig: state => state.realTimeDisplay.subscribedUserConfig,
  showGroup: state => state.paramQuery.showGroup,
  satellite: state => state.commonState.satellite,
  satelliteInfo: state => state.commonState.satelliteInfo,
  selectedPkgNamesInTab: state => state.realTimeDisplay.selectedPkgNamesInTab,
  pageNameChartTabs: state => state.realTimeDisplay.pageNameChartTabs,
  activeTab: state => state.realTimeDisplay.activeTab,
  pkgArr: state => state.realTimeDisplay.pkgArr
}

export default getters
