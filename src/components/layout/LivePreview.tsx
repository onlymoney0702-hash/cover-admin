import { useStore } from '../../store'
import { useState } from 'react'
import clsx from 'clsx'
import { Maximize2, RefreshCw, Download, Eye, EyeOff } from 'lucide-react'

export function LivePreview() {
  const { activeTemplate, currentTitle, currentTitleRed, currentSubtitle, currentCaption, currentPhotoUrl, jobs, isGenerating, generationProgress } = useStore()
  const [showOverlay, setShowOverlay] = useState(true)
  const [zoom, setZoom] = useState(false)

  const { textFields, visualStyle, composition } = activeTemplate
  const tf = textFields

  // Latest result image
  const latestJob = jobs.find((j) => j.status === 'done' && j.results.length > 0)
  const latestResult = latestJob?.results[latestJob.results.length - 1]

  const filterStyle = [
    visualStyle.brightness !== 0 ? `brightness(${1 + visualStyle.brightness / 100})` : '',
    visualStyle.contrast !== 0 ? `contrast(${1 + visualStyle.contrast / 100})` : '',
    visualStyle.saturation !== 0 ? `saturate(${1 + visualStyle.saturation / 100})` : '',
  ].filter(Boolean).join(' ') || undefined

  return (
    <div className="w-[360px] flex-shrink-0 bg-zinc-950 border-l border-zinc-800 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <span className="text-xs font-medium text-zinc-400">Live Preview</span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setShowOverlay((v) => !v)}
            className="text-zinc-600 hover:text-zinc-300 transition-colors p-1">
            {showOverlay ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>
          <button onClick={() => setZoom((v) => !v)}
            className="text-zinc-600 hover:text-zinc-300 transition-colors p-1">
            <Maximize2 size={13} />
          </button>
        </div>
      </div>

      {/* Canvas preview (16:9 → 320×180 in sidebar) */}
      <div className="flex-1 flex flex-col items-center justify-start p-4 overflow-y-auto">
        <div className={clsx('relative bg-black overflow-hidden', zoom ? 'w-full' : 'w-full')}
          style={{ aspectRatio: '16/9', borderRadius: '6px' }}>

          {/* BG */}
          <div className="absolute inset-0" style={{
            background: latestResult
              ? undefined
              : visualStyle.bgGradient || visualStyle.bgColor,
            filter: filterStyle,
          }} />

          {/* Generated image */}
          {latestResult?.imageUrl && (
            <img src={latestResult.imageUrl} alt="preview"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: filterStyle }} />
          )}

          {/* Photo placeholder */}
          {!latestResult && currentPhotoUrl && (
            <img src={currentPhotoUrl} alt="ref"
              className="absolute right-0 top-0 h-full object-cover opacity-60"
              style={{ width: `${100 - (composition.textZone.w / 12.8)}%` }} />
          )}

          {/* Dark overlay gradient */}
          {showOverlay && (
            <div className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.1) 100%)' }} />
          )}

          {/* Vignette */}
          {visualStyle.vignette > 0 && (
            <div className="absolute inset-0" style={{
              background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${visualStyle.vignette / 100}) 100%)`
            }} />
          )}

          {/* Text overlay */}
          {showOverlay && (
            <div className="absolute inset-0" style={{ transform: 'scale(0.25)', transformOrigin: 'top left', width: '400%', height: '400%' }}>
              {/* Badge */}
              {tf.badge?.enabled && (
                <div style={{
                  position: 'absolute',
                  left: tf.badge.x,
                  top: tf.badge.y,
                  fontFamily: tf.badge.fontFamily,
                  fontSize: tf.badge.fontSize,
                  color: '#fff',
                  background: 'rgba(239,68,68,0.9)',
                  padding: '4px 12px',
                  borderRadius: 4,
                  fontWeight: 700,
                  letterSpacing: 1,
                }}>
                  {tf.badge.defaultValue}
                </div>
              )}

              {/* Red accent bar */}
              <div style={{ position: 'absolute', left: 36, top: 148, width: 5, height: 402, background: '#ef4444', borderRadius: 2 }} />

              {/* Title */}
              {tf.title?.enabled && currentTitle && (
                <div style={{
                  position: 'absolute',
                  left: tf.title.x,
                  top: tf.title.y,
                  fontFamily: tf.title.fontFamily,
                  fontSize: tf.title.fontSize,
                  fontWeight: 900,
                  color: tf.title.color,
                  maxWidth: tf.title.blockWidth,
                  lineHeight: tf.title.lineHeight,
                  textShadow: `${tf.title.shadowOffsetX}px ${tf.title.shadowOffsetY}px ${tf.title.shadowBlur}px ${tf.title.shadowColor}`,
                  fontStyle: 'italic',
                }}>
                  {currentTitle}
                </div>
              )}

              {/* Red title line */}
              {tf.titleRed?.enabled && currentTitleRed && (
                <div style={{
                  position: 'absolute',
                  left: tf.titleRed.x,
                  top: tf.titleRed.y,
                  fontFamily: tf.titleRed.fontFamily,
                  fontSize: tf.titleRed.fontSize,
                  fontWeight: 900,
                  color: '#ef4444',
                  maxWidth: tf.titleRed.blockWidth,
                  lineHeight: tf.titleRed.lineHeight,
                  fontStyle: 'italic',
                  textShadow: `2px 4px 12px rgba(0,0,0,0.8)`,
                }}>
                  {currentTitleRed}
                </div>
              )}

              {/* Subtitle */}
              {tf.subtitle?.enabled && currentSubtitle && (
                <div style={{
                  position: 'absolute',
                  left: tf.subtitle.x,
                  top: tf.subtitle.y,
                  fontFamily: tf.subtitle.fontFamily,
                  fontSize: tf.subtitle.fontSize,
                  color: tf.subtitle.color,
                  maxWidth: tf.subtitle.blockWidth,
                }}>
                  {currentSubtitle}
                </div>
              )}
            </div>
          )}

          {/* Generation progress */}
          {isGenerating && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2">
              <RefreshCw size={20} className="text-red-400 animate-spin" />
              <span className="text-xs text-zinc-300">{generationProgress}%</span>
              <div className="w-24 h-1 bg-zinc-700 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 transition-all" style={{ width: `${generationProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Canvas info */}
        <div className="flex justify-between w-full mt-2 text-[10px] text-zinc-600">
          <span>1280 × 720</span>
          <span>YouTube Thumbnail</span>
        </div>

        {/* Results grid */}
        {latestJob && latestJob.results.length > 1 && (
          <div className="w-full mt-4">
            <p className="text-xs text-zinc-500 mb-2">Варианты</p>
            <div className="grid grid-cols-2 gap-2">
              {latestJob.results.map((r) => (
                <div key={r.id} className="relative aspect-video bg-zinc-800 rounded overflow-hidden cursor-pointer group">
                  <img src={r.imageUrl} alt="" className="w-full h-full object-cover" />
                  <a href={r.imageUrl} download
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Download size={14} className="text-white" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick stats */}
        <div className="w-full mt-4 space-y-2">
          <div className="bg-zinc-900 rounded-lg p-3 border border-zinc-800">
            <p className="text-[10px] text-zinc-500 mb-1.5">Текущие настройки</p>
            <div className="space-y-1 text-[10px] text-zinc-400">
              <div className="flex justify-between">
                <span>Шаблон</span>
                <span className="text-zinc-300 truncate max-w-[140px]">{activeTemplate.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Модель</span>
                <span className="text-zinc-300 truncate max-w-[140px]">{activeTemplate.modelConfig.imageModel}</span>
              </div>
              <div className="flex justify-between">
                <span>Стиль</span>
                <span className="text-zinc-300">{activeTemplate.visualStyle.stylePreset}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
