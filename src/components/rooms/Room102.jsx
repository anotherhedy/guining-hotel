import { gameStorage as localStorage } from '../../gameStorage'
import React, { useState, useEffect } from 'react'
import cluesData from '../../assets/clues.json'
import RoomHotspot, { CollectAction } from './RoomHotspot'
// ✅ 导入两张蜡笔画图片
import drawing10203 from '../../assets/drawing-10203.png'
import drawing10206 from '../../assets/drawing-10206.png'
import './Room102.css'

const Room102 = ({ onCollect, onShowDetail, inventory, unlockedHiddenIds }) => {
  const collectable = cluesData.room102.collectable
  const uncollectable = cluesData.room102.uncollectable
  
  const [activeClueId, setActiveClueId] = useState(null)
  // ✅ 拼图相关状态
  const [isPuzzleOpen, setIsPuzzleOpen] = useState(false)
  const [activePuzzleId, setActivePuzzleId] = useState(null)
  const [puzzlePieces, setPuzzlePieces] = useState([0, 1, 2, 3])
  const [selectedPiece, setSelectedPiece] = useState(null)
  const [puzzleCompleted, setPuzzleCompleted] = useState(() => {
    const saved = localStorage.getItem('room102PuzzleCompleted')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        return {
          '10203': !!parsed['10203'],
          '10206': !!parsed['10206']
        }
      } catch (e) {
        return {
          '10203': false,
          '10206': false
        }
      }
    }
    return {
      '10203': false,
      '10206': false
    }
  })
  
  // ✅ 图片映射
  const DRAWING_IMAGES = {
    '10203': drawing10203,
    '10206': drawing10206
  }
  
  const isCollected = (id) => inventory.some(item => item.id === id)
  const isVisible = (clue) => !clue.isHidden || unlockedHiddenIds.includes(clue.clueId)
  const getCollectable = (id) => collectable.find(c => c.clueId === id)
  const getUncollectable = (id) => uncollectable.find(c => c.clueId === id)
  
  // ✅ 拼图正确顺序
  const CORRECT_ORDER = [0, 1, 2, 3]

  useEffect(() => {
    localStorage.setItem('room102PuzzleCompleted', JSON.stringify(puzzleCompleted))
  }, [puzzleCompleted])
  
  const handleItemClick = (e, clue, isCollectable) => {
    e.stopPropagation()
    if (!clue || !isVisible(clue)) return
    
    // ✅ 特殊处理：蜡笔画需要拼图
    if (clue.clueId === '10203' || clue.clueId === '10206') {
      if (puzzleCompleted[clue.clueId]) {
        // 已拼好
        if (isCollectable && !isCollected(clue.clueId)) {
          // 如果是可收集且未收集，切换收集按钮
          setActiveClueId(activeClueId === clue.clueId ? null : clue.clueId)
        } else {
          // 否则直接查看详情
          onShowDetail({
            id: clue.clueId,
            content: clue.clueDesc,
            title: clue.clueName
          })
        }
      } else {
        // 未拼好，打开拼图界面
        setActivePuzzleId(clue.clueId)
        setIsPuzzleOpen(true)
        resetPuzzle()
      }
      return
    }
    
    if (!isCollectable) {
      onShowDetail({
        id: clue.clueId,
        content: clue.clueDesc,
        title: clue.clueName
      })
      return
    }
    
    if (isCollected(clue.clueId)) {
      onShowDetail({
        id: clue.clueId,
        content: clue.clueDesc,
        title: clue.clueName
      })
      return
    }
    
    setActiveClueId(activeClueId === clue.clueId ? null : clue.clueId)
  }
  
  const handleLabelClick = (e, clue) => {
    e.stopPropagation()
    if (!clue) return
    onCollect(clue)

  }
  
  const handleBgClick = () => {
    setActiveClueId(null)
    // 点击背景也关闭拼图
    if (isPuzzleOpen) {
      setIsPuzzleOpen(false)
      setSelectedPiece(null)
    }
  }
  
  // ✅ 拼图交互：点击交换两块碎片
  const handlePuzzlePieceClick = (gridIndex) => {
    if (selectedPiece === null) {
      // 第一次点击：选中
      setSelectedPiece(gridIndex)
    } else {
      // 第二次点击：交换
      setPuzzlePieces(prev => {
        const newPieces = [...prev]
        ;[newPieces[gridIndex], newPieces[selectedPiece]] = [newPieces[selectedPiece], newPieces[gridIndex]]
        
        // 检查是否拼对
        if (JSON.stringify(newPieces) === JSON.stringify(CORRECT_ORDER)) {
          setPuzzleCompleted(prev => ({ ...prev, [activePuzzleId]: true }))
          
          // 如果是可收集的线索（10203），拼图完成后自动显示收集按钮
          if (activePuzzleId === '10203') {
            setActiveClueId('10203')
          }
          
          setTimeout(() => {
            setIsPuzzleOpen(false)
            setSelectedPiece(null)
          }, 600)
        }
        return newPieces
      })
      setSelectedPiece(null)
    }
  }
  
  // ✅ 重置拼图
  const resetPuzzle = () => {
    setPuzzlePieces([0, 1, 2, 3].sort(() => Math.random() - 0.5))
    setSelectedPiece(null)
  }
  
  // ✅ 预加载图片避免闪烁
  useEffect(() => {
    Object.values(DRAWING_IMAGES).forEach(src => {
      const img = new Image()
      img.src = src
    })
  }, [])
  
  const clue10201 = getCollectable('10201')
  const clue10202 = getCollectable('10202')
  const clue10203 = getCollectable('10203')
  const clue10204 = getUncollectable('10204')
  const clue10205 = getUncollectable('10205')
  const clue10206 = getUncollectable('10206')
  
  return (
    <div className="hotel-room-interactions" onClick={handleBgClick}>
      {[
        { at: [11.4, 63.4, 6, 5], label: '钥匙串', clue: clue10201, collectable: true },
        { at: [27, 64.2, 21, 19], label: '床铺', clue: clue10202, collectable: true },
        { at: [51.5, 81, 23, 17], label: '积木', clue: clue10204 },
        { at: [81.5, 53.5, 14, 6.2], label: '桌上的蜡笔画', clue: clue10203, collectable: true },
        { at: [94.5, 53.3, 6.4, 5.5], label: '糖果', clue: clue10205 },
        { at: [79.5, 35.1, 12.2, 15], label: '墙上的蜡笔画', clue: clue10206 },
      ].map(({ at, label, clue, collectable }) => (
        <RoomHotspot
          key={clue.clueId}
          at={at}
          label={label}
          collected={isCollected(clue.clueId)}
          onClick={(e) => handleItemClick(e, clue, collectable)}
        >
          {activeClueId === clue.clueId && (
            <CollectAction onClose={() => setActiveClueId(null)} clue={clue} onClick={(e) => handleLabelClick(e, clue)} />
          )}
        </RoomHotspot>
      ))}

      {/* ✅ 拼图模态框 */}
      {isPuzzleOpen && activePuzzleId && (
        <div className="room102-puzzle-overlay" onClick={handleBgClick}>
          <div className={`room102-puzzle-modal room102-puzzle-${activePuzzleId}`} onClick={e => e.stopPropagation()}>
            <div className="room102-puzzle-header">
              <h3>拼合蜡笔画</h3>
              <button type="button" className="room102-puzzle-close" aria-label="关闭拼图" onClick={() => {
                setIsPuzzleOpen(false)
                setSelectedPiece(null)
              }}>×</button>
            </div>
            
            <div className="room102-puzzle-instructions">
              点击两块碎片交换位置，还原完整画作
            </div>
            
            <div className="room102-puzzle-grid">
              {puzzlePieces.map((originalIndex, gridIndex) => (
                <div
                  key={gridIndex}
                  className={`room102-puzzle-piece ${selectedPiece === gridIndex ? 'selected' : ''} ${puzzlePieces[gridIndex] === gridIndex ? 'correct' : ''}`}
                  data-piece-index={originalIndex}
                  onClick={() => handlePuzzlePieceClick(gridIndex)}
                  // ✅ 不显示序号，仅通过 background-position 显示图片
                >
                  {/* ✅ 移除序号显示 */}
                </div>
              ))}
            </div>
            
            <div className="room102-puzzle-actions">
              <button className="room102-puzzle-btn room102-puzzle-reset" onClick={resetPuzzle}>
                重置
              </button>
              <button type="button" className="room102-puzzle-btn" onClick={() => {
                setIsPuzzleOpen(false)
                setSelectedPiece(null)
              }}>
                取消
              </button>
            </div>
            
            {puzzleCompleted[activePuzzleId] && (
              <div className="puzzle-success">
                ✓ 拼图完成！
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Room102;
