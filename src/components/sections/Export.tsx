import { useStore } from '../../store'
import { Card, SectionTitle, Label, Select, Toggle, Button, Grid, Slider, Badge } from '../ui'
import { useState } from 'react'
import { Download, Package, Image as ImageIcon, Check } from 'lucide-react'

type Format = 'png' | 'jpg' | 'webp'
type Resolution = '1280x720' | '2560x1440' | '3840x2160'

export function Export() {
  const { jobs } = useStore()
  const [format, setFormat] = useState<Format>('jpg')
  const [resolution, setResolution] = useState<Resolution>('1280x720')
  const [quality, setQuality] = useState(90)
  const [addWatermark, setAddWatermark] = useState(false)
  const [exported, setExported] = useState<string[]>([])

  const doneJobs = jobs.filter((j) => j.status === 'done' && j.results.length > 0)
  const allResults = doneJobs.flatMap((j) => j.results)

  const handleExportSingle = async (url: string, id: string) => {
    const a = document.createElement('a')
    a.href = url
    a.download = `cover_${id}.${format}`
    a.click()
    setExported((prev) => [...prev, id])
  }

  const handleExportAll = async () => {
    for (const r of allResults) {
      await handleExportSingle(r.imageUrl, r.id)
      await new Promise((res) => setTimeout(res, 300))
    }
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Экспорт обложек в разных форматах">Экспорт</SectionTitle>

      {/* Settings */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <Label>Формат файла</Label>
          <div className="flex gap-2 mt-1">
            {(['png', 'jpg', 'webp'] as Format[]).map((f) => (
              <button key={f} onClick={() => setFormat(f)}
                className={`flex-1 py-2 text-xs font-mono rounded-lg border uppercase transition-colors ${format === f ? 'border-red-500 bg-red-600/10 text-red-400' : 'border-zinc-700 text-zinc-500 hover:text-zinc-300'}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-zinc-600">
            {format === 'png' && 'Без потерь, прозрачность. Большой размер.'}
            {format === 'jpg' && 'Оптимально для YouTube. Небольшой размер.'}
            {format === 'webp' && 'Современный формат. Наименьший размер.'}
          </div>
        </Card>

        <Card>
          <Label>Разрешение</Label>
          <Select value={resolution} onChange={(e) => setResolution(e.target.value as Resolution)}>
            <option value="1280x720">1280 × 720 (HD, YouTube стандарт)</option>
            <option value="2560x1440">2560 × 1440 (2K, апскейл)</option>
            <option value="3840x2160">3840 × 2160 (4K, макс качество)</option>
          </Select>
          <p className="text-[10px] text-zinc-600 mt-2">YouTube рекомендует минимум 1280×720</p>
        </Card>
      </div>

      <Card className="space-y-4">
        <Slider label="Качество" value={quality} min={50} max={100} onChange={setQuality} unit="%" />
        <div className="flex items-center justify-between">
          <Label className="mb-0">Водяной знак</Label>
          <Toggle checked={addWatermark} onChange={setAddWatermark} label="Добавить ватермарк" />
        </div>
      </Card>

      {/* Summary */}
      <div className="flex gap-3 p-4 bg-zinc-900 border border-zinc-800 rounded-xl">
        <div className="flex-1 text-sm">
          <span className="text-zinc-400">Готово к экспорту: </span>
          <span className="text-zinc-100 font-medium">{allResults.length} обложек</span>
        </div>
        <div className="flex-1 text-sm">
          <span className="text-zinc-400">Формат: </span>
          <span className="text-zinc-100 font-mono">{format.toUpperCase()} · {resolution} · q{quality}</span>
        </div>
      </div>

      {/* Results to export */}
      {allResults.length === 0 ? (
        <div className="text-center py-12 text-zinc-600">
          <ImageIcon size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Нет готовых обложек для экспорта</p>
          <p className="text-xs mt-1">Сначала сгенерируйте обложки в разделе Генератор</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {allResults.map((r) => {
            const isExported = exported.includes(r.id)
            return (
              <div key={r.id} className="group relative aspect-video bg-zinc-800 rounded-lg overflow-hidden">
                <img src={r.imageUrl} alt="" className="w-full h-full object-cover" />
                {isExported && (
                  <div className="absolute top-1 right-1 bg-green-600 rounded-full p-0.5">
                    <Check size={10} className="text-white" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => handleExportSingle(r.imageUrl, r.id)}
                    className="bg-red-600 hover:bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Download size={12} /> Скачать
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Export buttons */}
      <div className="flex gap-3">
        <Button variant="primary" size="lg" onClick={handleExportAll} disabled={allResults.length === 0}
          className="flex items-center gap-2">
          <Package size={16} /> Экспортировать все ({allResults.length})
        </Button>
        <Button variant="secondary" size="lg" disabled={allResults.length === 0}
          className="flex items-center gap-2">
          <Download size={16} /> В ZIP-архив
        </Button>
      </div>

      {/* Export log */}
      {exported.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-green-400">
          <Check size={14} />
          Экспортировано {exported.length} из {allResults.length}
        </div>
      )}
    </div>
  )
}
