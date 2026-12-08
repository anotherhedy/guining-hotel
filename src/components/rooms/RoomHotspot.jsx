import { useLayoutEffect, useRef, useState } from 'react'
import EvidenceVisual from './EvidenceVisual'

export default function RoomHotspot({ at, label, onClick, collected = false, artwork, children }) {
  const [x, y, width, height] = at
  return (
    <div
      className="hotel-hotspot"
      style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}
      data-align={x < 27 ? 'start' : x > 73 ? 'end' : 'center'}
    >
      <button type="button" className="hotel-hit" aria-label={label} data-collected={collected} onClick={onClick}>
        {artwork}
        <span className="hotel-hit-label" aria-hidden="true">
          {label}
          {collected && <em className="hotel-hit-collected">已收录</em>}
        </span>
      </button>
      {children && <div className="hotel-hit-actions">{children}</div>}
    </div>
  )
}

export function SceneInspection({ title, children, onClose, scene }) {
  const dialog = useRef(null)
  useLayoutEffect(() => { dialog.current.showModal() }, [])
  return (
    <dialog ref={dialog} className="hotel-inspection evidence-inspection" aria-label={title}
      onClose={event => { event.stopPropagation(); onClose?.() }} onClick={event => {
        event.stopPropagation()
        if (event.target === event.currentTarget) dialog.current.close()
      }}>
      <header className="hotel-inspection-header">
        <h2>{title}</h2>
        <button type="button" aria-label="关闭查验" onClick={() => dialog.current.close()}>×</button>
      </header>
      {scene?.detailSrc ? <div className={`inspection-state-objects ${scene.kind || ''}`}>
        <img className="inspection-state-image" src={scene.detailSrc} alt={scene.alt || ''} draggable="false" />
        <div className="inspection-object-actions">{children}</div>
      </div> : <>
        {scene && <div className="inspection-scene-crop" aria-hidden="true"
          style={{ backgroundImage: `url(${scene.src})`, backgroundPosition: `${scene.x}% ${scene.y}%` }} />}
        <div className="evidence-inspection-body">{children}</div>
      </>}
    </dialog>
  )
}

export function CollectAction({ onClick, clue, onClose }) {
  const [filed, setFiled] = useState(false)
  return (
    <SceneInspection title={clue?.clueName || '证物查验'} onClose={onClose}>
      <EvidenceVisual id={clue?.clueId} />
      <p>{clue?.clueDesc}</p>
      <button type="button" className="hotel-collect-action" disabled={filed} onClick={event => {
        onClick(event)
        event.currentTarget.closest('dialog').querySelector('button').focus()
        setFiled(true)
      }}>{filed ? '已收录' : '收录线索'}</button>
      <span className="evidence-status" role="status">{filed ? '已收录至线索栏。' : ''}</span>
    </SceneInspection>
  )
}
