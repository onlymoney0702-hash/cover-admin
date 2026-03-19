import { useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Textarea, Select, Button, Badge } from '../ui'
import { List, Zap, Download, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react'

export function BatchGen() {
  const { series, templates, batchItems, setBatchItems, updateBatchItem, activeTemplate, isGenerating, addJob, addResult, updateJob } = useStore()
  const [rawText, setRawText] = useState('')
  const [seriesId, setSeriesId] = useState(series[0]?.id ?? '')
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? '')
  const [runningIdx, setRunningIdx] = useState<number | null>(null)

  const parseItems = () => {
    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean)
    const items = lines.map((line) => {
      const parts = line.split('|')
      return { title: parts[0], subtitle: parts[1], caption: parts[2], status: 'pending' as const }
    })
    setBatchItems(items)
  }

  const runBatch = async () => {
    if (batchItems.length === 0) return
    const falKey = import.meta.env.VITE_FAL_KEY
    const uid = () => Math.random().toString(36).slice(2)
    const model = activeTemplate.modelConfig.imageModel

    for (let i = 0; i < batchItems.length; i++) {
      const item = batchItems[i]
      if (item.status === 'done') continue

      setRunningIdx(i)
      updateBatchItem(i, { status: 'running' })

      try {
        const prompt = [
          activeTemplate.promptConfig.base,
          activeTemplate.promptConfig.style,
          activeTemplate.promptConfig.character,
          `Title: "${item.title}"`,
        ].filter(Boolean).join('. ')

        const resp = await fetch(`https://fal.run/${model}`, {
          method: 'POST',
          headers: { 'Authorization': `Key ${falKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, negative_prompt: activeTemplate.promptConfig.negative, image_size: { width: 1280, height: 720 } }),
        })

        if (!resp.ok) throw new Error(`${resp.status}`)
        const data = await resp.json()
        const url = data?.images?.[0]?.url ?? ''
        updateBatchItem(i, { status: 'done', resultUrl: url })
      } catch {
        updateBatchItem(i, { status: 'error' })
      }
    }

    setRunningIdx(null)
  }

  const doneCount = batchItems.filter((b) => b.status === 'done').length
  const errCount = batchItems.filter((b) => b.status === 'error').length

  return (
    <div className="space-y-5">
      <SectionTitle sub="Генерация обложек списком">Пакетная генерация</SectionTitle>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Серия</Label>
          <Select value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
            {series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Шаблон</Label>
          <Select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </div>
      </div>

      <Card>
        <Label>Список названий (по одному на строку)</Label>
        <p className="text-[10px] text-zinc-600 mb-2">Формат: Заголовок | Подзаголовок | Подпись</p>
        <Textarea
          rows={10}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={`ПОЧЕМУ ОН УХОДИТ | КОГДА ТЫ МОЛЧИШЬ | Серия 12\nТОКСИЧНЫЕ ОТНОШЕНИЯ | КАК ВЫЙТИ ИЗ ЛОВУШКИ\nГРАНИЦЫ В ОТНОШЕНИЯХ | ПОЧЕМУ ЭТО ВАЖНО`}
          className="font-mono text-xs"
        />
        <div className="flex gap-3 mt-3">
          <Button variant="secondary" size="sm" onClick={parseItems}>Разобрать список</Button>
          {batchItems.length > 0 && (
            <span className="text-xs text-zinc-500 self-center">{batchItems.length} элементов</span>
          )}
        </div>
      </Card>

      {batchItems.length > 0 && (
        <>
          {/* Stats bar */}
          <div className="flex gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-zinc-400"><Clock size={13} />{batchItems.filter((b) => b.status === 'pending').length} ожидают</span>
            <span className="flex items-center gap-1.5 text-green-400"><CheckCircle size={13} />{doneCount} готово</span>
            {errCount > 0 && <span className="flex items-center gap-1.5 text-red-400"><XCircle size={13} />{errCount} ошибок</span>}
          </div>

          {/* Items list */}
          <Card>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {batchItems.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-2 bg-zinc-800 rounded-lg">
                  <span className="text-[10px] text-zinc-600 font-mono w-5 text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-zinc-300 truncate">{item.title}</p>
                    {item.subtitle && <p className="text-[10px] text-zinc-600 truncate">{item.subtitle}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {item.resultUrl && (
                      <a href={item.resultUrl} download target="_blank" rel="noreferrer"
                        className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1">
                        <Download size={11} /> Скачать
                      </a>
                    )}
                    {item.status === 'pending' && <Badge color="zinc">Ожидает</Badge>}
                    {item.status === 'running' && <Badge color="yellow"><RefreshCw size={9} className="inline animate-spin mr-1" />Генерация...</Badge>}
                    {item.status === 'done' && <Badge color="green">Готово</Badge>}
                    {item.status === 'error' && <Badge color="red">Ошибка</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-3">
            <Button variant="primary" size="lg"
              onClick={runBatch}
              disabled={isGenerating || runningIdx !== null || doneCount === batchItems.length}
              className="flex items-center gap-2">
              {runningIdx !== null ? <><RefreshCw size={15} className="animate-spin" /> Генерирую {runningIdx + 1}/{batchItems.length}</> : <><Zap size={15} /> Запустить пакетную генерацию</>}
            </Button>
            {doneCount > 0 && (
              <Button variant="secondary" size="lg" className="flex items-center gap-2">
                <Download size={15} /> Скачать все ({doneCount})
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
