import { Card, SectionTitle, Label, Input, Toggle, Button, Divider, Select, Grid } from '../ui'
import { useState } from 'react'
import { Check, Eye, EyeOff } from 'lucide-react'

function KeyField({ label, envKey, desc }: { label: string; envKey: string; desc?: string }) {
  const [show, setShow] = useState(false)
  const [saved, setSaved] = useState(false)
  const val = import.meta.env[envKey] as string ?? ''
  const masked = val ? val.slice(0, 8) + '•'.repeat(20) + val.slice(-4) : ''

  return (
    <Card>
      <div className="flex items-center justify-between mb-1">
        <Label className="mb-0">{label}</Label>
        {val && <span className="text-[10px] bg-green-900/40 text-green-400 px-2 py-0.5 rounded">Подключён</span>}
      </div>
      <div className="flex gap-2">
        <div className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-mono text-zinc-400">
          {show ? val : (val ? masked : 'Не задан в .env')}
        </div>
        <button onClick={() => setShow((v) => !v)} className="text-zinc-600 hover:text-zinc-400 px-2">
          {show ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
      {desc && <p className="text-[10px] text-zinc-600 mt-1">{desc}</p>}
    </Card>
  )
}

export function SystemSettings() {
  const [theme, setTheme] = useState('dark')
  const [autoSave, setAutoSave] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [defaultCount, setDefaultCount] = useState('1')
  const [logLevel, setLogLevel] = useState('info')

  return (
    <div className="space-y-5">
      <SectionTitle sub="Системные параметры и API-ключи">Системные настройки</SectionTitle>

      {/* API Keys */}
      <div>
        <p className="text-sm font-semibold text-zinc-300 mb-3">API Ключи</p>
        <p className="text-xs text-zinc-600 mb-3">Ключи загружаются из файла <code className="bg-zinc-800 px-1 rounded">.env</code> в корне проекта. Никогда не коммитьте их в git.</p>
        <div className="space-y-3">
          <KeyField label="fal.ai (генерация фото/видео)" envKey="VITE_FAL_KEY" desc="Используется для flux-pro/kontext и других моделей генерации" />
          <KeyField label="Anthropic Claude API" envKey="VITE_ANTHROPIC_KEY" desc="Для автогенерации концептов и описаний" />
          <KeyField label="OpenAI GPT-4" envKey="VITE_OPENAI_KEY" desc="Для текстового layout и генерации подписей" />
          <KeyField label="Perplexity AI" envKey="VITE_PERPLEXITY_KEY" desc="Для поиска актуальных новостей и трендов" />
          <KeyField label="ElevenLabs" envKey="VITE_ELEVENLABS_KEY" desc="TTS / STT / дубляж" />
          <KeyField label="Google AI (Gemini)" envKey="VITE_GOOGLE_AI_KEY" desc="Дополнительная модель" />
          <KeyField label="Fly.io Deploy" envKey="VITE_FLYIO_KEY" desc="Деплой на Fly.io" />
        </div>
      </div>

      <Divider label="Интерфейс" />

      <div className="space-y-3">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-200">Автосохранение</p>
            <p className="text-xs text-zinc-500">Сохранять изменения автоматически</p>
          </div>
          <Toggle checked={autoSave} onChange={setAutoSave} />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-200">Уведомления</p>
            <p className="text-xs text-zinc-500">Сообщать о завершении генерации</p>
          </div>
          <Toggle checked={notifications} onChange={setNotifications} />
        </Card>
      </div>

      <Divider label="Генерация" />

      <Grid cols={2}>
        <Card>
          <Label>Кол-во вариантов по умолчанию</Label>
          <Select value={defaultCount} onChange={(e) => setDefaultCount(e.target.value)}>
            <option value="1">1 вариант</option>
            <option value="2">2 варианта</option>
            <option value="4">4 варианта</option>
            <option value="8">8 вариантов</option>
          </Select>
        </Card>
        <Card>
          <Label>Уровень логирования</Label>
          <Select value={logLevel} onChange={(e) => setLogLevel(e.target.value)}>
            <option value="error">Только ошибки</option>
            <option value="info">Информация</option>
            <option value="debug">Отладка</option>
          </Select>
        </Card>
      </Grid>

      <Divider label="Хранилище" />

      <Card>
        <p className="text-sm font-medium text-zinc-200 mb-3">LocalStorage</p>
        <div className="space-y-2 text-xs text-zinc-500">
          <p>Все данные хранятся в localStorage браузера через Zustand persist.</p>
          <p>Для production необходимо подключить PostgreSQL или Supabase.</p>
        </div>
        <div className="flex gap-3 mt-4">
          <Button variant="secondary" size="sm" onClick={() => {
            const data = JSON.stringify(localStorage.getItem('cover-admin-store'))
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
            a.download = 'cover-admin-backup.json'
            a.click()
          }}>
            Экспортировать данные
          </Button>
          <Button variant="danger" size="sm" onClick={() => { if (confirm('Сбросить все данные?')) { localStorage.removeItem('cover-admin-store'); window.location.reload() } }}>
            Сбросить хранилище
          </Button>
        </div>
      </Card>

      <Divider label="Архитектура (дорожная карта)" />

      <div className="space-y-2">
        {[
          { status: 'done', label: 'Frontend React + Zustand + Tailwind' },
          { status: 'done', label: 'Интеграция fal.ai (генерация)' },
          { status: 'done', label: 'LocalStorage persist' },
          { status: 'todo', label: 'Backend Node.js + Fastify API' },
          { status: 'todo', label: 'PostgreSQL + Prisma ORM' },
          { status: 'todo', label: 'Очередь задач (BullMQ + Redis)' },
          { status: 'todo', label: 'S3 / R2 для хранения ассетов' },
          { status: 'todo', label: 'Webhook от fal.ai для async генерации' },
          { status: 'todo', label: 'Деплой на Fly.io' },
        ].map((i) => (
          <div key={i.label} className="flex items-center gap-3 p-2.5 bg-zinc-900 rounded-lg">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${i.status === 'done' ? 'bg-green-500' : 'bg-zinc-700'}`} />
            <span className={`text-xs ${i.status === 'done' ? 'text-zinc-300' : 'text-zinc-600'}`}>{i.label}</span>
            {i.status === 'done' && <Check size={11} className="ml-auto text-green-500" />}
          </div>
        ))}
      </div>
    </div>
  )
}
