import { useEffect, useState } from 'react'

// Temporary picker for comparing design options. Remove once one is chosen.
const THEMES = [['kraft', 'Kraft'], ['navy', 'Navy'], ['cream', 'Cream'], ['charcoal', 'Charcoal'], ['royal', 'Royal'], ['violet', 'Violet'], ['abyss', 'Abyss']]

function initialTheme() {
  const fromUrl = new URLSearchParams(window.location.search).get('theme')
  return fromUrl ?? window.localStorage.getItem('qmc-theme') ?? 'kraft'
}

export default function ThemePicker() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('qmc-theme', theme)
  }, [theme])
  return (
    <div className="theme-picker" role="group" aria-label="Design option">
      <span>Design</span>
      {THEMES.map(([id, label]) => (
        <button key={id} aria-pressed={theme === id} onClick={() => setTheme(id)}>{label}</button>
      ))}
    </div>
  )
}
