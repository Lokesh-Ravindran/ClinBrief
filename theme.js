'use strict'
// Apply the preference before first paint. Form answers stay in memory.
;(() => {
  const key = 'clinbrief.theme'
  const root = document.documentElement
  let dark = false
  try { dark = localStorage.getItem(key) === 'dark' } catch {}
  root.dataset.theme = dark ? 'dark' : 'light'

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('themeSwitch')
    function update() {
      root.dataset.theme = dark ? 'dark' : 'light'
      toggle.setAttribute('aria-checked', String(dark))
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    }
    update()
    toggle.addEventListener('click', () => {
      dark = !dark
      update()
      try { localStorage.setItem(key, root.dataset.theme) } catch {}
    })
  })
})()
