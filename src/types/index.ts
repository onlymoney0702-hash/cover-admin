// ─── Core Entities ───────────────────────────────────────────────────────────

export type SeriesId = string
export type TemplateId = string
export type PresetId = string

export interface Series {
  id: SeriesId
  name: string
  badge: string
  defaultTemplateId?: TemplateId
  defaultFontFamily?: string
  accentColor?: string
  createdAt: string
}

export interface TextFieldConfig {
  enabled: boolean
  label: string
  defaultValue: string
  maxChars: number
  maxWords: number
  maxLines: number
  autoWrap: boolean
  autoShrink: boolean
  uppercase: boolean
  fontSize: number
  fontSizeMin: number
  fontSizeMax: number
  lineHeight: number
  letterSpacing: number
  blockWidth: number
  blockHeight: number
  x: number
  y: number
  align: 'left' | 'center' | 'right'
  color: string
  strokeColor: string
  strokeWidth: number
  shadowColor: string
  shadowBlur: number
  shadowOffsetX: number
  shadowOffsetY: number
  opacity: number
  rotation: number
  safeZone: boolean
  fontFamily: string
  fontWeight: string
}

export interface CompositionConfig {
  heroX: number
  heroY: number
  heroScale: number
  heroSide: 'left' | 'right' | 'center'
  textZone: { x: number; y: number; w: number; h: number }
  logoX: number
  logoY: number
  logoScale: number
  seriesNumX: number
  seriesNumY: number
  safeZoneTop: number
  safeZoneBottom: number
  safeZoneLeft: number
  safeZoneRight: number
  showGrid: boolean
  showGuides: boolean
  layers: LayerConfig[]
}

export interface LayerConfig {
  id: string
  name: string
  zIndex: number
  visible: boolean
  locked: boolean
}

export interface VisualStyle {
  brightness: number
  contrast: number
  saturation: number
  sharpness: number
  grain: number
  glow: number
  vignette: number
  bgColor: string
  bgGradient: string
  bgOverlay: string
  stylePreset: 'clickbait' | 'premium' | 'news' | 'dark' | 'viral' | 'custom'
}

export interface ModelConfig {
  imageModel: string
  bgRemoveModel: string
  upscaleModel: string
  faceEnhanceModel: string
  textLayoutModel: string
}

export interface PromptConfig {
  base: string
  negative: string
  style: string
  character: string
  background: string
  typography: string
}

export interface CoverTemplate {
  id: TemplateId
  name: string
  seriesId?: SeriesId
  thumbnail?: string
  textFields: Record<string, TextFieldConfig>
  composition: CompositionConfig
  visualStyle: VisualStyle
  modelConfig: ModelConfig
  promptConfig: PromptConfig
  rules: GenerationRule[]
  createdAt: string
  updatedAt: string
  version: number
}

export interface Preset {
  id: PresetId
  name: string
  description: string
  visualStyle?: Partial<VisualStyle>
  promptConfig?: Partial<PromptConfig>
  modelConfig?: Partial<ModelConfig>
  textOverrides?: Partial<Record<string, Partial<TextFieldConfig>>>
  createdAt: string
}

export interface GenerationRule {
  id: string
  name: string
  enabled: boolean
  type:
    | 'no_face_cover'
    | 'safe_zone'
    | 'auto_shrink'
    | 'auto_wrap'
    | 'stroke_on_light'
    | 'backdrop_on_noise'
    | 'custom'
  params?: Record<string, unknown>
}

export interface GenerationJob {
  id: string
  title: string
  subtitle?: string
  caption?: string
  seriesId: SeriesId
  templateId: TemplateId
  presetId?: PresetId
  photoUrl?: string
  extraPhotos?: string[]
  promptConfig: PromptConfig
  modelConfig: ModelConfig
  status: 'pending' | 'running' | 'done' | 'error'
  results: GenerationResult[]
  createdAt: string
  completedAt?: string
  error?: string
}

export interface GenerationResult {
  id: string
  jobId: string
  imageUrl: string
  seed?: number
  model: string
  prompt: string
  createdAt: string
  exportedAs?: string[]
}

export interface PhotoAsset {
  id: string
  url: string
  filename: string
  tags: string[]
  seriesId?: SeriesId
  templateId?: TemplateId
  isDefault: boolean
  bgRemoved: boolean
  width: number
  height: number
  uploadedAt: string
}

export interface HistoryEntry {
  id: string
  jobId: string
  action: 'generate' | 'export' | 'template_save' | 'preset_save'
  snapshot: Record<string, unknown>
  timestamp: string
  label: string
}

export interface BatchItem {
  title: string
  subtitle?: string
  caption?: string
  status: 'pending' | 'running' | 'done' | 'error'
  resultUrl?: string
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type Section =
  | 'generator'
  | 'texts'
  | 'fonts'
  | 'composition'
  | 'visual'
  | 'model'
  | 'assets'
  | 'templates'
  | 'presets'
  | 'rules'
  | 'batch'
  | 'history'
  | 'export'
  | 'settings'
