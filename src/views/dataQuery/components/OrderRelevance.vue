<template>
  <div v-if="displayType === 'table'">
    <vxe-table
      border
      align="center"
      show-overflow
      ref="xTable1"
      height="680"
      :row-config="{ isHover: true, height: 100 }"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq" width="80" title="序号"></vxe-column>
      <vxe-column field="f1" title="所属星"></vxe-column>
      <vxe-column field="f2" title="入库时间"></vxe-column>
      <vxe-column field="f3" title="指令代号"></vxe-column>
      <vxe-column field="f4" title="指令名称"></vxe-column>
      <vxe-column field="f5" title="AC001_AIS报文总计数"></vxe-column>
      <vxe-column field="f6" title="AC002_AIS通道0报文计数"></vxe-column>
      <vxe-column field="f7" title="AC002_AIS通道0报文计数"></vxe-column>
      <vxe-column title="指令上注信息" align="left">
        <template #default="{ row }">
          <div>
            <div v-for="(item, index) in row.f8.split(' ')" :key="index">
              {{ item }},
            </div>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import { mapState } from "vuex";
export default {
  data() {
    return {};
  },
  mounted() {
    this.$nextTick(() => {
      const $table = this.$refs.xTable1;
      this.mockList(500).then((data) => {
        if ($table) {
          $table.loadData(data);
        }
      });
    });
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
    }),
  },
  methods: {
    mockList(size) {
      return new Promise((resolve) => {
        const list = [];
        for (let index = 0; index < size; index++) {
          list.push({
            f1: "云天/批次1/YT-1A",
            f2: "2022-11-22 15:00:00",
            f3: "A010",
            f4: "发射机A关",
            f5: "9124R(0x23A4)",
            f6: "9124R(0x23A4)",
            f7: "9124R(0x23A4)",
            f8: "AIS存储刷新模式前判完成 AIS存储刷新模式后判完成 AIS存储刷新模式上注状态",
          });
        }
        resolve(list);
      });
    },
  },
};
</script>

<style lang="less" scoped></style>
