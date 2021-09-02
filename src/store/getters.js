const getters = {
  targetTable: state => state.imagingPlanning.targetList,
  manualList: state => state.imagingPlanning.manualList,
  subscribedUserConfig: state => state.realTimeDisplay.subscribedUserConfig
}

export default getters
