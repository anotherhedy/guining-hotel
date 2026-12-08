import React, { useState } from 'react'
import cluesData from '../../assets/clues.json'
import pillowOpenArt from '../../assets/interaction-pillow202-open.webp'
import RoomHotspot, { CollectAction, SceneInspection } from './RoomHotspot'
import Phone from '../Phone/Phone'

const Room202 = ({ onCollect, onShowDetail, inventory, unlockedHiddenIds }) => {
  const [activeClueId, setActiveClueId] = useState(null)
  const [isPhoneOpen, setIsPhoneOpen] = useState(false)
  const [pillowLifted, setPillowLifted] = useState(false)

  const room202Clues = cluesData.room202.collectable
  const uncollectableClues = cluesData.room202.uncollectable

  const isCollected = (id) => inventory.some(item => item.id === id)
  const isHiddenUnlocked = (id) => unlockedHiddenIds.includes(id)

  // 获取线索对象
  const getClue = (id) => room202Clues.find(c => c.clueId === id) || uncollectableClues.find(c => c.clueId === id)

  // 线索点击逻辑
  const handleClueClick = (e, clueId, isCollectable = true) => {
    e.stopPropagation()
    const clue = getClue(clueId)
    if (!clue) return

    if (isCollected(clueId) || !isCollectable) {
      setPillowLifted(false)
      onShowDetail({
        id: clue.clueId,
        content: clue.clueDesc,
        title: clue.clueName
      })
      return
    }
    setActiveClueId(activeClueId === clueId ? null : clueId)
  }

  const handleLabelClick = (e, clue) => {
    e.stopPropagation()
    if (!clue) return
    onCollect(clue)

  }

  const handleBgClick = () => {
    setActiveClueId(null)
    setIsPhoneOpen(false)
  }

  const handlePillowClick = (e) => {
    e.stopPropagation()
    setPillowLifted(!pillowLifted)
    setActiveClueId(null)
  }

  // 手机配置
  const phone202Config = {
    password: '19791008',
    passwordHint: '',
    apps: ['wechat'],
    chatData: {
      contacts: [
        {
          name: '老谢',
          messages: [
            { type: 'received', text: '老邹，明天那一趟货谁跑？', time: '昨天 18:00' },
            { type: 'sent', text: '明天这一趟我去跑。', time: '昨天 18:30' }
          ],
          isCollectable: true,
          clueId: '20202',
          clueName: '202与老谢的聊天记录'
        }
      ]
    },
    newsData: [],
    driveData: null
  }

  const bagClueId = isHiddenUnlocked('20204') ? '20204' : '20201'

  return (
    <div className="hotel-room-interactions" onClick={handleBgClick}>
      <RoomHotspot at={[13.9, 51.4, 15.1, 8.4]} label={pillowLifted ? '放回枕头' : '翻看枕头'} onClick={handlePillowClick}>
        {pillowLifted && (
          <SceneInspection title="枕头下" scene={{ detailSrc: pillowOpenArt, kind: 'pillow-inspection', alt: '掀开的枕头下放着一只旧钱包' }} onClose={() => setPillowLifted(false)}>
            <button type="button" className="hotel-item-action pillow-object-action" onClick={(e) => handleClueClick(e, '20205', false)}>钱包</button>
          </SceneInspection>
        )}
      </RoomHotspot>
      <RoomHotspot
        at={[37.7, 73.5, 13, 16]}
        label="手提包"
        collected={isCollected(bagClueId)}
        onClick={(e) => handleClueClick(e, bagClueId, true)}
      >
        {['20201', '20204'].map(id => activeClueId === id && (
          <CollectAction onClose={() => setActiveClueId(null)} key={id} clue={getClue(id)} onClick={(e) => handleLabelClick(e, getClue(id))} />
        ))}
      </RoomHotspot>
      <RoomHotspot at={[66.7, 55.8, 7, 7]} label="手机" onClick={(e) => { e.stopPropagation(); setIsPhoneOpen(true); }} />
      <RoomHotspot
        at={[76.6, 56.5, 10.2, 7.5]}
        label="烟灰缸"
        collected={isCollected('20203')}
        onClick={(e) => handleClueClick(e, '20203', true)}
      >
        {activeClueId === '20203' && (
          <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('20203')} onClick={(e) => handleLabelClick(e, getClue('20203'))} />
        )}
      </RoomHotspot>
      <RoomHotspot at={[89.8, 60.5, 15.2, 11]} label="货物运输单" onClick={(e) => handleClueClick(e, '20206', false)} />

      <Phone
        isOpen={isPhoneOpen}
        onClose={() => setIsPhoneOpen(false)}
        password={phone202Config.password}
        passwordHint={phone202Config.passwordHint}
        apps={phone202Config.apps}
        chatData={phone202Config.chatData}
        newsData={phone202Config.newsData}
        driveData={phone202Config.driveData}
        inventory={inventory}
        onCollect={(clue) => {
          onCollect(clue)
        }}
        storageKey="room202PhoneUnlocked"
      />
    </div>
  )
}

export default Room202

