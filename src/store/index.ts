import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Section, Series, CoverTemplate, Preset, GenerationJob,
  GenerationResult, PhotoAsset, HistoryEntry, BatchItem,
  TextFieldConfig, CompositionConfig, VisualStyle, ModelConfig, PromptConfig,
} from '../types'

// ─── Default Text Fields ───────────────────────────────────────────────────
const defaultTextField = (label: string): TextFieldConfig => ({
  enabled: true,
  label,
  defaultValue: '',
  maxChars: 60,
  maxWords: 10,
  maxLines: 3,
  autoWrap: true,
  autoShrink: true,
  uppercase: false,
  fontSize: 80,
  fontSizeMin: 40,
  fontSizeMax: 125,
  lineHeight: 1.1,
  letterSpacing: -1,
  blockWidth: 660,
  blockHeight: 400,
  x: 44,
  y: 145,
  align: 'left',
  color: '#ffffff',
  strokeColor: '#000000',
  strokeWidth: 0,
  shadowColor: 'rgba(0,0,0,0.8)',
  shadowBlur: 12,
  shadowOffsetX: 2,
  shadowOffsetY: 4,
  opacity: 1,
  rotation: 0,
  safeZone: true,
  fontFamily: 'Bluescreens',
  fontWeight: 'Bold Italic',
})

