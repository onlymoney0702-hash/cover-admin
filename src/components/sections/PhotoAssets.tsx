import { useRef, useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Input, Select, Button, Badge, EmptyState, Grid } from '../ui'
import type { PhotoAsset } from '../../types'
import { Upload, Tag, Star, Trash2, Scissors, X } from 'lucide-react'

const uid = () => Math.random().toString(36).slice(2)

export function PhotoAssets() {
  const { assets, addAsset, updateAsset, deleteAsset, series, templates, setField } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [filterTag, setFilterTag] = useState('')
  const [filterSeries, setFilterSeries] = useState('')
  const [newTag, setNewTag] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const allTags = Array.from(new Set(assets.flatMap((a) => a.tags)))

  const filtered = assets.filter((a) => {
    if (filterTag && !a.tags.includes(filterTag)) return false
    if (filterSeries && a.seriesId !== filterSeries) return false
    return true
  })

  const selectedAsset = assets.find((a) => a.id === selectedId)

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        const asset: PhotoAsset = {
          id: uid(), url, filename: file.name,
          tags: [], isDefault: false, bgRemoved: false,
          width: img.naturalWidth, height: img.naturalHeight,
          uploadedAt: new Date().toISOString(),
        }
        addAsset(asset)
      }
      img.src = url
    })
  }

  const addTagToAsset = (id: string, tag: string) => {
    const asset = assets.find((a) => a.id === id)
    if (!asset || asset.tags.includes(tag) || !tag.trim()) return
    updateAsset(id, { tags: [...asset.tags, tag.trim()] })
    setNewTag('')
  }

  const removeTag = (id: string, tag: string) => {
    const asset = assets.find((a) => a.id === id)
    if (!asset) return
    updateAsset(id, { tags: asset.tags.filter((t) => t !== tag) })
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Библиотека фотографий и ассетов">Фото и ассеты</SectionTitle>

      {/* Upload */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-zinc-200">Загрузить фото</p>
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} className="flex items-center gap-2">
            <Upload size={13} /> Выбрать файлы
          </Button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
        <div
          className="border-2 border-dashed border-zinc-700 rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer hover:border-zinc-500 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={24} className="text-zinc-600" />
          <p className="text-sm text-zinc-500">Перетащите сюда или нажмите для выбора</p>
          <p className="text-xs text-zinc-700">JPG, PNG, WebP до 50 MB</p>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Select value={filterSeries} onChange={(e) => setFilterSeries(e.target.value)}>
            <option value="">Все серии</option>
            {series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <div className="flex-1">
          <Select value={filterTag} onChange={(e) => setFilterTag(e.target.value)}>
            <option value="">Все теги</option>
            {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setFilterTag(''); setFilterSeries('') }}>Сбросить</Button>
      </div>

      {/* Assets grid + detail panel */}
      <div className="flex gap-4">
        {/* Grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <EmptyState icon={<Upload />} title="Нет фотографий" desc="Загрузите первую фотографию выше" />
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {filtered.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => setSelectedId(asset.id === selectedId ? null : asset.id)}
                  className={`relative group rounded-lg overflow-hidden cursor-pointer border-2 transition-all aspect-video bg-zinc-800 ${selectedId === asset.id ? 'border-red-500' : 'border-transparent hover:border-zinc-600'}`}
                >
                  <img src={asset.url} alt={asset.filename} className="w-full h-full object-cover" />

                  {/* Badges */}
                  <div className="absolute top-1 left-1 flex gap-1">
                    {asset.isDefault && <span className="bg-yellow-600 text-white text-[8px] px-1 rounded">★ ДЕФ</span>}
                    {asset.bgRemoved && <span className="bg-green-700 text-white text-[8px] px-1 rounded">BG</span>}
                  </div>

                  {/* Quick actions */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); setField('currentPhotoUrl', asset.url) }}
                      className="bg-red-600 text-white text-xs px-2 py-1 rounded hover:bg-red-500"
                    >
                      Использовать
                    </button>
                  </div>

                  {/* Tags */}
                  {asset.tags.length > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 flex flex-wrap gap-0.5 p-1">
                      {asset.tags.slice(0, 2).map((t) => (
                        <span key={t} className="text-[8px] bg-zinc-700 text-zinc-300 px-1 rounded">{t}</span>
                      ))}
                      {asset.tags.length > 2 && <span className="text-[8px] text-zinc-500">+{asset.tags.length - 2}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedAsset && (
          <div className="w-56 flex-shrink-0">
            <Card className="space-y-3">
              <img src={selectedAsset.url} alt="" className="w-full aspect-video object-cover rounded-lg" />
              <p className="text-xs text-zinc-300 font-medium truncate">{selectedAsset.filename}</p>
              <p className="text-[10px] text-zinc-600">{selectedAsset.width} × {selectedAsset.height}</p>

              {/* Tags */}
              <div>
                <Label>Теги</Label>
                <div className="flex flex-wrap gap-1 mb-2">
                  {selectedAsset.tags.map((t) => (
                    <span key={t} className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded flex items-center gap-1">
                      {t}
                      <button onClick={() => removeTag(selectedAsset.id, t)} className="text-zinc-600 hover:text-red-400"><X size={8} /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Новый тег" className="text-xs" onKeyDown={(e) => e.key === 'Enter' && addTagToAsset(selectedAsset.id, newTag)} />
                  <Button variant="secondary" size="sm" onClick={() => addTagToAsset(selectedAsset.id, newTag)}>+</Button>
                </div>
              </div>

              {/* Assignments */}
              <div>
                <Label>Привязка к серии</Label>
                <Select value={selectedAsset.seriesId || ''} onChange={(e) => updateAsset(selectedAsset.id, { seriesId: e.target.value || undefined })}>
                  <option value="">— нет —</option>
                  {series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2"
                  onClick={() => updateAsset(selectedAsset.id, { isDefault: !selectedAsset.isDefault })}>
                  <Star size={12} className={selectedAsset.isDefault ? 'text-yellow-400 fill-yellow-400' : ''} />
                  {selectedAsset.isDefault ? 'Убрать дефолт' : 'Сделать дефолтным'}
                </Button>
                <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2"
                  onClick={() => updateAsset(selectedAsset.id, { bgRemoved: true })}>
                  <Scissors size={12} /> Удалить фон
                </Button>
                <Button variant="danger" size="sm" className="w-full flex items-center justify-center gap-2"
                  onClick={() => { deleteAsset(selectedAsset.id); setSelectedId(null) }}>
                  <Trash2 size={12} /> Удалить
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
