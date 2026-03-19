import { useRef, useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Input, Select, Button, Divider, Grid } from '../ui'
import { Upload, Check } from 'lucide-react'

interface FontEntry { name: string; file?: File; url?: string; weights: string[] }

const BUILTIN_FONTS: FontEntry[] = [
  { name: 'Bluescreens', weights: ['Thin', 'Light', 'Regular', 'Bold', 'Bold Italic', 'Black', 'Black Italic', 'Rough Bold', 'Round Bold'] },
  { name: 'Inter', weights: ['Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold'] },
  { name: 'Impact', weights: ['Regular'] },
  { name: 'Arial', weights: ['Regular', 'Bold', 'Italic'] },
]

const STYLE_PRESETS = [
  { name: 'FINAL PROMPT', title: 'Bluescreens Bold Italic', subtitle: 'Bluescreens Regular', badge: 'Bluescreens Bold' },
  { name: 'Минималист', title: 'Inter ExtraBold', subtitle: 'Inter Regular', badge: 'Inter SemiBold' },
  { name: 'Impact-стиль', title: 'Impact Regular', subtitle: 'Arial Bold', badge: 'Arial Bold' },
]

export function Fonts() {
  const { activeTemplate, updateTextField } = useStore()
  const [customFonts, setCustomFonts] = useState<FontEntry[]>([])
  const [previewText, setPreviewText] = useState('ПОЧЕМУ ОН УХОДИТ')
  const fileRef = useRef<HTMLInputElement>(null)

  const allFonts = [...BUILTIN_FONTS, ...customFonts]

  const handleFontUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      const name = file.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/{TypeType}\s*/i, '')
      const url = URL.createObjectURL(file)
      const style = document.createElement('style')
      style.textContent = `@font-face { font-family: "${name}"; src: url("${url}"); }`
      document.head.appendChild(style)
      setCustomFonts((prev) => {
        const existing = prev.findIndex((f) => f.name.startsWith(name.split(' ')[0]))
        if (existing >= 0) {
          const updated = [...prev]
          updated[existing] = { ...updated[existing], weights: [...updated[existing].weights, name] }
          return updated
        }
        return [...prev, { name, file, url, weights: [name] }]
      })
    })
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Управление шрифтами и пресетами">Шрифты</SectionTitle>

      {/* Upload */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <Label>Загрузить кастомный шрифт</Label>
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2">
            <Upload size={13} /> Загрузить .ttf / .otf
          </Button>
        </div>
        <input ref={fileRef} type="file" accept=".ttf,.otf,.woff,.woff2" multiple className="hidden" onChange={handleFontUpload} />
        {customFonts.length > 0 ? (
          <div className="space-y-2">
            {customFonts.map((f) => (
              <div key={f.name} className="flex items-center gap-3 p-2 bg-zinc-800 rounded-lg">
                <Check size={13} className="text-green-500" />
                <span className="text-xs text-zinc-300">{f.name}</span>
                <span className="text-[10px] text-zinc-600 ml-auto">{f.weights.length} начертаний</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-600">Файлы Bluescreens уже зарегистрированы в системе</p>
        )}
      </Card>

      {/* Font preview */}
      <Card>
        <Label>Текст для превью</Label>
        <Input value={previewText} onChange={(e) => setPreviewText(e.target.value)} className="mb-4" />
        <div className="space-y-3">
          {allFonts.map((font) => (
            <div key={font.name} className="p-3 bg-zinc-800 rounded-lg">
              <p className="text-[10px] text-zinc-500 mb-1">{font.name}</p>
              <div className="space-y-1">
                {font.weights.slice(0, 4).map((w) => (
                  <div key={w} style={{ fontFamily: font.name, fontWeight: w.includes('Bold') || w.includes('Black') ? 700 : 400, fontStyle: w.includes('Italic') ? 'italic' : 'normal', fontSize: 20, color: '#fff' }}>
                    {previewText}
                    <span className="text-xs text-zinc-600 ml-2 font-sans">{w}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Divider label="Назначение шрифтов по полям" />

      {/* Per-field font assignment */}
      <Grid cols={1}>
        {Object.entries(activeTemplate.textFields).map(([id, field]) => (
          <Card key={id}>
            <div className="flex items-center justify-between mb-2">
              <Label className="mb-0">{field.label || id}</Label>
              <span className="text-[10px] text-zinc-600">{field.fontFamily} {field.fontWeight}</span>
            </div>
            <Grid cols={2}>
              <div>
                <Label>Семейство</Label>
                <Select value={field.fontFamily} onChange={(e) => updateTextField(id, { fontFamily: e.target.value })}>
                  {allFonts.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
                </Select>
              </div>
              <div>
                <Label>Начертание</Label>
                <Select value={field.fontWeight} onChange={(e) => updateTextField(id, { fontWeight: e.target.value })}>
                  {(allFonts.find((f) => f.name === field.fontFamily)?.weights ?? ['Regular', 'Bold', 'Bold Italic']).map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </Select>
              </div>
            </Grid>
            {/* Mini preview */}
            <div className="mt-2 p-2 bg-zinc-950 rounded flex items-center" style={{ minHeight: 36 }}>
              <span style={{ fontFamily: field.fontFamily, fontWeight: field.fontWeight.includes('Bold') || field.fontWeight.includes('Black') ? 700 : 400, fontStyle: field.fontWeight.includes('Italic') ? 'italic' : 'normal', fontSize: 18, color: field.color || '#fff' }}>
                {field.defaultValue || previewText}
              </span>
            </div>
          </Card>
        ))}
      </Grid>

      <Divider label="Пресеты шрифтов" />

      <div className="grid grid-cols-3 gap-3">
        {STYLE_PRESETS.map((p) => (
          <Card key={p.name} className="cursor-pointer hover:border-zinc-600 transition-colors">
            <p className="text-xs font-medium text-zinc-200 mb-2">{p.name}</p>
            <div className="space-y-1 text-[10px] text-zinc-500">
              <div>Title: {p.title}</div>
              <div>Sub: {p.subtitle}</div>
              <div>Badge: {p.badge}</div>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-3">Применить</Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
