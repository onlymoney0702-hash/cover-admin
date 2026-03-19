import { useStore } from './store'
import { Sidebar } from './components/layout/Sidebar'
import { LivePreview } from './components/layout/LivePreview'
import { Generator } from './components/sections/Generator'
import { Texts } from './components/sections/Texts'
import { Fonts } from './components/sections/Fonts'
import { Composition } from './components/sections/Composition'
import { VisualStyle } from './components/sections/VisualStyle'
import { ModelPipeline } from './components/sections/ModelPipeline'
import { PhotoAssets } from './components/sections/PhotoAssets'
import { Templates } from './components/sections/Templates'
import { Presets } from './components/sections/Presets'
import { Rules } from './components/sections/Rules'
import { BatchGen } from './components/sections/BatchGen'
import { History } from './components/sections/History'
import { Export } from './components/sections/Export'
import { SystemSettings } from './components/sections/SystemSettings'
import clsx from 'clsx'

const SECTION_MAP = {
  generator: Generator,
  texts: Texts,
  fonts: Fonts,
  composition: Composition,
  visual: VisualStyle,
  model: ModelPipeline,
  assets: PhotoAssets,
  templates: Templates,
  presets: Presets,
  rules: Rules,
  batch: BatchGen,
  history: History,
  export: Export,
  settings: SystemSettings,
}

export function App() {
  const { activeSection, sidebarCollapsed, isGenerating } = useStore()
  const Section = SECTION_MAP[activeSection]

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      <Sidebar />

      {/* Main content */}
      <main className={clsx(
        'flex-1 flex overflow-hidden transition-all duration-200',
        sidebarCollapsed ? 'ml-14' : 'ml-56'
      )}>
        {/* Content area */}
        <div className="flex-1 overflow-y-auto">
          {/* Top bar */}
          <div className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs text-zinc-600">Cover Admin</span>
              <span className="text-zinc-700">/</span>
              <span className="text-xs text-zinc-300 capitalize">{activeSection}</span>
            </div>
            {isGenerating && (
              <div className="ml-auto flex items-center gap-2 text-xs text-red-400 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Генерирую...
              </div>
            )}
          </div>

          {/* Section content */}
          <div className="p-6 max-w-3xl">
            <Section />
          </div>
        </div>

        {/* Live Preview panel */}
        <LivePreview />
      </main>
    </div>
  )
}
