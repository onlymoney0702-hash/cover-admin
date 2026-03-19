import { useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Input, Select, Button, Toggle, Slider, ColorInput, NumberInput, TabBar, Divider, Grid } from '../ui'
import type { TextFieldConfig } from '../../types'

const FIELD_LABELS: Record<string, string> = {
  title: 'Заголовок (строка 1)',
  titleRed: 'Красная строка',
  subtitle: 'Подзаголовок',
  badge: 'Бейдж / Серия',
  caption: 'Доп. подпись',
}

const ALIGN_OPTIONS = ['left', 'center', 'right'] as const

export function Texts() {
  const { activeTemplate, updateTextField } = useStore()
  const fieldIds = Object.keys(activeTemplate.textFields)
  const [activeFieldId, setActiveFieldId] = useState(fieldIds[0] ?? 'title')
  const [activeTab, setActiveTab] = useState('content')

  const field: TextFieldConfig = activeTemplate.textFields[activeFieldId] ?? {
    enabled: true, label: '', defaultValue: '', maxChars: 60, maxWords: 10, maxLines: 3,
    autoWrap: true, autoShrink: true, uppercase: false,
    fontSize: 80, fontSizeMin: 40, fontSizeMax: 125, lineHeight: 1.1, letterSpacing: -1,
    blockWidth: 660, blockHeight: 400, x: 44, y: 145, align: 'left',
    color: '#ffffff', strokeColor: '#000000', strokeWidth: 0,
    shadowColor: 'rgba(0,0,0,0.8)', shadowBlur: 12, shadowOffsetX: 2, shadowOffsetY: 4,
    opacity: 1, rotation: 0, safeZone: true, fontFamily: 'Bluescreens', fontWeight: 'Bold Italic',
  }

  const set = (patch: Partial<TextFieldConfig>) => updateTextField(activeFieldId, patch)

  const TABS = [
    { id: 'content', label: 'Контент' },
    { id: 'typography', label: 'Типографика' },
    { id: 'position', label: 'Позиция' },
    { id: 'style', label: 'Стиль' },
  ]

  return (
    <div className="space-y-4">
      <SectionTitle sub="Настройки каждого текстового блока">Тексты</SectionTitle>

      {/* Field tabs */}
      <div className="flex gap-2 flex-wrap">
        {fieldIds.map((id) => (
          <button key={id} onClick={() => setActiveFieldId(id)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${activeFieldId === id ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-100'}`}>
            {FIELD_LABELS[id] ?? id}
          </button>
        ))}
      </div>

      {/* Enable/disable */}
      <Card className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-200">{FIELD_LABELS[activeFieldId] ?? activeFieldId}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Текстовый блок</p>
        </div>
        <Toggle checked={field.enabled} onChange={(v) => set({ enabled: v })} label={field.enabled ? 'Включён' : 'Выключен'} />
      </Card>

      <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* ── Content Tab ── */}
      {activeTab === 'content' && (
        <div className="space-y-4">
          <Card>
            <Label>Текст по умолчанию</Label>
            <Input value={field.defaultValue} onChange={(e) => set({ defaultValue: e.target.value })} placeholder="Значение по умолчанию" />
          </Card>

          <Grid cols={3}>
            <NumberInput label="Макс. символов" value={field.maxChars} onChange={(v) => set({ maxChars: v })} min={10} max={300} />
            <NumberInput label="Макс. слов" value={field.maxWords} onChange={(v) => set({ maxWords: v })} min={1} max={50} />
            <NumberInput label="Макс. строк" value={field.maxLines} onChange={(v) => set({ maxLines: v })} min={1} max={10} />
          </Grid>

          <Grid cols={3}>
            <div className="flex flex-col gap-2">
              <Label>Авто-перенос</Label>
              <Toggle checked={field.autoWrap} onChange={(v) => set({ autoWrap: v })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Авто-уменьшение</Label>
              <Toggle checked={field.autoShrink} onChange={(v) => set({ autoShrink: v })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label>UPPERCASE</Label>
              <Toggle checked={field.uppercase} onChange={(v) => set({ uppercase: v })} />
            </div>
          </Grid>

          <Card>
            <Label>Safe Zone</Label>
            <Toggle checked={field.safeZone} onChange={(v) => set({ safeZone: v })} label="Ограничить безопасной зоной" />
          </Card>
        </div>
      )}

      {/* ── Typography Tab ── */}
      {activeTab === 'typography' && (
        <div className="space-y-4">
          <Grid cols={2}>
            <Card>
              <Label>Семейство шрифта</Label>
              <Select value={field.fontFamily} onChange={(e) => set({ fontFamily: e.target.value })}>
                <option value="Bluescreens">Bluescreens</option>
                <option value="Inter">Inter</option>
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Impact">Impact</option>
              </Select>
            </Card>
            <Card>
              <Label>Начертание</Label>
              <Select value={field.fontWeight} onChange={(e) => set({ fontWeight: e.target.value })}>
                <option value="Thin">Thin</option>
                <option value="Light">Light</option>
                <option value="Regular">Regular</option>
                <option value="Bold">Bold</option>
                <option value="Bold Italic">Bold Italic</option>
                <option value="Black">Black</option>
                <option value="Black Italic">Black Italic</option>
              </Select>
            </Card>
          </Grid>

          <Card className="space-y-4">
            <Slider label="Размер шрифта" value={field.fontSize} min={10} max={200} onChange={(v) => set({ fontSize: v })} unit="pt" />
            <Slider label="Минимальный размер" value={field.fontSizeMin} min={8} max={100} onChange={(v) => set({ fontSizeMin: v })} unit="pt" />
            <Slider label="Максимальный размер" value={field.fontSizeMax} min={20} max={300} onChange={(v) => set({ fontSizeMax: v })} unit="pt" />
          </Card>

          <Card className="space-y-4">
            <Slider label="Межстрочное расстояние" value={field.lineHeight} min={0.5} max={3} step={0.05} onChange={(v) => set({ lineHeight: v })} />
            <Slider label="Межбуквенное" value={field.letterSpacing} min={-10} max={20} step={0.5} onChange={(v) => set({ letterSpacing: v })} unit="px" />
          </Card>

          <Card>
            <Label>Выравнивание текста</Label>
            <div className="flex gap-2 mt-1">
              {ALIGN_OPTIONS.map((a) => (
                <button key={a} onClick={() => set({ align: a })}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${field.align === a ? 'border-red-500 bg-red-600/10 text-red-400' : 'border-zinc-700 text-zinc-500 hover:text-zinc-300'}`}>
                  {a === 'left' ? 'Влево' : a === 'center' ? 'По центру' : 'Вправо'}
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── Position Tab ── */}
      {activeTab === 'position' && (
        <div className="space-y-4">
          <Grid cols={2}>
            <NumberInput label="X (px)" value={field.x} onChange={(v) => set({ x: v })} min={0} max={1280} />
            <NumberInput label="Y (px)" value={field.y} onChange={(v) => set({ y: v })} min={0} max={720} />
            <NumberInput label="Ширина блока" value={field.blockWidth} onChange={(v) => set({ blockWidth: v })} min={100} max={1280} unit="px" />
            <NumberInput label="Высота блока" value={field.blockHeight} onChange={(v) => set({ blockHeight: v })} min={40} max={720} unit="px" />
          </Grid>
          <Card>
            <Slider label="Поворот" value={field.rotation} min={-180} max={180} onChange={(v) => set({ rotation: v })} unit="°" />
          </Card>
        </div>
      )}

      {/* ── Style Tab ── */}
      {activeTab === 'style' && (
        <div className="space-y-4">
          <Grid cols={2}>
            <ColorInput label="Цвет текста" value={field.color} onChange={(v) => set({ color: v })} />
            <ColorInput label="Цвет обводки" value={field.strokeColor} onChange={(v) => set({ strokeColor: v })} />
          </Grid>

          <Card className="space-y-4">
            <Slider label="Толщина обводки" value={field.strokeWidth} min={0} max={20} onChange={(v) => set({ strokeWidth: v })} unit="px" />
            <Slider label="Прозрачность" value={field.opacity} min={0} max={1} step={0.01} onChange={(v) => set({ opacity: v })} />
          </Card>

          <Divider label="Тень" />
          <Card className="space-y-4">
            <ColorInput label="Цвет тени" value={field.shadowColor} onChange={(v) => set({ shadowColor: v })} />
            <Slider label="Размытие тени" value={field.shadowBlur} min={0} max={50} onChange={(v) => set({ shadowBlur: v })} unit="px" />
            <Grid cols={2}>
              <NumberInput label="Offset X" value={field.shadowOffsetX} onChange={(v) => set({ shadowOffsetX: v })} min={-20} max={20} />
              <NumberInput label="Offset Y" value={field.shadowOffsetY} onChange={(v) => set({ shadowOffsetY: v })} min={-20} max={20} />
            </Grid>
          </Card>
        </div>
      )}

      {/* Preview of current field */}
      {field.enabled && (
        <Card className="bg-zinc-950">
          <Label>Превью блока</Label>
          <div className="mt-2 p-4 bg-gradient-to-r from-zinc-900 to-zinc-800 rounded-lg min-h-16 flex items-center">
            <span style={{
              fontFamily: field.fontFamily,
              fontSize: Math.min(field.fontSize * 0.3, 48),
              color: field.color,
              fontStyle: field.fontWeight.includes('Italic') ? 'italic' : 'normal',
              fontWeight: field.fontWeight.includes('Bold') || field.fontWeight.includes('Black') ? 700 : 400,
              letterSpacing: field.letterSpacing * 0.3,
              lineHeight: field.lineHeight,
              textShadow: field.shadowBlur > 0 ? `${field.shadowOffsetX}px ${field.shadowOffsetY}px ${field.shadowBlur}px ${field.shadowColor}` : undefined,
              opacity: field.opacity,
              textTransform: field.uppercase ? 'uppercase' : 'none',
              WebkitTextStroke: field.strokeWidth > 0 ? `${field.strokeWidth * 0.3}px ${field.strokeColor}` : undefined,
            }}>
              {field.defaultValue || 'Пример текста'}
            </span>
          </div>
        </Card>
      )}

      <div className="flex gap-3">
        <Button variant="primary" onClick={() => set({})}>Применить изменения</Button>
        <Button variant="secondary">Сбросить к умолчанию</Button>
      </div>
    </div>
  )
}
