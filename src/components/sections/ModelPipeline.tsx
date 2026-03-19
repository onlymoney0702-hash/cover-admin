import { useStore } from '../../store'
import { Card, SectionTitle, Label, Select, Textarea, Input, Button, Divider, Grid } from '../ui'

const IMAGE_MODELS = [
  'fal-ai/flux-pro/kontext',
  'fal-ai/flux/dev',
  'fal-ai/flux/schnell',
  'fal-ai/stable-diffusion-xl',
  'fal-ai/aura-flow',
  'fal-ai/stable-cascade',
]

const BG_MODELS = [
  'fal-ai/birefnet',
  'fal-ai/rembg',
  'fal-ai/background-removal',
]

const UPSCALE_MODELS = [
  'fal-ai/esrgan',
  'fal-ai/aura-sr',
  'fal-ai/clarity-upscaler',
]

const FACE_MODELS = [
  'fal-ai/face-restoration',
  'fal-ai/gfpgan',
  'fal-ai/codeformer',
]

const TEXT_MODELS = [
  'openai/gpt-4o',
  'anthropic/claude-sonnet-4-6',
  'perplexity/llama-3.1',
]

export function ModelPipeline() {
  const { activeTemplate, updateModelConfig, updatePromptConfig } = useStore()
  const m = activeTemplate.modelConfig
  const p = activeTemplate.promptConfig

  return (
    <div className="space-y-5">
      <SectionTitle sub="Выбор AI-моделей для каждого этапа пайплайна">Модель и пайплайн</SectionTitle>

      {/* Pipeline diagram */}
      <Card className="bg-zinc-950">
        <div className="flex items-center justify-between text-[10px] text-zinc-600 gap-2 overflow-x-auto pb-1">
          {['Фото', '→', 'Bg Remove', '→', 'Генерация', '→', 'Upscale', '→', 'Face Enhance', '→', 'Text Layout', '→', 'Export'].map((s, i) => (
            <span key={i} className={s === '→' ? 'text-zinc-700' : 'bg-zinc-800 px-2 py-1 rounded text-zinc-400 whitespace-nowrap'}>
              {s}
            </span>
          ))}
        </div>
      </Card>

      {/* Model selectors */}
      <Grid cols={2}>
        <Card>
          <Label>Модель генерации изображений</Label>
          <Select value={m.imageModel} onChange={(e) => updateModelConfig({ imageModel: e.target.value })}>
            {IMAGE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <p className="text-[10px] text-zinc-600 mt-1">Основная модель для создания обложки</p>
        </Card>

        <Card>
          <Label>Модель удаления фона</Label>
          <Select value={m.bgRemoveModel} onChange={(e) => updateModelConfig({ bgRemoveModel: e.target.value })}>
            {BG_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <p className="text-[10px] text-zinc-600 mt-1">Вырезает фон с фотографии</p>
        </Card>

        <Card>
          <Label>Модель апскейла</Label>
          <Select value={m.upscaleModel} onChange={(e) => updateModelConfig({ upscaleModel: e.target.value })}>
            {UPSCALE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <p className="text-[10px] text-zinc-600 mt-1">Увеличение разрешения до 4K</p>
        </Card>

        <Card>
          <Label>Улучшение лица</Label>
          <Select value={m.faceEnhanceModel} onChange={(e) => updateModelConfig({ faceEnhanceModel: e.target.value })}>
            {FACE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <p className="text-[10px] text-zinc-600 mt-1">Восстановление деталей лица</p>
        </Card>

        <Card className="col-span-2">
          <Label>Модель текстового layout (AI-composer)</Label>
          <Select value={m.textLayoutModel} onChange={(e) => updateModelConfig({ textLayoutModel: e.target.value })}>
            {TEXT_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <p className="text-[10px] text-zinc-600 mt-1">Для автогенерации промптов и концептов из названия</p>
        </Card>
      </Grid>

      <Divider label="Prompt Builder" />

      {/* Prompt sections */}
      <div className="space-y-3">
        <Card>
          <Label>Base Prompt</Label>
          <Textarea rows={3} value={p.base} onChange={(e) => updatePromptConfig({ base: e.target.value })}
            placeholder="Базовое описание сцены..." className="font-mono text-xs" />
        </Card>

        <Card>
          <Label>Style Prompt</Label>
          <Textarea rows={2} value={p.style} onChange={(e) => updatePromptConfig({ style: e.target.value })}
            placeholder="Стилистика, освещение, атмосфера..." className="font-mono text-xs" />
        </Card>

        <Card>
          <Label>Character Consistency Prompt</Label>
          <Textarea rows={3} value={p.character} onChange={(e) => updatePromptConfig({ character: e.target.value })}
            placeholder="Описание персонажа (для консистентности Милы)..." className="font-mono text-xs" />
          <p className="text-[10px] text-zinc-600 mt-1">Этот промпт обеспечивает узнаваемость персонажа во всех генерациях</p>
        </Card>

        <Card>
          <Label>Background Prompt</Label>
          <Textarea rows={2} value={p.background} onChange={(e) => updatePromptConfig({ background: e.target.value })}
            placeholder="Описание фона и окружения..." className="font-mono text-xs" />
        </Card>

        <Card>
          <Label>Typography Prompt</Label>
          <Textarea rows={2} value={p.typography} onChange={(e) => updatePromptConfig({ typography: e.target.value })}
            placeholder="Описание текстовых элементов для модели..." className="font-mono text-xs" />
        </Card>

        <Card>
          <Label>Negative Prompt</Label>
          <Textarea rows={3} value={p.negative} onChange={(e) => updatePromptConfig({ negative: e.target.value })}
            placeholder="Что нужно исключить из генерации..." className="font-mono text-xs" />
        </Card>
      </div>

      {/* Full assembled prompt preview */}
      <Card className="bg-zinc-950">
        <Label>Итоговый промпт (Preview)</Label>
        <div className="mt-2 p-3 bg-zinc-900 rounded-lg text-[11px] text-zinc-400 font-mono leading-relaxed whitespace-pre-wrap">
          {[p.base, p.style, p.character, p.background, p.typography].filter(Boolean).join('\n')}
        </div>
        <div className="mt-2 p-3 bg-red-950/30 rounded-lg border border-red-900/30 text-[11px] text-red-400/70 font-mono leading-relaxed">
          <span className="text-red-500 font-semibold">Negative: </span>{p.negative}
        </div>
      </Card>

      <div className="flex gap-3">
        <Button variant="primary">Сохранить настройки модели</Button>
        <Button variant="secondary">Тест-запрос (ping fal.ai)</Button>
      </div>
    </div>
  )
}