// ─── Default Template ──────────────────────────────────────────────────────
const defaultTemplate: CoverTemplate = {
  id: 'default',
  name: 'FINAL PROMPT — Base',
  seriesId: 'final-prompt',
  textFields: {
    title: { ...defaultTextField('Заголовок'), y: 145, fontSize: 100, fontWeight: 'Bold Italic', color: '#ffffff' },
    titleRed: { ...defaultTextField('Красная строка'), y: 340, color: '#ef4444', fontSize: 100, fontWeight: 'Bold Italic' },
    subtitle: { ...defaultTextField('Подзаголовок'), y: 618, fontSize: 32, fontWeight: 'Regular', color: '#cccccc' },
    badge: { ...defaultTextField('Бейдж'), x: 44, y: 50, fontSize: 25, fontWeight: 'Bold', color: '#ffffff', defaultValue: 'FINAL PROMPT' },
    caption: { ...defaultTextField('Подпись'), y: 660, fontSize: 20, fontWeight: 'Regular', color: '#999999' },
  },
  composition: {
    heroX: 640, heroY: 0, heroScale: 1, heroSide: 'right',
    textZone: { x: 0, y: 0, w: 660, h: 720 },
    logoX: 1200, logoY: 30, logoScale: 1,
    seriesNumX: 1100, seriesNumY: 50,
    safeZoneTop: 40, safeZoneBottom: 40, safeZoneLeft: 44, safeZoneRight: 44,
    showGrid: false, showGuides: true,
    layers: [
      { id: 'bg', name: 'Фон', zIndex: 0, visible: true, locked: false },
      { id: 'hero', name: 'Герой', zIndex: 10, visible: true, locked: false },
      { id: 'overlay', name: 'Оверлей', zIndex: 20, visible: true, locked: false },
      { id: 'text', name: 'Текст', zIndex: 30, visible: true, locked: false },
      { id: 'badge', name: 'Бейдж', zIndex: 40, visible: true, locked: false },
    ],
  },
  visualStyle: {
    brightness: 0, contrast: 10, saturation: 15, sharpness: 20,
    grain: 0, glow: 0, vignette: 30,
    bgColor: '#0a0a0a', bgGradient: 'linear-gradient(90deg,#000 0%,transparent 60%)',
    bgOverlay: 'rgba(0,0,0,0.4)',
    stylePreset: 'premium',
  },
  modelConfig: {
    imageModel: 'fal-ai/flux-pro/kontext',
    bgRemoveModel: 'fal-ai/birefnet',
    upscaleModel: 'fal-ai/esrgan',
    faceEnhanceModel: 'fal-ai/face-restoration',
    textLayoutModel: 'openai/gpt-4o',
  },
  promptConfig: {
    base: 'YouTube thumbnail, cinematic lighting, professional photography, dark dramatic background',
    negative: 'blurry, low quality, watermark, text, logo, deformed, ugly, bad anatomy',
    style: 'dark premium editorial style, high contrast, volumetric light',
    character: 'Mila, Russian woman, dark hair, professional look, expressive eyes',
    background: 'dark gradient background, left side darker for text overlay',
    typography: '',
  },
  rules: [
    { id: 'r1', name: 'Не перекрывать лицо текстом', enabled: true, type: 'no_face_cover' },
    { id: 'r2', name: 'Не выходить за safe zone', enabled: true, type: 'safe_zone' },
    { id: 'r3', name: 'Авто-уменьшение шрифта при длинном заголовке', enabled: true, type: 'auto_shrink' },
    { id: 'r4', name: 'Перенос на 2-3 строки при превышении лимита', enabled: true, type: 'auto_wrap' },
    { id: 'r5', name: 'Обводка на светлом фоне', enabled: true, type: 'stroke_on_light' },
    { id: 'r6', name: 'Подложка при шумном фоне', enabled: false, type: 'backdrop_on_noise' },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  version: 1,
}

// ─── Store State ───────────────────────────────────────────────────────────
interface AppState {
  // UI
  activeSection: Section
  sidebarCollapsed: boolean
  setActiveSection: (s: Section) => void
  toggleSidebar: () => void

  // Session (generator form)
  currentSeriesId: string
  currentTemplateId: string
  currentPresetId: string
  currentTitle: string
  currentTitleRed: string
  currentSubtitle: string
  currentCaption: string
  currentPhotoUrl: string
  currentExtraPhotos: string[]
  currentPrompt: PromptConfig
  currentModel: ModelConfig
  setField: <K extends keyof AppState>(key: K, val: AppState[K]) => void

  // Entities
  series: Series[]
  templates: CoverTemplate[]
  presets: Preset[]
  assets: PhotoAsset[]
  jobs: GenerationJob[]
  history: HistoryEntry[]
  batchItems: BatchItem[]

  // Active working template (live editable copy)
  activeTemplate: CoverTemplate

  // Actions — entities
  addSeries: (s: Series) => void
  updateSeries: (id: string, patch: Partial<Series>) => void
  deleteSeries: (id: string) => void

  addTemplate: (t: CoverTemplate) => void
  updateTemplate: (id: string, patch: Partial<CoverTemplate>) => void
  deleteTemplate: (id: string) => void
  setActiveTemplate: (t: CoverTemplate) => void
  updateActiveTemplate: (patch: Partial<CoverTemplate>) => void
  updateTextField: (fieldId: string, patch: Partial<TextFieldConfig>) => void
  updateComposition: (patch: Partial<CompositionConfig>) => void
  updateVisualStyle: (patch: Partial<VisualStyle>) => void
  updateModelConfig: (patch: Partial<ModelConfig>) => void
  updatePromptConfig: (patch: Partial<PromptConfig>) => void
  saveActiveTemplateAs: (name: string) => void

  addPreset: (p: Preset) => void
  updatePreset: (id: string, patch: Partial<Preset>) => void
  deletePreset: (id: string) => void
  applyPreset: (id: string) => void

  addAsset: (a: PhotoAsset) => void
  updateAsset: (id: string, patch: Partial<PhotoAsset>) => void
  deleteAsset: (id: string) => void

  addJob: (j: GenerationJob) => void
  updateJob: (id: string, patch: Partial<GenerationJob>) => void
  addResult: (jobId: string, r: GenerationResult) => void

  addHistoryEntry: (e: HistoryEntry) => void

  setBatchItems: (items: BatchItem[]) => void
  updateBatchItem: (idx: number, patch: Partial<BatchItem>) => void

  // Generation
  isGenerating: boolean
  generationProgress: number
  generateCovers: (count?: number) => Promise<void>
}

const uid = () => Math.random().toString(36).slice(2)

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── UI ──
      activeSection: 'generator',
      sidebarCollapsed: false,
      setActiveSection: (s) => set({ activeSection: s }),
      toggleSidebar: () => set((st) => ({ sidebarCollapsed: !st.sidebarCollapsed })),

      // ── Session ──
      currentSeriesId: 'final-prompt',
      currentTemplateId: 'default',
      currentPresetId: '',
      currentTitle: '',
      currentTitleRed: '',
      currentSubtitle: '',
      currentCaption: '',
      currentPhotoUrl: '',
      currentExtraPhotos: [],
      currentPrompt: { ...defaultTemplate.promptConfig },
      currentModel: { ...defaultTemplate.modelConfig },
      setField: (key, val) => set({ [key]: val } as Partial<AppState>),

      // ── Entities ──
      series: [
        { id: 'final-prompt', name: 'FINAL PROMPT', badge: 'FINAL PROMPT', defaultTemplateId: 'default', accentColor: '#ef4444', createdAt: new Date().toISOString() },
        { id: 'research', name: 'ИССЛЕДОВАНИЕ', badge: 'ИССЛЕДОВАНИЕ', accentColor: '#3b82f6', createdAt: new Date().toISOString() },
      ],
      templates: [defaultTemplate],
      presets: [
        { id: 'p1', name: 'Кликбейт', description: 'Яркий, высококонтрастный', visualStyle: { saturation: 30, contrast: 20, grain: 5, stylePreset: 'clickbait' }, createdAt: new Date().toISOString() },
        { id: 'p2', name: 'Премиум', description: 'Тёмный, кинематографичный', visualStyle: { saturation: 5, contrast: 15, vignette: 40, stylePreset: 'premium' }, createdAt: new Date().toISOString() },
        { id: 'p3', name: 'Новостной', description: 'Чистый, информационный', visualStyle: { saturation: 0, contrast: 5, vignette: 10, stylePreset: 'news' }, createdAt: new Date().toISOString() },
        { id: 'p4', name: 'Вирусный', description: 'Драматичный, шоковый', visualStyle: { saturation: 20, contrast: 25, glow: 15, grain: 10, stylePreset: 'viral' }, createdAt: new Date().toISOString() },
      ],
      assets: [],
      jobs: [],
      history: [],
      batchItems: [],
      activeTemplate: { ...defaultTemplate },

      // ── Template Actions ──
      addSeries: (s) => set((st) => ({ series: [...st.series, s] })),
      updateSeries: (id, p) => set((st) => ({ series: st.series.map((s) => s.id === id ? { ...s, ...p } : s) })),
      deleteSeries: (id) => set((st) => ({ series: st.series.filter((s) => s.id !== id) })),

      addTemplate: (t) => set((st) => ({ templates: [...st.templates, t] })),
      updateTemplate: (id, p) => set((st) => ({ templates: st.templates.map((t) => t.id === id ? { ...t, ...p, updatedAt: new Date().toISOString() } : t) })),
      deleteTemplate: (id) => set((st) => ({ templates: st.templates.filter((t) => t.id !== id) })),
      setActiveTemplate: (t) => set({ activeTemplate: { ...t } }),
      updateActiveTemplate: (patch) => set((st) => ({ activeTemplate: { ...st.activeTemplate, ...patch } })),
      updateTextField: (fieldId, patch) => set((st) => ({
        activeTemplate: {
          ...st.activeTemplate,
          textFields: {
            ...st.activeTemplate.textFields,
            [fieldId]: { ...st.activeTemplate.textFields[fieldId], ...patch },
          },
        },
      })),
      updateComposition: (patch) => set((st) => ({
        activeTemplate: { ...st.activeTemplate, composition: { ...st.activeTemplate.composition, ...patch } },
      })),
      updateVisualStyle: (patch) => set((st) => ({
        activeTemplate: { ...st.activeTemplate, visualStyle: { ...st.activeTemplate.visualStyle, ...patch } },
      })),
      updateModelConfig: (patch) => set((st) => ({
        activeTemplate: { ...st.activeTemplate, modelConfig: { ...st.activeTemplate.modelConfig, ...patch } },
      })),
      updatePromptConfig: (patch) => set((st) => ({
        activeTemplate: { ...st.activeTemplate, promptConfig: { ...st.activeTemplate.promptConfig, ...patch } },
      })),
      saveActiveTemplateAs: (name) => {
        const t = get().activeTemplate
        const newT: CoverTemplate = { ...t, id: uid(), name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1 }
        set((st) => ({ templates: [...st.templates, newT] }))
      },

      // ── Preset Actions ──
      addPreset: (p) => set((st) => ({ presets: [...st.presets, p] })),
      updatePreset: (id, p) => set((st) => ({ presets: st.presets.map((pr) => pr.id === id ? { ...pr, ...p } : pr) })),
      deletePreset: (id) => set((st) => ({ presets: st.presets.filter((p) => p.id !== id) })),
      applyPreset: (id) => {
        const preset = get().presets.find((p) => p.id === id)
        if (!preset) return
        set((st) => ({
          activeTemplate: {
            ...st.activeTemplate,
            ...(preset.visualStyle ? { visualStyle: { ...st.activeTemplate.visualStyle, ...preset.visualStyle } } : {}),
            ...(preset.promptConfig ? { promptConfig: { ...st.activeTemplate.promptConfig, ...preset.promptConfig } } : {}),
            ...(preset.modelConfig ? { modelConfig: { ...st.activeTemplate.modelConfig, ...preset.modelConfig } } : {}),
          },
          currentPresetId: id,
        }))
      },

      // ── Asset Actions ──
      addAsset: (a) => set((st) => ({ assets: [...st.assets, a] })),
      updateAsset: (id, p) => set((st) => ({ assets: st.assets.map((a) => a.id === id ? { ...a, ...p } : a) })),
      deleteAsset: (id) => set((st) => ({ assets: st.assets.filter((a) => a.id !== id) })),

      // ── Job Actions ──
      addJob: (j) => set((st) => ({ jobs: [j, ...st.jobs] })),
      updateJob: (id, p) => set((st) => ({ jobs: st.jobs.map((j) => j.id === id ? { ...j, ...p } : j) })),
      addResult: (jobId, r) => set((st) => ({
        jobs: st.jobs.map((j) => j.id === jobId ? { ...j, results: [...j.results, r] } : j),
      })),

      // ── History ──
      addHistoryEntry: (e) => set((st) => ({ history: [e, ...st.history].slice(0, 200) })),

      // ── Batch ──
      setBatchItems: (items) => set({ batchItems: items }),
      updateBatchItem: (idx, patch) => set((st) => ({
        batchItems: st.batchItems.map((b, i) => i === idx ? { ...b, ...patch } : b),
      })),

      // ── Generation ──
      isGenerating: false,
      generationProgress: 0,

      generateCovers: async (count = 1) => {
        const st = get()
        const jobId = uid()
        const job: GenerationJob = {
          id: jobId,
          title: st.currentTitle || 'Без названия',
          subtitle: st.currentSubtitle,
          caption: st.currentCaption,
          seriesId: st.currentSeriesId,
          templateId: st.currentTemplateId,
          photoUrl: st.currentPhotoUrl,
          extraPhotos: st.currentExtraPhotos,
          promptConfig: st.activeTemplate.promptConfig,
          modelConfig: st.activeTemplate.modelConfig,
          status: 'running',
          results: [],
          createdAt: new Date().toISOString(),
        }
        set({ isGenerating: true, generationProgress: 0 })
        get().addJob(job)

        try {
          const falKey = import.meta.env.VITE_FAL_KEY
          const model = st.activeTemplate.modelConfig.imageModel
          const prompt = [
            st.activeTemplate.promptConfig.base,
            st.activeTemplate.promptConfig.style,
            st.activeTemplate.promptConfig.character,
            st.activeTemplate.promptConfig.background,
            `Title: "${st.currentTitle}"`,
          ].filter(Boolean).join('. ')

          for (let i = 0; i < count; i++) {
            set({ generationProgress: Math.round(((i) / count) * 100) })

            const resp = await fetch(`https://fal.run/${model}`, {
              method: 'POST',
              headers: {
                'Authorization': `Key ${falKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                prompt,
                negative_prompt: st.activeTemplate.promptConfig.negative,
                image_size: { width: 1280, height: 720 },
                num_images: 1,
                ...(st.currentPhotoUrl ? { image_url: st.currentPhotoUrl } : {}),
              }),
            })

            if (!resp.ok) throw new Error(`fal.ai error: ${resp.status}`)
            const data = await resp.json()
            const imageUrl = data?.images?.[0]?.url || data?.image?.url || ''

            const result: GenerationResult = {
              id: uid(), jobId,
              imageUrl,
              model,
              prompt,
              createdAt: new Date().toISOString(),
            }
            get().addResult(jobId, result)
            set({ generationProgress: Math.round(((i + 1) / count) * 100) })
          }

          get().updateJob(jobId, { status: 'done', completedAt: new Date().toISOString() })
          get().addHistoryEntry({
            id: uid(), jobId,
            action: 'generate',
            snapshot: { title: st.currentTitle, templateId: st.currentTemplateId },
            timestamp: new Date().toISOString(),
            label: `Генерация: ${st.currentTitle}`,
          })
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err)
          get().updateJob(jobId, { status: 'error', error: msg })
        } finally {
          set({ isGenerating: false, generationProgress: 0 })
        }
      },
    }),
    {
      name: 'cover-admin-store',
      partialize: (st) => ({
        series: st.series,
        templates: st.templates,
        presets: st.presets,
        assets: st.assets,
        jobs: st.jobs,
        history: st.history,
        activeTemplate: st.activeTemplate,
        currentSeriesId: st.currentSeriesId,
        currentTemplateId: st.currentTemplateId,
      }),
    }
  )
)
