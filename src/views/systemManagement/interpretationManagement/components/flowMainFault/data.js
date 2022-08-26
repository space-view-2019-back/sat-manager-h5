import fun from 'utils/globalFunction'

export const createCondition = () => {
  let newItem = {
    id: fun.getSnowFlakeId(),
    type: 'condition',
    form: null,
    logic: '',
    isLast: true,
  }
  newItem.form = {
    paramCode: '',
    ruleType: '',
    paramSize: 0,
    resendCount: 1,
    values: [],
  }
  return newItem
}
export const createBranchCondition = () => {
  let newItem = {
    id: fun.getSnowFlakeId(),
    type: 'branch',
    form: null,
    logic: '',
    isLast: true,
    children: [],
  }
  newItem.children.push(createCondition())
  return newItem
}
export const createInstruction = () => {
  return {
    type: 'instruction',
    id: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    tempInstructionId: '',
    children: [],
  }
}
export const createGroup = () => {
  let newIns = createInstruction()
  let newGroup = {
    type: 'group',
    id: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    children: [],
  }
  newIns.parentId = newGroup.id
  newGroup.children.push(newIns)
  return newGroup
}
export const createBranch = () => {
  let newBranch = {
    type: 'branch',
    id: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    errorId: '',
    sort: 1,
    instructionId: '',
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    let newGroup = createGroup()
    newGroup.parentId = newBranch.id
    newBranch.children.push(newGroup)
  }
  return newBranch
}
