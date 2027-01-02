import { useEffect, useRef, useState } from 'react'
import { plural } from '@skripta/ui'
import { AREAS, LESSONS, lessonById, shortTitle } from '../content'
import type { Area } from '../content/types'

/** Dropdown with checkboxes: any number of lessons, none = all. Only lessons of `areas` are offered. */
export function LessonMenu({ value, areas, onChange }: { value: string[]; areas: Area[]; onChange: (lessons: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      root.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const toggle = (id: string) => onChange(LESSONS.map((l) => l.id).filter((x) => (x === id ? !value.includes(x) : value.includes(x))))
  const label = !value.length ? 'Všechny' : value.length === 1 ? shortTitle(lessonById.get(value[0]!)!.title) : plural(value.length, ['lekce', 'lekce', 'lekcí'])
  return (
    <div className="sk-sel pp-menu" ref={root}>
      <span id="pp-menu-l">Lekce</span>
      <button type="button" className="pp-menu-b" aria-expanded={open} aria-labelledby="pp-menu-l pp-menu-v" onClick={() => setOpen(!open)}>
        <span id="pp-menu-v">{label}</span>
      </button>
      {open && (
        <div className="sk-pop pp-menu-p" role="group" aria-label="Lekce, jde jich vybrat víc">
          <label>
            <input type="checkbox" checked={!value.length} onChange={() => onChange([])} /> Všechny
          </label>
          {AREAS.filter((a) => !areas.length || areas.includes(a.id)).map((a) => (
            <div key={a.id} role="group" aria-label={a.label}>
              <p>{a.label}</p>
              {LESSONS.filter((l) => l.area === a.id).map((l) => (
                <label key={l.id}>
                  <input type="checkbox" checked={value.includes(l.id)} onChange={() => toggle(l.id)} /> {shortTitle(l.title)}
                </label>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
