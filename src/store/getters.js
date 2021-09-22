const getters = {
  targetTable: state => state.imagingPlanning.targetList,
  manualList: state => state.imagingPlanning.manualList,
  subscribedUserConfig: state => state.realTimeDisplay.subscribedUserConfig,
  showGroup: state => state.paramQuery.showGroup,
  geoJsonList: state => state.imagingPlanning.geoJsonList,
  resultList: state => state.imagingPlanning.resultList,
  resultListAuto: state => state.imagingPlanning.resultListAuto
}

export default getters
