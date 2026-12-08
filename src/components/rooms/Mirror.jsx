import { useEffect, useRef, useState } from 'react'
import { drawPoint, drawLine } from '../../vendor/scratchPainter'
import RoomHotspot from './RoomHotspot'
import bloodArt from '../../assets/closeup-mirror-blood.webp'

export default function Mirror({ revealed, collected, onReveal, onCollect }) {
  const dialog = useRef(null)
  const canvas = useRef(null)
  const previous = useRef(null)
  const lastMeasure = useRef(0)
  const initiallyRevealed = useRef(revealed)
  const [progress, setProgress] = useState(revealed ? 100 : 0)

  useEffect(() => {
    const surface = canvas.current
    const context = surface.getContext('2d')
    context.clearRect(0, 0, surface.width, surface.height)
    if (initiallyRevealed.current) return
    context.globalCompositeOperation = 'source-over'
    const dust = context.createLinearGradient(0, 0, surface.width, surface.height)
    dust.addColorStop(0, '#302a2f')
    dust.addColorStop(0.5, '#181418')
    dust.addColorStop(1, '#40353b')
    context.fillStyle = dust
    context.fillRect(0, 0, surface.width, surface.height)
    // Deterministic dust flecks, with no story-bearing shapes or silhouettes.
    context.fillStyle = '#b3a3a016'
    for (let i = 0; i < 1800; i++) {
      context.fillRect((i * 173) % surface.width, (i * 97) % surface.height, 1, 2)
    }
  }, [])

  const pointAt = event => {
    const surface = canvas.current
    const rect = surface.getBoundingClientRect()
    return {
      x: (event.clientX - rect.left) * surface.width / rect.width,
      y: (event.clientY - rect.top) * surface.height / rect.height,
    }
  }

  const measure = () => {
    const surface = canvas.current
    const data = surface.getContext('2d').getImageData(0, 0, surface.width, surface.height).data
    let clearPixels = 0
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 128) clearPixels++
    }
    const percent = Math.round(clearPixels / (data.length / 16) * 100)
    setProgress(percent)
    if (percent >= 60 && !revealed) onReveal()
  }

  const stop = event => {
    previous.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    measure()
  }

  return (
    <>
      <RoomHotspot at={[16.5, 32.7, 19, 19]} label="查验镜子" collected={collected} onClick={event => {
        event.stopPropagation()
        dialog.current.showModal()
      }} />
      <dialog
        className="hotel-inspection mirror-inspection"
        ref={dialog}
        aria-labelledby="mirror-title"
        onClose={() => { previous.current = null }}
        onClick={event => {
          event.stopPropagation()
          if (event.target === event.currentTarget) dialog.current.close()
        }}
      >
        <header className="hotel-inspection-header">
          <h2 id="mirror-title">镜子</h2>
          <button type="button" aria-label="关闭镜子" onClick={() => dialog.current.close()}>×</button>
        </header>
        <div className={`mirror-surface ${revealed ? 'can-file' : ''}`}>
          <span className="mirror-writing" aria-hidden={!revealed}><img src={bloodArt} alt="对不起" draggable="false" /></span>
          <canvas
            ref={canvas}
            width={640}
            height={360}
            aria-label="按住鼠标拖动，擦去镜面灰尘"
            onPointerDown={event => {
              if (event.button !== 0) return
              event.preventDefault()
              event.currentTarget.setPointerCapture(event.pointerId)
              previous.current = pointAt(event)
              drawPoint(event.currentTarget.getContext('2d'), previous.current, 66)
            }}
            onPointerMove={event => {
              if (!previous.current) return
              const next = pointAt(event)
              drawLine(event.currentTarget.getContext('2d'), previous.current, next, 66)
              previous.current = next
              if (event.timeStamp - lastMeasure.current > 160) {
                lastMeasure.current = event.timeStamp
                measure()
              }
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={() => { previous.current = null }}
          />
        </div>
        <footer className="mirror-footer">
          <p role="status">{revealed ? '镜子上用鲜血书写的“对不起”。' : progress > 0 ? '灰尘被抹开，冰冷的镜面倒映出微暗的轮廓……' : '镜面蒙着厚厚的积灰，模糊不清。按住左键擦拭。'}</p>
          <progress max="100" value={progress} aria-label="镜面擦拭进度" />
          {revealed && (collected ? <span className="mirror-collected" role="status">已收录</span> : (
            <button type="button" className="hotel-collect-action" onClick={event => {
              onCollect(event)
            }}>收录线索</button>
          ))}
        </footer>
      </dialog>
    </>
  )
}
