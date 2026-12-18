const linkLanguage = new URLSearchParams(location.search).get('lang')
let preferredLanguage
let themeMode = 'auto'
try {
  const storedTheme = localStorage.getItem('samstack.theme')
  if (storedTheme === 'day' || storedTheme === 'night') themeMode = storedTheme
  preferredLanguage = localStorage.getItem('samstack.lang')
} catch {}
// Resolve before loading styles so night visitors never see a light first frame.
function currentTheme(now = new Date()) {
  if (themeMode !== 'auto') return themeMode
  const hour = now.getHours()
  return hour >= 6 && hour < 18 ? 'day' : 'night'
}
document.documentElement.dataset.theme = currentTheme()
const initialLanguage = ['zh', 'en'].includes(linkLanguage) ? linkLanguage : preferredLanguage
if (initialLanguage === 'en') document.documentElement.lang = 'en'
