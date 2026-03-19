import { useStore } from '../../store'
import { useRef, useState } from 'react'
import { Card, SectionTitle, Label, Input, Textarea, Select, Button, Divider } from '../ui'
import { Zap, Layers, RefreshCw, Save, Upload, X, ImagePlus } from 'lucide-react'
import clsx from 'clsx'

export function Generator() {
  const {
    series, templates, presets,
    currentSeriesId, currentTemplateId, currentPresetId,
    currentTitle, currentTitleRed, currentSubtitle, currentCaption,
    currentPhotoUrl, currentExtraPhotos,
    activeTemplate,
    setField, applyPreset, generateCovers, saveActiveTemplateAs,
    isGenerating, updatePromptConfig,
  } = useStore()

  const photoRef = useRef<HTMLInputElement>(null)
  const extraRef = useRef<HTMLInputElement>(null)
  const [savePresetName, setSavePresetName] = useState('')
  const [showSavePreset, setShowSavePreset] = useState(false)

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setField('currentPhotoUrl', url)
  }

  const handleExtraUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const urls = files.map((f) => URL.createObjectURL(f))
    setField('currentExtraPhotos', [...currentExtraPhotos, ...urls])
  }

  const handleTemplateChange = (id: string) => {
    const tpl = templates.find((t) => t.id === id)
    if (tpl) {
      useStore.getState().setActiveTemplate(tpl)
      setField('currentTemplateId', id)
    }
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Настройте параметры и нажмите Сгенерировать">Генератор обложек</SectionTitle>

      {/* Row 1: Series + Template + Preset */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <Label>Серия / Рубрика</Label>
          <Select value={currentSeriesId} onChange={(e) => setField('currentSeriesId', e.target.value)}>
            {series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Card>
        <Card>
          <Label>Шаблон обложки</Label>
          <Select value={currentTemplateId} onChange={(e) => handleTemplateChange(e.target.value)}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Card>
        <Card>
          <Label>Пресет стиля</Label>
          <Select value={currentPresetId} onChange={(e) => { setField('currentPresetId', e.target.value); applyPreset(e.target.value) }}>
            <option value="">— без пресета —</option>
            {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
        </Card>
      </div>

      {/* Row 2: Text fields */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="col-span-2">
          <Label>Название выпуска (строка 1)</Label>
          <Input
            value={currentTitle}
            onChange={(e) => setField('currentTitle', e.target.value)}
            placeholder="Например: ПОЧЕМУ ОН УХОДИТ"
            maxLength={activeTemplate.textFields.title?.maxChars ?? 60}
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-zinc-600">
              {currentTitle.length} / {activeTemplate.textFields.title?.maxChars ?? 60} символов
            </span>
            {activeTemplate.textFields.title?.uppercase && (
              <span className="text-[10px] text-zinc-600">Автo uppercase</span>
            )}
          </div>
        </Card>

        <Card>
          <Label>Красная строка (акцент)</Label>
          <Input
            value={currentTitleRed}
            onChange={(e) => setField('currentTitleRed', e.target.value)}
            placeholder="КОГДА ТЫ МОЛЧИШЬ"
            className="text-red-400 placeholder-red-900"
          />
        </Card>

        <Card>
          <Label>Подзаголовок / Подпись</Label>
          <Input
            value={currentSubtitle}
            onChange={(e) => setField('currentSubtitle', e.target.value)}
            placeholder="Короткая поясняющая фраза"
          />
        </Card>

        <Card className="col-span-2">
          <Label>Доп. подпись / Caption</Label>
          <Input
            value={currentCaption}
            onChange={(e) => setField('currentCaption', e.target.value)}
            placeholder="Мелкий текст внизу или бейдж-подпись"
          />
        </Card>
      </div>

      {/* Row 3: Photos */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <Label>Главная фотография</Label>
          <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          {currentPhotoUrl ? (
            <div className="relative">
              <img src={currentPhotoUrl} alt="ref" className="w-full h-32 object-cover rounded-lg" />
              <button onClick={() => setField('currentPhotoUrl', '')}
                className="absolute top-1 right-1 bg-black/70 rounded-full p-0.5 text-zinc-400 hover:text-white">
                <X size={12} />
              </button>
            </div>
          ) : (
            <button onClick={() => photoRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-zinc-700 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-zinc-500 transition-colors">
              <Upload size={20} className="text-zinc-600" />
              <span className="text-xs text-zinc-600">Загрузить фото</span>
            </button>
          )}
        </Card>

        <Card>
          <Label>Дополнительные фото</Label>
          <input ref={extraRef} type="file" accept="image/*" multiple className="hidden" onChange={handleExtraUpload} />
          <div className="grid grid-cols-3 gap-1.5 min-h-[8rem]">
            {currentExtraPhotos.map((url, i) => (
              <div key={i} className="relative aspect-square bg-zinc-800 rounded overflow-hidden">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setField('currentExtraPhotos', currentExtraPhotos.filter((_, j) => j !== i))}
                  className="absolute top-0.5 right-0.5 bg-black/70 rounded-full p-0.5 text-zinc-400">
                  <X size={10} />
                </button>
              </div>
            ))}
            <button onClick={() => extraRef.current?.click()}
              className="aspect-square border border-dashed border-zinc-700 rounded flex items-center justify-center hover:border-zinc-500 transition-colors">
              <ImagePlus size={14} className="text-zinc-600" />
            </button>
          </div>
        </Card>
      </div>

      {/* Row 4: Model */}
      <Card>
        <Label>Модель генерации</Label>
        <Select
          value={activeTemplate.modelConfig.imageModel}
          onChange={(e) => useStore.getState().updateModelConfig({ imageModel: e.target.value })}
        >
          <option value="fal-ai/flux-pro/kontext">fal-ai/flux-pro/kontext (best face)</option>
          <option value="fal-ai/flux/dev">fal-ai/flux/dev</option>
          <option value="fal-ai/flux/schnell">fal-ai/flux/schnell (fast)</option>
          <option value="fal-ai/stable-diffusion-xl">fal-ai/stable-diffusion-xl</option>
          <option value="fal-ai/aura-flow">fal-ai/aura-flow</option>
        </Select>
      </Card>

      {/* Row 5: Prompts */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <Label>Prompt</Label>
          <Textarea
            rows={5}
            value={[activeTemplate.promptConfig.base, activeTemplate.promptConfig.style, activeTemplate.promptConfig.character, activeTemplate.promptConfig.background].filter(Boolean).join('\n')}
            onChange={(e) => updatePromptConfig({ base: e.target.value })}
            placeholder="Описание для генерации..."
            className="font-mono text-xs"
          />
        </Card>
        <Card>
          <Label>Negative Prompt</Label>
          <Textarea
            rows={5}
            value={activeTemplate.promptConfig.negative}
            onChange={(e) => updatePromptConfig({ negative: e.target.value })}
            placeholder="Что исключить..."
            className="font-mono text-xs"
          />
        </Card>
      </div>

      <Divider />

      {/* Generate buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" size="lg"
          onClick={() => generateCovers(1)}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2">
          {isGenerating ? <RefreshCw size={16} className="animate-spin" /> : <Zap size={16} />}
          Сгенерировать
        </Button>
        <Button variant="secondary" size="lg"
          onClick={() => generateCovers(4)}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2">
          <Layers size={16} />
          Сгенерировать 4 варианта
        </Button>
        <Button variant="outline" size="lg"
          onClick={() => generateCovers(1)}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2">
          <RefreshCw size={16} />
          Перегенерировать текст
        </Button>
        <Button variant="outline" size="lg"
          onClick={() => generateCovers(1)}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2">
          <RefreshCw size={16} />
          Перегенерировать фон
        </Button>
      </div>

      <Divider />

      {/* Save as preset */}
      <div className="flex items-center gap-3">
        {showSavePreset ? (
          <>
            <Input value={savePresetName} onChange={(e) => setSavePresetName(e.target.value)} placeholder="Название шаблона..." className="flex-1" />
            <Button variant="primary" onClick={() => { saveActiveTemplateAs(savePresetName); setShowSavePreset(false); setSavePresetName('') }}>
              Сохранить
            </Button>
            <Button variant="ghost" onClick={() => setShowSavePreset(false)}>Отмена</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setShowSavePreset(true)} className="flex items-center gap-2">
            <Save size={14} />
            Сохранить как шаблон
          </Button>
        )}
      </div>
    </div>
  )
}
