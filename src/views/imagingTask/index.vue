<template>
  <div class="imaging-task-container">
    <EarthView />
    <TargetSelectAnalysis />
  </div>
</template>

<script>
import EarthView from './components/EarthView.vue'
import TargetSelectAnalysis from './components/TargetSelectAnalysis.vue'
export default {
  components: {
    EarthView,
    TargetSelectAnalysis,
  },
  data() {
    return {}
  },
  methods: {
    onOpen() {
      this.$store.commit('sidebar/OPERATE_SIDEBAR', true)
    },
    onExit() {
      this.$store.commit('sidebar/OPERATE_SIDEBAR', false)
    },
  },
  mounted() {
    this.onOpen()
  },
  beforeDestroy() {
    this.onExit()
  },
}
</script>

<style lang="scss" scoped>
.imaging-task-container {
  position: relative;
  width: 100%;
  height: 100% !important;
  :deep(.vxe-table) {
    color: #fff;
    .vxe-checkbox--icon {
      &::before {
        content: '';
        display: inline-block;
        width: 14px;
        height: 14px;
        background-size: contain;
        background-repeat: no-repeat;
        vertical-align: middle;
        background-image: url('~@/assets/images/bigScreen/no-check.png');
      }
    }
    .is--checked {
      .vxe-checkbox--icon::before {
        background-image: url('~@/assets/images/bigScreen/checked.png');
      }
    }
    .is--indeterminate {
      .vxe-checkbox--icon::before {
        background-image: url('~@/assets/images/bigScreen/check-indeterminate.png');
      }
    }
    .vxe-table--render-wrapper {
      background: transparent !important;
    }
    .vxe-table--header-wrapper {
      background: transparent !important;
      .vxe-table--header {
        border-color: #203737;
      }
    }
    .vxe-table--body-wrapper {
      background: transparent !important;
      .row--hover {
        background: rgba($color: #000, $alpha: 0.2);
      }
      .vxe-table--body {
        background: transparent !important;
        .vxe-input {
          .vxe-input--inner {
            background: #1c1c1d;
            border-color: lighten(#1c1c1d, 10%);
            color: #fff;
          }
        }
      }
    }
    .vxe-cell--title,
    .vxe-cell--label {
      font-size: 12px;
      color: #c7c5c5;
    }
    .el-button {
      color: #fff;
    }
  }
}
</style>

<style lang="scss" scoped>
.def-info {
  color: #c9c9c9 !important;
  margin: 2px 4px !important;
  &:hover {
    color: lighten(#c9c9c9, 10%) !important;
  }
}
.def-default {
  color: #f57136 !important;
  margin: 2px 4px !important;

  &:hover {
    color: lighten(#f57136, 10%) !important;
  }
}
.def-primary {
  color: #6dffe9 !important;
  margin: 2px 4px !important;
  &:hover {
    color: lighten(#6dffe9, 10%) !important;
  }
}
.el-select-dropdown,
.el-popover {
  background: #414141 !important;
  border: 1px solid #333;
  .el-popconfirm {
    .el-popconfirm__main {
      color: #fff;
    }
    .el-popconfirm__action {
      .el-button {
        &:nth-child(1) {
          color: #fff;
        }
        &:nth-child(2) {
          color: #6dffe9;
          background: none;
          border: none;
          margin-left: 0;
        }
      }
    }
  }
  .popper__arrow {
    border-bottom-color: #414141 !important;
    border-top-color: #414141 !important;

    &::after {
      border-bottom-color: #414141 !important;
      border-top-color: #414141 !important;
    }
  }
  .el-select-dropdown__item {
    color: #c7c5c5;
    background: #333;
    &.selected {
      color: #fff;
      background: #222;
    }
    &.hover {
      background: #222;
    }
  }
  &.is-multiple .el-select-dropdown__item.selected.hover {
    background-color: #222;
  }
  &.is-multiple .el-select-dropdown__item.selected {
    color: #fff;
    background-color: #222;
  }
}
.vxe-table {
  .vxe-table--body-wrapper {
    background: transparent;
    .row--hover {
      background: rgba($color: #fff, $alpha: 0.1);
    }
    .vxe-table--body {
      background: transparent;
      .vxe-input {
        .vxe-input--inner {
          background: #1c1c1d;
          border-color: lighten(#1c1c1d, 10%);
          color: #fff;
        }
      }
    }
  }
  /* vxe-table滚动条 */
  .vxe-table--body-wrapper {
    &::-webkit-scrollbar {
      display: block !important;
      width: 6px !important;
      height: 6px !important;
      border-radius: 3px !important;
      background: #111 !important;
    }
    &::-webkit-scrollbar-track {
      -webkit-box-shadow: unset !important;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 3px !important;
      background-color: #616161 !important;
    }
    &::-webkit-scrollbar-corner {
      background: #616161 !important;
    }
  }
}

.el-input-dark {
  border: none;
  .el-input__inner {
    border: none;
    color: #fff;
    font-size: 12px;
    background-color: #1d1d1d;
    border-color: #969899 !important;
    &[readonly='readonly'] {
      color: #b2b2b2;
      background-color: #333;
    }
    &:hover {
      border-color: lighten(#969899, 10%) !important;
    }
    &::placeholder {
      color: #777;
    }
  }
}
.el-select-dark {
  position: relative;
  &.el-select--small {
    height: 32px !important;
    .el-input {
      height: 100%;
      .el-input__suffix {
        top: 4px;
      }
    }
  }
  .el-tag {
    color: #c7c5c5;
    position: relative;
    top: 4px;
    background: #333;
    border: none;
    .el-tag__close {
      background-color: transparent;
      color: #c7c5c5;
    }
  }
  border: none;
  .el-input__inner {
    border: none;
    color: #fff;
    font-size: 12px;
    background-color: #1d1d1d;
    border-color: #969899 !important;
    &:hover {
      border-color: lighten(#969899, 10%) !important;
    }
    &::placeholder {
      color: #777;
    }
  }
}
.el-input__suffix-inner {
  display: flex;
  align-items: center;
}
.tool-box-tooltip {
  padding: 4px;
  background-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
  &[x-placement^='top'] .popper__arrow {
    border-top-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    &::after {
      border-top-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    }
  }
  &[x-placement^='bottom'] .popper__arrow {
    border-bottom-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    &::after {
      border-bottom-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    }
  }
  &[x-placement^='right'] .popper__arrow {
    border-right-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    &::after {
      border-right-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    }
  }
  &[x-placement^='left'] .popper__arrow {
    border-left-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    &::after {
      border-left-color: rgba($color: #1c1c1c, $alpha: 0.7) !important;
    }
  }
}
.el-date-picker-dark {
  width: 100% !important;
  background: #1d1d1d;
  border: none;
  &.el-date-editor-readonly {
    background-color: #333;
    .el-range-separator {
      color: #b2b2b2;
    }
    .el-range-input {
      color: #b2b2b2;
      background-color: #333;
    }
  }
  .el-range-separator {
    color: #fff;
  }
  .el-range-input,
  .el-input__inner {
    background: #1d1d1d;
    color: #fff;
    border: none;
  }
}
.el-date-picker-hidden-icon {
  .el-input__inner {
    padding: 18px 50px 18px 10px;
  }
  .el-input__prefix,
  .el-input__suffix {
    display: none;
  }
}
.time-popover-date-picker-dark {
  border: 8px solid rgba($color: #1c1c1d, $alpha: 0.7);
  background: rgba(28, 28, 29, 0.91);
  .el-picker-panel__sidebar {
    background: transparent;
    border-color: #4f4f4f;
    .el-picker-panel__shortcut {
      color: #fff;
    }
  }
  .el-picker-panel__body {
    .el-date-range-picker__time-header,
    .el-date-picker__time-header {
      border: none;
      .el-input__inner {
        border: none;
        background: #4f4f4f;
        color: #fff;
        font-size: 12px;
        &::placeholder {
          color: #a8abb2;
        }
      }
    }
    .el-date-range-picker__content {
      &.is-left {
        border: none;
      }
      th {
        color: #fff;
        border-color: #4f4f4f;
      }
      .el-date-range-picker__header {
        color: #fff;
      }
      .prev-month,
      .next-month {
        color: #c0c4cc;
      }
      .available {
        color: #fff;
      }
      .start-date,
      .end-date {
        span {
          color: #212222;
          background: #6dffe9;
        }
      }
      .in-range {
        div {
          background: #4f4f4f;
        }
      }
      .today {
        span {
          color: #fff;
          border-radius: 50%;
          background: #203737;
        }
      }
    }
    .el-picker-panel__content {
      .available {
        color: #fff;
      }
      .current {
        span {
          border-radius: 50%;
          color: #212222;
          background: #6dffe9;
        }
      }
      .today {
        span {
          color: #fff;
          border-radius: 50%;
          background: #203737;
        }
      }
    }
  }
  .el-picker-panel__footer {
    background: transparent;
    border: none;
    .el-button--text {
      color: #8e8f92;
    }
    .el-button--default {
      border: none;
      color: #6dffe9;
      background: transparent;
    }
    .is-disabled {
      color: lighten(#6dffe9, 10%);
    }
  }
  .popper__arrow {
    display: none;
  }
  .el-time-panel {
    background: #262627;
    border: none;
    .el-time-spinner__item {
      color: #fff;
      &:hover {
        background: darken(#262627, 10%);
      }
      &.avtive {
        font-weight: bold;
      }
    }
    .cancel {
      color: #8e8f92;
    }
    .confirm {
      color: #6dffe9;
    }
  }
}
</style>
