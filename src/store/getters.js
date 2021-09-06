const getters = {
  targetTable: state => state.imagingPlanning.targetList,
  manualList: state => state.imagingPlanning.manualList,
  subscribedUserConfig: state => state.realTimeDisplay.subscribedUserConfig,
  showGroup: state => state.paramQuery.showGroup
}

export default getters
