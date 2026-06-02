import { onMounted, onUnmounted } from 'vue'

export function useContentProtection() {
  let devtoolsInterval: ReturnType<typeof setInterval> | null = null

  const blockContext = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    return false
  }

  const blockKeys = (e: KeyboardEvent) => {
    const ctrl = e.ctrlKey || e.metaKey
    const shift = e.shiftKey
    const key = e.key?.toUpperCase()

    if (e.key === 'F12') { e.preventDefault(); e.stopPropagation(); return false }
    if (e.key === 'PrintScreen') { e.preventDefault(); e.stopPropagation(); return false }

    if (ctrl && shift && ['I', 'J', 'C', 'K', 'E', 'M', 'L'].includes(key)) {
      e.preventDefault(); e.stopPropagation(); return false
    }
    if (ctrl && !shift && ['U', 'S', 'P'].includes(key)) {
      e.preventDefault(); e.stopPropagation(); return false
    }
    if (ctrl && !shift && key === 'A') {
      const tag = (e.target as HTMLElement)?.tagName
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        e.preventDefault(); e.stopPropagation(); return false
      }
    }
  }

  const detectDevtools = () => {
    const threshold = 170
    const widthOpen = window.outerWidth - window.innerWidth > threshold
    const heightOpen = window.outerHeight - window.innerHeight > threshold
    const isOpen = widthOpen || heightOpen

    const playerEl = document.querySelector<HTMLElement>('.vp-iframe-wrap')
    if (playerEl) {
      playerEl.style.filter = isOpen ? 'blur(25px)' : ''
      const notice = document.getElementById('__vp_devtools_notice__')
      if (isOpen && !notice) {
        const el = document.createElement('div')
        el.id = '__vp_devtools_notice__'
        el.style.cssText = [
          'position:absolute', 'inset:0', 'z-index:9999',
          'display:flex', 'align-items:center', 'justify-content:center',
          'background:rgba(0,0,0,0.85)', 'color:#ff4444',
          'font-size:1rem', 'font-weight:700', 'text-align:center',
          'padding:20px', 'pointer-events:none',
        ].join(';')
        el.textContent = 'Content protected. Please close Developer Tools.'
        playerEl.style.position = 'relative'
        playerEl.appendChild(el)
      } else if (!isOpen && notice) {
        notice.remove()
      }
    }
  }

  onMounted(() => {
    document.addEventListener('contextmenu', blockContext, true)
    document.addEventListener('keydown', blockKeys, true)
    devtoolsInterval = setInterval(detectDevtools, 800)
  })

  onUnmounted(() => {
    document.removeEventListener('contextmenu', blockContext, true)
    document.removeEventListener('keydown', blockKeys, true)
    if (devtoolsInterval) clearInterval(devtoolsInterval)
  })
}
