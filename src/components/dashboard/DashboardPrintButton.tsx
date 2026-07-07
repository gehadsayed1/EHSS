'use client'

import { useRef, useCallback, forwardRef, useImperativeHandle } from 'react'

import { Box, Button } from '@mui/material'
import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'

export interface DashboardPrintButtonHandle {
  print: () => Promise<void>
}

interface Props {
  children: React.ReactNode
  headerless?: boolean
}

function extractCSSVars(prefix: string): Record<string, string> {
  const styles = getComputedStyle(document.documentElement)
  const vars: Record<string, string> = {}

  for (let i = 0; i < styles.length; i++) {
    const name = styles[i]

    if (name.startsWith(prefix)) {
      vars[name] = styles.getPropertyValue(name).trim()
    }
  }

  return vars
}

const DashboardPrintButton = forwardRef<DashboardPrintButtonHandle, Props>(function DashboardPrintButton({ children, headerless }, ref) {
  const dictionary = useDictionary()
  const printLabel = dictionary?.shared?.Print || 'Print Dashboard'
  const contentRef = useRef<HTMLDivElement>(null)

  const handlePrint = useCallback(async () => {
    const content = contentRef.current

    if (!content) return

    try {
      // ── 0. Pre-wait for all images inside content to be loaded ────────────
      const imgElements = Array.from(content.querySelectorAll<HTMLImageElement>('img[src]'))

      await Promise.allSettled(
        imgElements.map(img => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve()

          return new Promise<void>(resolve => {
            img.onload = () => {
              img.setAttribute('width', String(img.naturalWidth))
              img.setAttribute('height', String(img.naturalHeight))
              resolve()
            }

            img.onerror = () => {
              resolve()
            }
          })
        })
      )

      // ── 1. Snapshot MUI Grid column spans from parent computed styles ──────
      const gridItems = content.querySelectorAll<HTMLElement>('.MuiGrid-root')

      gridItems.forEach(el => {
        const gc = getComputedStyle(el).gridColumn

        if (gc && gc !== 'auto') el.setAttribute('data-gc', gc)
      })

      const gcCSS = Array.from(new Set(
        Array.from(gridItems).map(el => el.getAttribute('data-gc')).filter(Boolean) as string[]
      ))
        .map(v => `[data-gc="${v}"]{grid-column:${v}!important}`)
        .join('')

      // ── 2. Resolve CSS-mask icons (ri-*) to inline SVG for iframe compat ──
      const resolvedHtml = (() => {
        const svgMap = new Map<string, string>()

        try {
          content.querySelectorAll<HTMLElement>('[class*="ri-"]').forEach(el => {
            const riClass = Array.from(el.classList).find(c => c.startsWith('ri-'))

            if (!riClass || svgMap.has(riClass)) return
            const svgValue = getComputedStyle(el).getPropertyValue('--svg').trim()

            if (svgValue && svgValue.startsWith('url(')) {
              svgMap.set(riClass, svgValue)
            }
          })
        } catch {
          // Icon resolution skipped — some icons may be invisible in print
        }

        const iconFixDiv = document.createElement('div')

        iconFixDiv.innerHTML = content.innerHTML
        iconFixDiv.querySelectorAll<HTMLElement>('[class*="ri-"]').forEach(el => {
          const riClass = Array.from(el.classList).find(c => c.startsWith('ri-'))

          if (!riClass) return
          const svgValue = svgMap.get(riClass)

          if (!svgValue) return
          const uriMatch = svgValue.match(/^url\("data:image\/svg\+xml,(.+?)"\)$/)

          if (!uriMatch) return
          const svgMarkup = decodeURIComponent(uriMatch[1])

          const origStyle = el.getAttribute('style') || ''
          let w = '1em', h = '1em', fill = 'currentColor'

          if (origStyle) {
            const styleObj: Record<string, string> = {}

            origStyle.split(';').forEach(s => {
              const sep = s.indexOf(':')

              if (sep > 0) {
                styleObj[s.slice(0, sep).trim().toLowerCase()] = s.slice(sep + 1).trim()
              }
            })
            if (styleObj['font-size']) { w = styleObj['font-size']; h = styleObj['font-size'] }
            if (styleObj['color']) fill = styleObj['color']
          }

          try {
            const parser = new DOMParser()
            const svgDoc = parser.parseFromString(svgMarkup, 'image/svg+xml')
            const parsedSvg = svgDoc.documentElement

            const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg')

            svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
            svgEl.setAttribute('viewBox', parsedSvg.getAttribute('viewBox') || '0 0 24 24')
            svgEl.setAttribute('width', w)
            svgEl.setAttribute('height', h)
            svgEl.style.cssText = `display:inline-block;vertical-align:middle;fill:${fill}`
            svgEl.innerHTML = parsedSvg.innerHTML
            el.parentNode?.replaceChild(svgEl, el)
          } catch {
            // Individual icon replacement failed — skip silently
          }
        })

        return iconFixDiv.innerHTML
      })()

      // ── 3. Flush any pending style injections before capturing ───────────
      await new Promise(resolve => requestAnimationFrame(resolve))

      // ── 4. Capture MUI theme variables ──────────────────────────────────
      const htmlEl = document.documentElement
      const dir = htmlEl.dir || 'ltr'
      const lang = htmlEl.lang || 'en'
      const muiScheme = htmlEl.getAttribute('data-mui-color-scheme') || ''

      const muiVars = Object.entries(extractCSSVars('--mui'))
        .map(([k, v]) => `${k}:${v}`)
        .join(';')

      const clonedStyles = Array.from(document.querySelectorAll('style'))
        .map(tag => tag.innerHTML)
        .join('\n')

      const date = new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      })

      // ── 5. Build iframe ─────────────────────────────────────────────────
      const iframe = document.createElement('iframe')

      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;border:none;'
      document.body.appendChild(iframe)

      const iframeDoc = iframe.contentDocument!

      iframeDoc.open()
      iframeDoc.write('<!DOCTYPE html><html><head></head><body></body></html>')
      iframeDoc.close()

      const root = iframeDoc.documentElement

      root.setAttribute('lang', lang)
      root.setAttribute('dir', dir)
      root.setAttribute('style', 'width:297mm;height:auto')
      if (muiScheme) root.setAttribute('data-mui-color-scheme', muiScheme)

      // ── 6. Inject all styles ────────────────────────────────────────────
      const styleEl = iframeDoc.createElement('style')

      styleEl.textContent = `
          :root{${muiVars}}
        ${clonedStyles}
        ${gcCSS}
        html,body,*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
        body{font-family:'Cairo','IBM Plex Sans Arabic',sans-serif;padding:0;margin:0;background:var(--mui-palette-background-default,#f3f2f7)}
        @page{size:A4 landscape;margin:10mm}
        .print-header{display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:2px solid var(--mui-palette-primary-main,#32475c);margin-bottom:24px}
        .print-header-left h2{margin:0;font-size:22px;font-weight:800;color:var(--mui-palette-primary-main,#32475c)}
        .print-header-right{text-align:right}
        .print-header-right h2{margin:0;font-size:20px;color:var(--mui-palette-primary-main,#32475c)}
        .print-header-right .print-date{font-size:13px;color:var(--mui-palette-text-secondary,#666);margin-top:4px}
        .print-footer{text-align:center;padding-top:16px;border-top:1px solid var(--mui-palette-divider,#e0e0e0);margin-top:32px;font-size:12px;color:var(--mui-palette-text-disabled,#999)}
        .no-print{display:none!important}
        nav,header,footer,.layout-nav,.navbar,.layout-footer,.customizer-toggle,.scroll-to-top,.MuiTabs-root,.MuiTab-root{display:none!important}
        .MuiCard-root{box-shadow:none!important;border:1px solid var(--mui-palette-divider,#e0e0e0)!important;break-inside:avoid}
        .MuiAvatar-root{width:96px!important;height:96px!important;border:1px solid var(--mui-palette-divider,#e0e0e0)!important;border-radius:50%!important}
        .MuiAvatar-root img,.MuiAvatar-img{width:100%!important;height:100%!important;object-fit:contain!important;max-width:100%!important}
        #pdf-root img{max-width:100%!important;height:auto!important}
        .MuiGrid-container>.MuiGrid-root{margin-bottom:16px}
        *{visibility:visible!important}
        img{max-width:100%!important;height:auto!important}
        [dir="rtl"] .print-header{flex-direction:row-reverse}
         [dir="rtl"] .print-header-right{text-align:left}
         svg text:not([fill^='#']){fill:#1a1a1a!important}
       `
       iframeDoc.head.appendChild(styleEl)

       const fontLink = iframeDoc.createElement('link')

       fontLink.rel = 'stylesheet'
       fontLink.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap'
       iframeDoc.head.appendChild(fontLink)

       // ── 6b. Override style (separate element to win cascade over cloned styles) ──
       const overrideEl = iframeDoc.createElement('style')

       overrideEl.textContent = `
         :root{
           --mui-mainColorChannels-light:0 0 0;
           --mui-mainColorChannels-dark:0 0 0;
           --mui-palette-text-primary:#000;
           --mui-palette-text-secondary:#333;
           --mui-palette-text-disabled:#555
         }
         svg text:not([fill^='#']){fill:#1a1a1a!important}
       `
       iframeDoc.head.appendChild(overrideEl)

      // ── 7. Build print document body ────────────────────────────────────
      if (!headerless) {
        const headerDiv = iframeDoc.createElement('div')

        headerDiv.className = 'print-header'
        headerDiv.innerHTML = `
          <div class="print-header-left"><h2>SSMS Dashboard Report</h2></div>
          <div class="print-header-right"><h2>SSMS</h2><div class="print-date">${date}</div></div>
        `
        iframeDoc.body.appendChild(headerDiv)
      }

      const dashboardArea = iframeDoc.createElement('div')

      dashboardArea.innerHTML = resolvedHtml
      iframeDoc.body.appendChild(dashboardArea)

      if (!headerless) {
        const footerDiv = iframeDoc.createElement('div')

        footerDiv.className = 'print-footer'
        footerDiv.textContent = `Generated by EHSS System on ${date}`
        iframeDoc.body.appendChild(footerDiv)
      }

      // ── 8. Clean up data attributes from parent DOM ──────────────────────
      gridItems.forEach(el => el.removeAttribute('data-gc'))

      // ── 9. Wait for iframe images to load, then print ───────────────────
      const iframeImages = Array.from(iframeDoc.querySelectorAll<HTMLImageElement>('img[src]'))

      await Promise.allSettled(
        iframeImages.map(img => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve()

          return new Promise<void>(resolve => {
            img.onload = () => resolve()
            img.onerror = () => resolve()
          })
        })
      )

      const fontReady = iframeDoc.fonts.ready
      const fallback = new Promise<void>(resolve => setTimeout(resolve, 2000))

      await Promise.race([fontReady, fallback])

      setTimeout(() => {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
        setTimeout(() => iframe.parentNode?.removeChild(iframe), 1000)
      }, 300)
    } catch (error) {
      console.error('Dashboard print failed:', error)
      const isRtl = document.documentElement.dir === 'rtl'

      toast.error(isRtl ? 'فشلت الطباعة. حاول مرة أخرى.' : 'Print failed. Please try again.')
    }
  }, [headerless])

  useImperativeHandle(ref, () => ({
    print: handlePrint
  }), [handlePrint])

  return (
    <Box>
      <Box className='no-print' sx={{ display: 'none' }}>
        <Button variant='outlined' startIcon={<i className='ri-printer-line' />} onClick={handlePrint}>
          {printLabel}
        </Button>
      </Box>
      <Box ref={contentRef}>
        {children}
      </Box>
    </Box>
  )
})

export default DashboardPrintButton
export { DashboardPrintButton as DashboardPrintButtonComponent }
