const prefix = 'guining:v2:'

export const gameStorage = {
  getItem(key) {
    return window.localStorage.getItem(prefix + key)
  },
  setItem(key, value) {
    window.localStorage.setItem(prefix + key, value)
  },
  clear() {
    Object.keys(window.localStorage)
      .filter(key => key.startsWith(prefix))
      .forEach(key => window.localStorage.removeItem(key))
  },
}
