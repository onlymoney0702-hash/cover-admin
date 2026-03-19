import { useStore } from '../../store'
import { Card, SectionTitle, Toggle, Badge, Label, Input, Button, Divider } from '../ui'
import type { GenerationRule } from '../../types'
import { BookOpen, Plus } from 'lucide-react'

const RULE_DESCRIPTIONS: Record<string, string> = {
  no_face_cover: 'Алгоритм определяет область лица и гарантирует, что текстовые блоки не перекрывают его. Использует face detection.',
  safe_zone: 'Все текстовые элементы остаются внутри заданных безопасных зон. YouTube обрезает края на некоторых устройствах.',
  auto_shrink: 'Если заголовок не помещается в блок при текущем размере шрифта, он автоматически уменьшается до минимального.',
  auto_wrap: 'При превышении лимита символов текст переносится на следующую строку, не выходя за границы блока.',
  stroke_on_light: 'На светлом фоне текст получает тёмную обводку для читаемости. Светлость фона определяется автоматически.',
  backdrop_on_noise: 'На шумном/текстурированном фоне добавляется полупрозрачная подложка под текст.',
}

const RULE_ICONS: Record<string, string> = {
  no_face_cover: '👤',
  safe_zone: '📐',
  auto_shrink: 'Aa',
  auto_wrap: '↩',
  stroke_on_light: '✏️',
  backdrop_on_noise: '▪️',
}

export function Rules() {
  const { activeTemplate, updateActiveTemplate } = useStore()
  const rules = activeTemplate.rules

  const toggleRule = (id: string) => {
    const updated = rules.map((r) => r.id === id ? { ...r, enabled: !r.enabled } : r)
    updateActiveTemplate({ rules: updated })
  }

  const addCustomRule = () => {
    const newRule: GenerationRule = {
      id: Math.random().toString(36).slice(2),
      name: 'Новое правило',
      enabled: false,
      type: 'custom',
    }
    updateActiveTemplate({ rules: [...rules, newRule] })
  }

  const updateRuleName = (id: string, name: string) => {
    const updated = rules.map((r) => r.id === id ? { ...r, name } : r)
    updateActiveTemplate({ rules: updated })
  }

  const deleteRule = (id: string) => {
    updateActiveTemplate({ rules: rules.filter((r) => r.id !== id) })
  }

  const enabledCount = rules.filter((r) => r.enabled).length

  return (
    <div className="space-y-5">
      <SectionTitle sub="Автоматические правила для корректной генерации">Правила генерации</SectionTitle>

      {/* Stats */}
      <div className="flex gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex-1 text-center">
          <p className="text-2xl font-bold text-zinc-100">{enabledCount}</p>
          <p className="text-xs text-zinc-500 mt-1">Активных правил</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex-1 text-center">
          <p className="text-2xl font-bold text-zinc-100">{rules.length - enabledCount}</p>
          <p className="text-xs text-zinc-500 mt-1">Отключённых</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex-1 text-center">
          <p className="text-2xl font-bold text-zinc-100">{rules.length}</p>
          <p className="text-xs text-zinc-500 mt-1">Всего правил</p>
        </div>
      </div>

      {/* Rules */}
      <div className="space-y-3">
        {rules.map((rule) => (
          <Card key={rule.id} className={`transition-all ${rule.enabled ? '' : 'opacity-60'}`}>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-base flex-shrink-0">
                {RULE_ICONS[rule.type] ?? '⚙️'}
              </div>

              <div className="flex-1 min-w-0">
                {rule.type === 'custom' ? (
                  <Input value={rule.name} onChange={(e) => updateRuleName(rule.id, e.target.value)} className="text-sm mb-1" />
                ) : (
                  <p className="text-sm font-medium text-zinc-200 mb-1">{rule.name}</p>
                )}
                <p className="text-xs text-zinc-500 leading-relaxed">
                  {RULE_DESCRIPTIONS[rule.type] ?? 'Кастомное правило'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge color={rule.type === 'custom' ? 'zinc' : 'blue'}>{rule.type}</Badge>
                  {rule.enabled && <Badge color="green">Активно</Badge>}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <Toggle checked={rule.enabled} onChange={() => toggleRule(rule.id)} />
                {rule.type === 'custom' && (
                  <button onClick={() => deleteRule(rule.id)} className="text-xs text-zinc-700 hover:text-red-400 transition-colors">удалить</button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button variant="secondary" onClick={addCustomRule} className="flex items-center gap-2">
        <Plus size={14} /> Добавить правило
      </Button>

      <Divider label="Приоритет правил" />

      <Card className="bg-zinc-950">
        <p className="text-xs text-zinc-400 mb-3">Правила применяются в следующем порядке при каждой генерации:</p>
        <ol className="space-y-2">
          {rules.filter((r) => r.enabled).map((r, i) => (
            <li key={r.id} className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="w-5 h-5 bg-red-600/20 text-red-400 rounded text-[10px] flex items-center justify-center font-bold">{i + 1}</span>
              {r.name}
            </li>
          ))}
          {enabledCount === 0 && <li className="text-xs text-zinc-600">Нет активных правил</li>}
        </ol>
      </Card>
    </div>
  )
}
