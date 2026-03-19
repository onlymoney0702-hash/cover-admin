import { useStore } from '../../store'
import { Card, SectionTitle, Label, Select, Slider, NumberInput, Toggle, Divider, Grid, Button } from '../ui'
import type { LayerConfig } from '../../types'
import { GripVertical, Eye, EyeOff, Lock, Unlock } from 'lucide-react'

export function Composition() {
  const { activeTemplate, updateComposition } = useStore()
  const { composition } = activeTemplate
  const c = composition

  const updateLayer = (id: string, patch: Partial<LayerConfig>) => {
    const updated = c.layers.map((l) => l.id === id ? { ...l, ...patch } : l)
    updateComposition({ layers: updated })
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Расположение элементов на обложке">Композиция</SectionTitle>

      {/* Hero placement */}
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-4">Герой / Персонаж</p>
        <Grid cols={2}>
          <div>
            <Label>Сторона</Label>
            <Select value={c.heroSide} onChange={(e) => updateComposition({ heroSide: e.target.value as 'left' | 'right' | 'center' })}>
              <option value="left">Слева</option>
              <option value="right">Справа</option>
              <option value="center">По центру</option>
            </Select>
          </div>
          <NumberInput label="Масштаб" value={c.heroScale} onChange={(v) => updateComposition({ heroScale: v })} min={0.1} max={3} step={0.05} />
          <NumberInput label="X позиция" value={c.heroX} onChange={(v) => updateComposition({ heroX: v })} min={0} max={1280} />
          <NumberInput label="Y позиция" value={c.heroY} onChange={(v) => updateComposition({ heroY: v })} min={0} max={720} />
        </Grid>
      </Card>

      {/* Text zone */}
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-4">Текстовая зона</p>
        <Grid cols={2}>
          <NumberInput label="X" value={c.textZone.x} onChange={(v) => updateComposition({ textZone: { ...c.textZone, x: v } })} min={0} max={1280} />
          <NumberInput label="Y" value={c.textZone.y} onChange={(v) => updateComposition({ textZone: { ...c.textZone, y: v } })} min={0} max={720} />
          <NumberInput label="Ширина" value={c.textZone.w} onChange={(v) => updateComposition({ textZone: { ...c.textZone, w: v } })} min={100} max={1280} />
          <NumberInput label="Высота" value={c.textZone.h} onChange={(v) => updateComposition({ textZone: { ...c.textZone, h: v } })} min={100} max={720} />
        </Grid>
      </Card>

      {/* Logo & Series Number */}
      <Grid cols={2}>
        <Card>
          <p className="text-xs font-medium text-zinc-400 mb-3">Логотип</p>
          <Grid cols={2}>
            <NumberInput label="X" value={c.logoX} onChange={(v) => updateComposition({ logoX: v })} min={0} max={1280} />
            <NumberInput label="Y" value={c.logoY} onChange={(v) => updateComposition({ logoY: v })} min={0} max={720} />
            <NumberInput label="Масштаб" value={c.logoScale} onChange={(v) => updateComposition({ logoScale: v })} min={0.1} max={3} step={0.05} />
          </Grid>
        </Card>
        <Card>
          <p className="text-xs font-medium text-zinc-400 mb-3">Номер серии</p>
          <Grid cols={2}>
            <NumberInput label="X" value={c.seriesNumX} onChange={(v) => updateComposition({ seriesNumX: v })} min={0} max={1280} />
            <NumberInput label="Y" value={c.seriesNumY} onChange={(v) => updateComposition({ seriesNumY: v })} min={0} max={720} />
          </Grid>
        </Card>
      </Grid>

      {/* Safe zones */}
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-4">Safe Zones (отступы)</p>
        <Grid cols={2}>
          <Slider label="Сверху" value={c.safeZoneTop} min={0} max={200} onChange={(v) => updateComposition({ safeZoneTop: v })} unit="px" />
          <Slider label="Снизу" value={c.safeZoneBottom} min={0} max={200} onChange={(v) => updateComposition({ safeZoneBottom: v })} unit="px" />
          <Slider label="Слева" value={c.safeZoneLeft} min={0} max={200} onChange={(v) => updateComposition({ safeZoneLeft: v })} unit="px" />
          <Slider label="Справа" value={c.safeZoneRight} min={0} max={200} onChange={(v) => updateComposition({ safeZoneRight: v })} unit="px" />
        </Grid>
      </Card>

      {/* Grid & Guides */}
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-3">Вспомогательные линии</p>
        <Grid cols={2}>
          <Toggle checked={c.showGrid} onChange={(v) => updateComposition({ showGrid: v })} label="Сетка" />
          <Toggle checked={c.showGuides} onChange={(v) => updateComposition({ showGuides: v })} label="Направляющие" />
        </Grid>
      </Card>

      {/* Layer Stack */}
      <Divider label="Слои" />
      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-3">Порядок слоёв (z-index)</p>
        <div className="space-y-1.5">
          {[...c.layers].sort((a, b) => b.zIndex - a.zIndex).map((layer) => (
            <div key={layer.id} className="flex items-center gap-3 p-2.5 bg-zinc-800 rounded-lg">
              <GripVertical size={13} className="text-zinc-600 cursor-grab" />
              <span className="text-xs text-zinc-300 flex-1">{layer.name}</span>
              <span className="text-[10px] text-zinc-600 font-mono w-8">{layer.zIndex}</span>
              <button onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                className="text-zinc-600 hover:text-zinc-300 transition-colors">
                {layer.visible ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
              <button onClick={() => updateLayer(layer.id, { locked: !layer.locked })}
                className="text-zinc-600 hover:text-zinc-300 transition-colors">
                {layer.locked ? <Lock size={13} className="text-red-500" /> : <Unlock size={13} />}
              </button>
              <div className="flex items-center gap-1">
                <button onClick={() => updateLayer(layer.id, { zIndex: layer.zIndex + 1 })}
                  className="text-zinc-600 hover:text-zinc-300 text-xs px-1">↑</button>
                <button onClick={() => updateLayer(layer.id, { zIndex: Math.max(0, layer.zIndex - 1) })}
                  className="text-zinc-600 hover:text-zinc-300 text-xs px-1">↓</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Visual composition preview */}
      <Card className="bg-zinc-950">
        <Label>Превью композиции</Label>
        <div className="mt-2 relative bg-zinc-900 rounded overflow-hidden" style={{ aspectRatio: '16/9' }}>
          {/* Text zone */}
          <div className="absolute border border-blue-500/30 bg-blue-500/5" style={{
            left: `${(c.textZone.x / 1280) * 100}%`,
            top: `${(c.textZone.y / 720) * 100}%`,
            width: `${(c.textZone.w / 1280) * 100}%`,
            height: `${(c.textZone.h / 720) * 100}%`,
          }}>
            <span className="text-[8px] text-blue-400 p-0.5">ТЕКСТ</span>
          </div>
          {/* Hero zone */}
          <div className="absolute border border-green-500/30 bg-green-500/5" style={{
            left: c.heroSide === 'right' ? '52%' : '0%',
            top: '0%', width: '48%', height: '100%',
          }}>
            <span className="text-[8px] text-green-400 p-0.5">ГЕРОЙ</span>
          </div>
          {/* Safe zones */}
          {c.showGuides && (
            <>
              <div className="absolute inset-0 border border-yellow-500/20" style={{
                margin: `${(c.safeZoneTop / 720) * 100}% ${(c.safeZoneRight / 1280) * 100}% ${(c.safeZoneBottom / 720) * 100}% ${(c.safeZoneLeft / 1280) * 100}%`,
              }} />
            </>
          )}
          {/* Grid */}
          {c.showGrid && (
            <div className="absolute inset-0" style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '10% 10%',
            }} />
          )}
        </div>
        <div className="flex gap-3 mt-2 text-[10px] text-zinc-600">
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500/50 rounded-sm" />Текстовая зона</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500/50 rounded-sm" />Герой</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 border border-yellow-500/50 rounded-sm" />Safe zone</span>
        </div>
      </Card>

      <Button variant="primary">Применить</Button>
    </div>
  )
}
