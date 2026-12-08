import { useLayoutEffect, useRef, useState } from 'react'
import cluesData from '../../assets/clues.json'
import storageArt from '../../assets/room203-storage.webp'
import beamArt from '../../assets/room203-beam.webp'
import extinguisherArt from '../../assets/closeup-extinguisher-203.webp'
import brushArt from '../../assets/closeup-brush-203.webp'
import RoomHotspot from './RoomHotspot'
import EvidenceVisual from './EvidenceVisual'
import './Room203.css'

const clues = [...cluesData.room203.collectable, ...cluesData.room203.uncollectable]

// Percentages are measured against the full 3:2 room illustration.
const objects = [
  { id: '20301', label: '旧报纸', x: 22.4, y: 40.1, width: 13, height: 10 },
  { id: '20302', label: '灭火器', x: 24.7, y: 54.7, width: 8, height: 19, closeup: extinguisherArt },
  { id: '20303', label: '房梁碎片', x: 19.5, y: 78, width: 24, height: 10, art: beamArt },
  { id: '20304', label: '画笔', x: 54, y: 70.1, width: 13, height: 10, closeup: brushArt },
  { id: '20305', label: '住户记录碎片', x: 80, y: 51, width: 8, height: 10 },
].map(object => ({
  ...object,
  clue: clues.find(clue => clue.clueId === object.id),
}))

export default function Room203({ onCollect, inventory, isTruth1Unlocked, unlockedHiddenIds }) {
  const [activeObject, setActiveObject] = useState(null)
  const inspector = useRef(null)
  const closeButton = useRef(null)
  const visibleObjects = objects.filter(({ clue }) =>
    !clue.isHidden || isTruth1Unlocked || unlockedHiddenIds.includes(clue.clueId))
  const isCollected = id => inventory.some(item => item.id === id)
  const activeCollected = activeObject && isCollected(activeObject.id)

  useLayoutEffect(() => {
    if (activeObject) inspector.current.showModal()
  }, [activeObject])

  return (
    <>
      <img className="room203-scene" src={storageArt} alt="" draggable="false" />
      {visibleObjects.map(object => (
        <RoomHotspot
          key={object.id}
          at={[object.x, object.y, object.width, object.height]}
          label={`查验${object.label}`}
          collected={isCollected(object.id)}
          artwork={object.art && <img className="room203-object-art" src={object.art} alt="" draggable="false" />}
          onClick={() => setActiveObject(object)}
        />
      ))}
      <dialog
        ref={inspector}
        className="hotel-inspection room203-inspector"
        aria-labelledby="room203-object-title"
        onClose={() => setActiveObject(null)}
        onClick={event => {
          if (event.target === event.currentTarget) inspector.current.close()
        }}
      >
        {activeObject && (
          <article className="room203-evidence">
            <header className="hotel-inspection-header">
              <h2 id="room203-object-title">{activeObject.label}</h2>
              <button ref={closeButton} type="button" aria-label="关闭查验" onClick={() => inspector.current.close()}>×</button>
            </header>
            <div className="room203-closeup">
              <img
                src={activeObject.closeup || activeObject.art || storageArt}
                alt=""
                className={activeObject.closeup ? 'room203-closeup-photo' : activeObject.art ? 'room203-closeup-object' : 'room203-closeup-crop'}
                style={activeObject.closeup ? undefined : {
                  '--subject-x': `${activeObject.x}%`,
                  '--subject-y': `${activeObject.y}%`,
                }}
              />
            </div>
            <div className="room203-evidence-content">
              {!activeObject.closeup && !activeObject.art && <EvidenceVisual key={activeObject.id} id={activeObject.id} />}
              <p>{activeObject.clue.clueDesc}</p>
              {activeObject.clue.isCollect && (
                activeCollected ? <span className="room203-filed" role="status">已收录</span> : (
                  <button
                    type="button"
                    className="room203-file"
                    onClick={() => {
                      onCollect(activeObject.clue)
                      closeButton.current.focus()
                    }}
                  >收录线索</button>
                )
              )}
            </div>
          </article>
        )}
      </dialog>
    </>
  )
}
