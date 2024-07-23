import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
import { circle } from '@turf/turf'

export default {
  /**
   * 地面站可见性分析接口
   @param satelliteId 卫星id
   * @param stations 地面站List
   * @param startTime 可见性分析开始时间
   * @param endTime 可见性分析结束时间
   */
  analyseStationVisibility(satelliteId, stations, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseStationVisibility`,
      {
        satelliteId,
        stations: stations,
        startTime: startTime,
        endTime: endTime,
      }
    )
  },
  /**
   * 精确分析区域目标可见性分析接口
   */
  analyseAreaVisibility(
    satelliteId,
    yawAngle,
    target,
    scheduledStartTime,
    scheduledEndTime
  ) {
    let geometry = target.geometry
    if (geometry.type === 'Point') {
      /* 将Point视为半径为10m的圆形区域处理 */
      target = JSON.stringify(
        circle([geometry.coordinates[0], geometry.coordinates[1]], 10 / 1000, {
          steps: 64,
          units: 'kilometers',
        })
      )
    } else {
      // 其余类型直接转JSON字符串
      target = JSON.stringify(target)
    }

    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseAreaVisibility`,
      {
        satelliteId,
        yawAngle,
        target,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
  /**
   * 范围分析区域目标可见性分析接口（批量）
   */
  analyseAllYawAngleVisibilityBatch(conditions) {
    conditions.forEach((condition) => {
      let target = condition.target
      let geometry = target.geometry
      if (geometry && geometry.type === 'Point') {
        /* 将Point视为半径为10m的圆形区域处理 */
        condition.target = JSON.stringify(
          circle([geometry.coordinates[0], geometry.coordinates[1]], 10 / 1000, {
            steps: 64,
            units: 'kilometers',
          })
        )
      } else {
        // 其余类型直接转JSON字符串
        condition.target = JSON.stringify(target)
      }
    })
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseAllYawAngleVisibilityBatch`,
      conditions
    )
  },
  /**
   * 获取某时间段内卫星视场轨迹
   */
  analyseFovTrack(satelliteId, yawAngle, scheduledStartTime, scheduledEndTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseFovTrack`,
      {
        satelliteId,
        yawAngle,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
  /**
   * 分析卫星对某区域的可见侧摆角范围
   */
  analyseYawAngleRange(satelliteId, target, scheduledStartTime, scheduledEndTime) {
    let geometry = target.geometry
    if (geometry.type === 'Point') {
      /* 将Point视为半径为10m的圆形区域处理 */
      target = JSON.stringify(
        circle([geometry.coordinates[0], geometry.coordinates[1]], 10 / 1000, {
          steps: 64,
          units: 'kilometers',
        })
      )
    } else {
      // 其余类型直接转JSON字符串
      target = JSON.stringify(target)
    }

    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseYawAngleRange `,
      {
        satelliteId,
        target,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
}
