export default {
  data () {
    return {}
  },
  methods: {},
  computed: {
    auth: () => {
      return (code, route, satellite) => {
        if (!route) return false
        let {
          satelliteRelated,
          resourceCodeMap
        } = route.meta
        if (satelliteRelated) {
          if (!satellite) {
            return false
          }
          return Boolean(resourceCodeMap[`${satellite.id}_${code}`])
        } else {
          return Boolean(resourceCodeMap[`${code}`])
        }
      }
    }
  }
}
