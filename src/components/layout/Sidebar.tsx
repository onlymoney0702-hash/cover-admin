import clsx from 'clsx'
import { useStore } from '../../store'
import type { Section } from '../../types'
import {
  Layers, Type, AlignLeft, LayoutTemplate, Palette, Cpu,
  ImageIcon, Copy, Sliders, BookOpen, List, Clock, Download, Settings,
  ChevronLeft, ChevronRight, Zap,
} from 'lucide-react'

const NAV: { id: Section; label: string; icon: React.ReactNode; group?: string }[] = [
  { id: 'generator', label: 'Генератор', icon: <Zap size={16} />, group: 'main' },
  { id: 'texts', label: 'Тексты', icon: <Type size={16} />, group: 'design' },
  { id: 'fonts', label: 'Шрифты', icon: <AlignLeft size={16} />, group: 'design' },
  { id: 'composition', label: 'Композиция', icon: <Layers size={16} />, group: 'design' },
  { id: 'visual', label: 'Визуальный стиль', icon: <Palette size={16} />, group: 'design' },
  { id: 'model', label: 'Модель и пайплайн', icon: <Cpu size={16} />, group: 'ai' },
  { id: 'assets', label: 'Фото и ассеты', icon: <ImageIcon size={16} />, group: 'ai' },
  { id: 'templates', label: 'Шаблоны', icon: <LayoutTemplate size={16} />, group: 'library' },
  { id: 'presets', label: 'Пресеты', icon: <Copy size={16} />, group: 'library' },
  { id: 'rules', label: 'Правила генерации', icon: <BookOpen size={16} />, group: 'library' },
  { id: 'batch', label: 'Пакетная генерация', icon: <List size={16} />, group: 'ops' },
  { id: 'history', label: 'История и версии', icon: <Clock size={16} />, group: 'ops' },
  { id: 'export', label: 'Экспорт', icon: <Download size={16} />, group: 'ops' },
  { id: 'settings', label: 'Системные настройки', icon: <Settings size={16} />, group: 'sys' },
]

const GROUPS: Record<string, string> = {
  main: 'Генерация',
  design: 'Дизайн',
  ai: 'AI / Ассеты',
  library: 'Библиотека',
  ops: 'Операции',
  sys: 'Система',
}

export function Sidebar() {
  const { activeSection, setActiveSection, sidebarCollapsed, toggleSidebar } = useStore()

  const grouped = NAV.reduce<Record<string, typeof NAV>>((acc, item) => {
    const g = item.group ?? 'main'
    if (!acc[g]) acc[g] = []
    acc[g].push(item)
    return acc
  }, {})

  return (
    <aside className={clsx(
      'fixed left-0 top-0 h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col z-40',
      'transition-all duration-200',
      sidebarCollapsed ? 'w-14' : 'w-56'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 py-4 border-b border-zinc-800">
        <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-xs">FP</span>
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate">Cover Admin</p>
            <p className="text-[10px] text-zinc-500 truncate">FINAL PROMPT</p>
          </div>
        )}
        <button onClick={toggleSidebar}
          className="ml-auto text-zinc-600 hover:text-zinc-400 transition-colors flex-shrink-0">
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {Object.entries(grouped).map(([group, items]) => (
          <div key={group} className="mb-1">
            {!sidebarCollapsed && (
              <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider px-3 pt-3 pb-1">
                {GROUPS[group]}
              </p>
            )}
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={clsx(
                  'w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors',
                  'rounded-none',
                  activeSection === item.id
                    ? 'bg-red-600/15 text-red-400 border-r-2 border-red-500'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                )}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-zinc-800 p-3">
        {!sidebarCollapsed ? (
          <div className="text-[10px] text-zinc-700">v1.0.0 · fal.ai + OpenAI</div>
        ) : (
          <div className="w-2 h-2 rounded-full bg-green-500 mx-auto" title="Online" />
        )}
      </div>
    </aside>
  )
}
