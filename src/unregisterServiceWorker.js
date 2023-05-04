export default {
  unregister () {
    if (process.env.NODE_ENV === 'production') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach(sw => sw.unregister())
        })
      }
    }
  }
}
