export const treeData = {
  id: 1001,
  type: 'branch',
  data: '分支1001',
  logic: '',
  isLast: true,
  children: [
    {
      id: 10011,
      type: 'condition',
      data: '条件10011',
      logic: 'and',
      isLast: false,
    },
    {
      id: 10012,
      type: 'branch',
      data: '分支10023',
      logic: 'or',
      isLast: false,
      children: [
        {
          id: 100121,
          type: 'condition',
          data: '条件100121',
          logic: 'and',
          isLast: false,
        },
        {
          id: 100122,
          type: 'condition',
          data: '条件100122',
          logic: 'and / or',
          isLast: true,
        },
      ],
    },
    {
      id: 10013,
      type: 'branch',
      data: '分支10013',
      logic: 'and/or',
      isLast: true,
      children: [
        {
          id: 100131,
          type: 'condition',
          data: '条件100131',
          logic: 'and',
          isLast: false,
        },
        {
          id: 100132,
          type: 'condition',
          data: '条件100132',
          logic: 'and / or',
          isLast: true,
        },
      ],
    },
    // {
    //   id: 10014,
    //   type: 'branch',
    //   data: '分支10013',
    //   logic: 'and/or',
    //   isLast: true,
    //   children: [
    //     {
    //       //oldBranch
    //     },
    //     {
    //       // newCondition
    //     }
    //   ]
    // }
  ],
}
