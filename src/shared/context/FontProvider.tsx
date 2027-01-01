import { createContext, useContext, useEffect, useState } from 'react'
import { fonts } from '@/shared/config/fonts'
import { getCookie, setCookie, removeCookie } from '@/shared/lib/cookies'

type Font = (typeof fonts)[number]

const FONT_COOKIE_NAME = 'font'
const FONT_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

type FontContextType = {
  font: Font
  setFont: (font: Font) => void
  resetFont: () => void
}

// Inter is linked in index.html; the others load only when picked in the settings.
const FONT_STYLESHEET: Partial<Record<Font, string>> = {
  manrope: 'Manrope:wght@400;500;600;700',
  poppins: 'Poppins:wght@300;400;500;600;700',
  roboto: 'Roboto:wght@300;400;500;700',
  jetbrains: 'JetBrains+Mono:wght@300;400;500;600;700',
}

function loadFont(font: Font) {
  const family = FONT_STYLESHEET[font]
  if (!family || document.querySelector(`link[data-font="${font}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${family}&display=swap`
  link.dataset.font = font
  document.head.appendChild(link)
}

const FontContext = createContext<FontContextType | null>(null)

export function FontProvider({ children }: { children: React.ReactNode }) {
  const [font, _setFont] = useState<Font>(() => {
    const savedFont = getCookie(FONT_COOKIE_NAME)
    return fonts.includes(savedFont as Font) ? (savedFont as Font) : fonts[0]
  })

  useEffect(() => {
    const applyFont = (font: string) => {
      const root = document.documentElement

      root.classList.forEach((cls) => {
        if (cls.startsWith('font-')) root.classList.remove(cls)
      })
      root.classList.add(`font-${font}`)
      root.style.setProperty("--font-sans", `var(--font-${font})`);
      root.style.setProperty("--default-font-family", `var(--font-${font})`);
    }

    loadFont(font)
    applyFont(font)
  }, [font])

  const setFont = (font: Font) => {
    setCookie(FONT_COOKIE_NAME, font, FONT_COOKIE_MAX_AGE)
    _setFont(font)
  }

  const resetFont = () => {
    removeCookie(FONT_COOKIE_NAME)
    _setFont(fonts[0])
  }

  return (
    <FontContext value={{ font, setFont, resetFont }}>{children}</FontContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useFont = () => {
  const context = useContext(FontContext)
  if (!context) {
    throw new Error('useFont must be used within a FontProvider')
  }
  return context
}