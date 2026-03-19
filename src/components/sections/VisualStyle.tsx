import { useStore } from '../../store'
import { Card, SectionTitle, Slider, ColorInput, Select, Label, Button, Grid, Divider, Badge } from '../ui'
import type { VisualStyle } from '../../types'
import clsx from 'clsx'

const STYLE_PRESETS: { id: VisualStyle['stylePreset']; label: string; desc: string; params: Partial<VisualStyle> }[] = [
  { id: 'premium', label: 'Premium', desc: 'Тёмный, кинематографичный', params: { brightness: -5, contrast: 15, saturation: 5, vignette: 40, glow: 0, grain: 0 } },
  { id: 'clickbait', label: 'Clickbait', desc: 'Яркий, сочный, агрессивный', params: { brightness: 10, contrast: 20, saturation: 30, vignette: 20, glow: 10, grain: 0 } },
  { id: 'news', label: 'Новостной', desc: 'Нейтральный, чистый', params: { brightness: 5, contrast: 5, saturation: -5, vignette: 10, glow: 0, grain: 0 } },
  { id: 'dark', label: 'Dark', desc: 'Очень тёмный, атмосферный', params: { brightness: -20, contrast: 25, saturation: -10, vignette: 60, glow: 5, grain: 5 } },
  { id: 'viral', label: 'Вирусный', desc: 'Драматичный, шоковый', params: { brightness: 0, contrast: 25, saturation: 20, vignette: 35, glow: 15, grain: 10 } },
]

export function VisualStyle() {
  const { activeTemplate, updateVisualStyle } = useStore()
  const vs = activeTemplate.visualStyle
  const set = (patch: Partial<import('../../types').VisualStyle>) => updateVisualStyle(patch)

  const filterStr = [
    `brightness(${1 + vs.brightness / 100})`,
    `contrast(${1 + vs.contrast / 100})`,
    `saturate(${1 + vs.saturation / 100})`,
  ].join(' ')

  return (
    <div className="space-y-5">
      <SectionTitle sub="Цветокоррекция, эффекты и стили">Визуальный стиль</SectionTitle>

      {/* Style presets */}
      <div className="grid grid-cols-5 gap-2">
        {STYLE_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => set({ ...p.params, stylePreset: p.id })}
            className={clsx(
              'flex flex-col items-center gap-1 p-3 rounded-xl border transition-all',
              vs.stylePreset === p.id
                ? 'border-red-500 bg-red-600/10 text-red-400'
                : 'border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
            )}
          >
            <span className="text-xs font-semibold">{p.label}</span>
            <span className="text-[9px] text-center leading-tight">{p.desc}</span>
          </button>
        ))}
      </div>

      {/* Color correction */}
      <Card className="space-y-4">
        <p className="text-sm font-medium text-zinc-200">Цветокоррекция</p>
        <Slider label="Яркость" value={vs.brightness} min={-100} max={100} onChange={(v) => set({ brightness: v })} unit="%" />
        <Slider label="Контраст" value={vs.contrast} min={-100} max={100} onChange={(v) => set({ contrast: v })} unit="%" />
        <Slider label="Насыщенность" value={vs.saturation} min={-100} max={100} onChange={(v) => set({ saturation: v })} unit="%" />
        <Slider label="Резкость" value={vs.sharpness} min={0} max={100} onChange={(v) => set({ sharpness: v })} unit="%" />
      </Card>

      {/* Effects */}
      <Card className="space-y-4">
        <p className="text-sm font-medium text-zinc-200">Эффекты</p>
        <Slider label="Зерно / Шум" value={vs.grain} min={0} max={100} onChange={(v) => set({ grain: v })} unit="%" />
        <Slider label="Свечение (Glow)" value={vs.glow} min={0} max={100} onChange={(v) => set({ glow: v })} unit="%" />
        <Slider label="Виньетка" value={vs.vignette} min={0} max={100} onChange={(v) => set({ vignette: v })} unit="%" />
      </Card>

      {/* Background */}
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-4">Фон</p>
        <Grid cols={2}>
          <ColorInput label="Цвет фона" value={vs.bgColor} onChange={(v) => set({ bgColor: v })} />
          <ColorInput label="Оверлей" value={vs.bgOverlay || 'rgba(0,0,0,0.4)'} onChange={(v) => set({ bgOverlay: v })} />
        </Grid>
        <div className="mt-3">
          <Label>Градиент фона (CSS)</Label>
          <input
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono"
            value={vs.bgGradient}
            onChange={(e) => set({ bgGradient: e.target.value })}
          />
        </div>
      </Card>

      {/* Live filter preview */}
      <Card className="bg-zinc-950">
        <Label>Превью фильтров</Label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            { label: 'Оригинал', filter: 'none' },
            { label: 'Текущий', filter: filterStr },
            { label: 'Виньетка', filter: filterStr },
          ].map(({ label, filter }) => (
            <div key={label}>
              <p className="text-[10px] text-zinc-600 mb-1">{label}</p>
              <div className="aspect-video rounded overflow-hidden relative" style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                filter: filter === 'none' ? undefined : filter,
              }}>
                {label === 'Виньетка' && vs.vignette > 0 && (
                  <div className="absolute inset-0" style={{
                    background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${vs.vignette / 100}) 100%)`
                  }} />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-xs font-bold" style={{ fontFamily: 'Bluescreens, sans-serif' }}>ТЕКСТ</span>
                </div>
                {vs.grain > 0 && label === 'Текущий' && (
                  <div className="absolute inset-0 opacity-20"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'1\'/%3E%3C/svg%3E")', backgroundSize: 'cover' }} />
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Divider />

      <div className="flex gap-3">
        <Button variant="primary">Применить к шаблону</Button>
        <Button variant="secondary" onClick={() => set({ brightness: 0, contrast: 0, saturation: 0, sharpness: 0, grain: 0, glow: 0, vignette: 0 })}>
          Сбросить всё
        </Button>
      </div>
    </div>
  )
}
