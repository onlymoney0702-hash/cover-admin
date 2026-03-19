import { useStore } from '../../store'
import { Card, SectionTitle, Badge, Button, EmptyState, Select } from '../ui'
import { Clock, Download, RotateCcw, Eye, Trash2 } from 'lucide-react'
import { useState } from 'react'

export function History() {
  const { jobs, history } = useStore()
  const [filter, setFilter] = useState<'all' | 'done' | 'error'>('all')
  const [selectedJob, setSelectedJob] = useState<string | null>(null)

  const filtered = jobs.filter((j) => filter === 'all' ? true : j.status === filter)
  const selected = jobs.find((j) => j.id === selectedJob)

  const formatDate = (s: string) => new Date(s).toLocaleString('ru', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

  return (
    <div className="space-y-5">
      <SectionTitle sub="Все генерации и их результаты">История и версии</SectionTitle>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Всего', val: jobs.length, color: 'text-zinc-100' },
          { label: 'Готово', val: jobs.filter((j) => j.status === 'done').length, color: 'text-green-400' },
          { label: 'В процессе', val: jobs.filter((j) => j.status === 'running').length, color: 'text-yellow-400' },
          { label: 'Ошибок', val: jobs.filter((j) => j.status === 'error').length, color: 'text-red-400' },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-xs text-zinc-600 mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'done', 'error'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${filter === f ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'}`}>
            {f === 'all' ? 'Все' : f === 'done' ? 'Готовые' : 'С ошибками'}
          </button>
        ))}
      </div>

      {/* List + Detail */}
      <div className="flex gap-4">
        <div className="flex-1 space-y-2">
          {filtered.length === 0 ? (
            <EmptyState icon={<Clock />} title="Нет генераций" desc="Нажмите Сгенерировать в разделе Генератор" />
          ) : (
            filtered.map((job) => (
              <Card key={job.id}
                className={`cursor-pointer hover:border-zinc-600 transition-all ${selectedJob === job.id ? 'border-zinc-500' : ''}`}
                onClick={() => setSelectedJob(job.id === selectedJob ? null : job.id)}>
                <div className="flex items-start gap-3">
                  {/* Thumbnail */}
                  {job.results[0]?.imageUrl ? (
                    <img src={job.results[0].imageUrl} alt="" className="w-20 h-12 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-20 h-12 bg-zinc-800 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <Clock size={14} className="text-zinc-600" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate">{job.title}</p>
                    {job.subtitle && <p className="text-xs text-zinc-500 truncate">{job.subtitle}</p>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-zinc-600">{formatDate(job.createdAt)}</span>
                      <span className="text-[10px] text-zinc-600">{job.results.length} вариант(ов)</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge color={job.status === 'done' ? 'green' : job.status === 'error' ? 'red' : job.status === 'running' ? 'yellow' : 'zinc'}>
                      {job.status === 'done' ? 'Готово' : job.status === 'error' ? 'Ошибка' : job.status === 'running' ? 'Генерация' : 'Ожидание'}
                    </Badge>
                  </div>
                </div>

                {/* Expanded results */}
                {selectedJob === job.id && job.results.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-zinc-800">
                    <p className="text-xs text-zinc-500 mb-2">Результаты:</p>
                    <div className="grid grid-cols-4 gap-2">
                      {job.results.map((r) => (
                        <div key={r.id} className="relative group aspect-video bg-zinc-800 rounded overflow-hidden">
                          <img src={r.imageUrl} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <a href={r.imageUrl} download target="_blank" rel="noreferrer"
                              className="text-white hover:text-zinc-300 transition-colors">
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                    {job.error && (
                      <div className="mt-2 p-2 bg-red-950/40 border border-red-900/50 rounded text-xs text-red-400 font-mono">
                        {job.error}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>

      {/* History log */}
      {history.length > 0 && (
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3">Лог действий</p>
          <div className="space-y-1">
            {history.slice(0, 20).map((e) => (
              <div key={e.id} className="flex items-center gap-3 p-2 bg-zinc-900 rounded text-xs text-zinc-500">
                <span className="text-[10px] font-mono text-zinc-700 w-32 flex-shrink-0">{formatDate(e.timestamp)}</span>
                <Badge color={e.action === 'generate' ? 'blue' : 'zinc'}>{e.action}</Badge>
                <span>{e.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
