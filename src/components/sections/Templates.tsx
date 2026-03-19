import { useState } from 'react'
import { useStore } from '../../store'
import { Card, SectionTitle, Label, Input, Button, Badge, EmptyState, Divider } from '../ui'
import type { CoverTemplate } from '../../types'
import { LayoutTemplate, Copy, Trash2, Edit3, Star, Plus } from 'lucide-react'

const uid = () => Math.random().toString(36).slice(2)

export function Templates() {
  const { templates, activeTemplate, setActiveTemplate, addTemplate, updateTemplate, deleteTemplate, saveActiveTemplateAs, series } = useStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [createName, setCreateName] = useState('')

  const handleSaveAs = () => {
    if (!createName.trim()) return
    saveActiveTemplateAs(createName.trim())
    setCreateName('')
    setShowCreate(false)
  }

  const handleDuplicate = (t: CoverTemplate) => {
    const newT: CoverTemplate = {
      ...t,
      id: uid(),
      name: `${t.name} (копия)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    }
    addTemplate(newT)
  }

  return (
    <div className="space-y-5">
      <SectionTitle sub="Сохранённые шаблоны обложек">Шаблоны</SectionTitle>

      {/* Create new */}
      <div className="flex gap-3">
        {showCreate ? (
          <>
            <Input value={createName} onChange={(e) => setCreateName(e.target.value)} placeholder="Название нового шаблона..." className="flex-1"
              onKeyDown={(e) => e.key === 'Enter' && handleSaveAs()} />
            <Button variant="primary" onClick={handleSaveAs}>Сохранить</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Отмена</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setShowCreate(true)} className="flex items-center gap-2">
            <Plus size={14} /> Создать из текущего шаблона
          </Button>
        )}
      </div>

      {/* Templates list */}
      {templates.length === 0 ? (
        <EmptyState icon={<LayoutTemplate />} title="Нет шаблонов" desc="Создайте первый шаблон из текущих настроек" />
      ) : (
        <div className="space-y-3">
          {templates.map((t) => {
            const ser = series.find((s) => s.id === t.seriesId)
            const isActive = activeTemplate.id === t.id
            const isEditing = editingId === t.id

            return (
              <Card key={t.id} className={`transition-all ${isActive ? 'border-red-500/50 bg-red-950/10' : ''}`}>
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? 'bg-red-600' : 'bg-zinc-800'}`}>
                    <LayoutTemplate size={16} className={isActive ? 'text-white' : 'text-zinc-500'} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <Input value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1 text-sm" autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { updateTemplate(t.id, { name: newName }); setEditingId(null) }
                            if (e.key === 'Escape') setEditingId(null)
                          }} />
                        <Button variant="primary" size="sm" onClick={() => { updateTemplate(t.id, { name: newName }); setEditingId(null) }}>OK</Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-zinc-200">{t.name}</p>
                        {isActive && <Badge color="red">Активный</Badge>}
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-[10px] text-zinc-600">
                      {ser && <span>{ser.name}</span>}
                      <span>v{t.version}</span>
                      <span>{new Date(t.updatedAt).toLocaleDateString('ru')}</span>
                      <span>{Object.keys(t.textFields).length} полей</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {t.rules.filter((r) => r.enabled).map((r) => (
                        <span key={r.id} className="text-[9px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">{r.name}</span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    {!isActive && (
                      <Button variant="primary" size="sm" onClick={() => setActiveTemplate(t)}>Выбрать</Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => { setEditingId(t.id); setNewName(t.name) }} className="flex items-center gap-1">
                      <Edit3 size={11} /> Ред.
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handleDuplicate(t)} className="flex items-center gap-1">
                      <Copy size={11} /> Копия
                    </Button>
                    {t.id !== 'default' && (
                      <Button variant="danger" size="sm" onClick={() => deleteTemplate(t.id)} className="flex items-center gap-1">
                        <Trash2 size={11} /> Удал.
                      </Button>
                    )}
                  </div>
                </div>

                {/* Template details (expanded) */}
                {isActive && (
                  <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-3 gap-4 text-[10px] text-zinc-500">
                    <div>
                      <p className="text-zinc-400 font-medium mb-1">Модель</p>
                      <p className="truncate">{t.modelConfig.imageModel}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400 font-medium mb-1">Стиль</p>
                      <p>{t.visualStyle.stylePreset}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400 font-medium mb-1">Правила</p>
                      <p>{t.rules.filter((r) => r.enabled).length} активных</p>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
