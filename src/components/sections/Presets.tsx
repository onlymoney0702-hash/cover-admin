import { useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Input, Textarea, Button, Badge, EmptyState, Grid, Slider, ColorInput } from '../ui'
import type { Preset } from '../../types'
import { Plus, Trash2, Check } from 'lucide-react'

const uid = () => Math.random().toString(36).slice(2)

export function Presets() {
  const { presets, addPreset, updatePreset, deletePreset, applyPreset, currentPresetId } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState<{ name: string; description: string; saturation: number; contrast: number; brightness: number; vignette: number; glow: number; grain: number; stylePreset: string }>({ name: '', description: '', saturation: 0, contrast: 0, brightness: 0, vignette: 30, glow: 0, grain: 0, stylePreset: 'premium' })

  const handleCreate = () => {
    if (!form.name.trim()) return
    const preset: Preset = {
      id: uid(),
      name: form.name,
      description: form.description,
      visualStyle: {
        saturation: form.saturation,
        contrast: form.contrast,
        brightness: form.brightness,
        vignette: form.vignette,
        glow: form.glow,
        grain: form.grain,
      },
      createdAt: new Date().toISOString(),
    }
    addPreset(preset)
    setShowCreate(false)
    setForm({ name: '', description: '', saturation: 0, contrast: 0, brightness: 0, vignette: 30, glow: 0, grain: 0, stylePreset: 'premium' })
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Быстрая смена стиля без изменения структуры">Пресеты</SectionTitle>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2">
          <Plus size={14} /> Создать пресет
        </Button>
      </div>

      {/* Create form */}
      {showCreate && (
        <Card>
          <p className="text-sm font-medium text-zinc-200 mb-4">Новый пресет</p>
          <Grid cols={2}>
            <div>
              <Label>Название</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Например: Тёмный летний" />
            </div>
            <div>
              <Label>Описание</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Краткое описание..." />
            </div>
          </Grid>
          <div className="space-y-3 mt-4">
            <Slider label="Яркость" value={form.brightness} min={-100} max={100} onChange={(v) => setForm({ ...form, brightness: v })} unit="%" />
            <Slider label="Контраст" value={form.contrast} min={-100} max={100} onChange={(v) => setForm({ ...form, contrast: v })} unit="%" />
            <Slider label="Насыщенность" value={form.saturation} min={-100} max={100} onChange={(v) => setForm({ ...form, saturation: v })} unit="%" />
            <Slider label="Виньетка" value={form.vignette} min={0} max={100} onChange={(v) => setForm({ ...form, vignette: v })} unit="%" />
            <Slider label="Glow" value={form.glow} min={0} max={100} onChange={(v) => setForm({ ...form, glow: v })} unit="%" />
            <Slider label="Grain" value={form.grain} min={0} max={100} onChange={(v) => setForm({ ...form, grain: v })} unit="%" />
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="primary" onClick={handleCreate}>Создать</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Отмена</Button>
          </div>
        </Card>
      )}

      {/* Presets grid */}
      {presets.length === 0 ? (
        <EmptyState icon={<>🎨</>} title="Нет пресетов" />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {presets.map((p) => {
            const isActive = currentPresetId === p.id
            return (
              <Card key={p.id} className={`transition-all ${isActive ? 'border-red-500/50' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-zinc-200">{p.name}</p>
                      {isActive && <Badge color="red">Активен</Badge>}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">{p.description}</p>
                  </div>
                  <button onClick={() => deletePreset(p.id)} className="text-zinc-700 hover:text-red-400 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Mini visual params */}
                {p.visualStyle && (
                  <div className="space-y-1.5 mb-3">
                    {Object.entries(p.visualStyle).filter(([k]) => k !== 'stylePreset' && typeof p.visualStyle![k as keyof typeof p.visualStyle] === 'number').map(([k, v]) => (
                      <div key={k} className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-600 w-24">{k}</span>
                        <div className="flex-1 h-1 bg-zinc-800 rounded-full">
                          <div className="h-full bg-zinc-600 rounded-full" style={{ width: `${Math.abs((v as number) / 100) * 100}%`, background: (v as number) > 0 ? '#ef4444' : '#3b82f6' }} />
                        </div>
                        <span className="text-[10px] text-zinc-500 font-mono w-8 text-right">{v as number}</span>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  variant={isActive ? 'primary' : 'outline'}
                  size="sm"
                  className="w-full flex items-center justify-center gap-2"
                  onClick={() => applyPreset(p.id)}
                >
                  {isActive ? <><Check size={12} /> Применён</> : 'Применить'}
                </Button>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
