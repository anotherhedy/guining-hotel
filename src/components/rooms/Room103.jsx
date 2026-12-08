import React, { useState } from 'react'
import cluesData from '../../assets/clues.json'
import RoomHotspot, { CollectAction } from './RoomHotspot'
import Phone from '../../components/Phone/Phone'  // ✅ 新增：导入 Phone 组件
import room103TurpentineArt from '../../assets/room103-turpentine.webp'

const Room103 = ({ onCollect, onShowDetail, inventory, unlockedHiddenIds }) => {
  const [activeClueId, setActiveClueId] = useState(null)
  const [isPhoneOpen, setIsPhoneOpen] = useState(false)  // ✅ 保留：手机打开状态
  const [paintingFlipped, setPaintingFlipped] = useState(false)
  
  const room103Clues = cluesData.room103.collectable
  
  const isCollected = (id) => inventory.some(item => item.id === id)
  const isHiddenUnlocked = (id) => unlockedHiddenIds.includes(id)
  
  // 处理线索点击
  const handleClueClick = (e, clueId) => {
    e.stopPropagation()
    const clue = room103Clues.find(c => c.clueId === clueId)
    
    if (!clue) return
    
    if (isCollected(clueId)) {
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
  
  // ✅ 修改：打开手机
  const handlePhoneClick = (e) => {
    e.stopPropagation()
    setIsPhoneOpen(true)
  }
  
  // 翻转画作
  const handlePaintingClick = (e) => {
    e.stopPropagation()
    setPaintingFlipped(!paintingFlipped)
    handleClueClick(e, '10302', true)
  }
  
  // 点击背景关闭
  const handleBgClick = () => {
    setActiveClueId(null)
    setIsPhoneOpen(false)  // ✅ 新增：关闭手机
  }
  
  // ✅ 新增：手机数据配置（根据文档）
  const phone103Config = {
    password: 'r',
    passwordHint: '世界的中心是什么\nWhat is in the middle of the world?', // 实现换行效果
    apps: ['wechat'],  // 赵青手机只有微信
    chatData: {
      contacts: [
        {
          name: '爸爸',
          avatar: '👨',
          messages: [
            { type: 'received', text: '青青，回家吧，读研的事我们可以再商量。', time: '2 月 20 日 09:00' },
            { type: 'sent', text: '绘画就是我的生命，我不会放弃的。', time: '2 月 20 日 09:30' },
            { type: 'received', text: '我们只是担心你……罢了，你自己想清楚吧。', time: '2 月 20 日 10:00' }
          ]
        },
        {
          name: '妈妈',
          avatar: '👩',
          messages: [
            { type: 'received', text: '你什么时候回来？妈妈很想你。', time: '2 月 21 日 14:00' },
            { type: 'sent', text: '等我完成这幅画就回去。', time: '2 月 21 日 14:30' }
          ]
        }
      ],
      moments: [
        { 
          time: '2 月 22 日 18:30', 
          text: '为了完成作品，我可以不惜一切代价！🎨', 
          likes: 23, 
          comments: 5 
        },
        { 
          time: '2 月 21 日 10:00', 
          text: '这家山上的旅馆很有感觉，神秘的故事感正是我想要的。', 
          likes: 45, 
          comments: 12 
        }
      ]
    },
    newsData: [],
    driveData: null,
    albumData: [],
    showHiddenApps: false
  }
  
  // 获取线索对象
  const getClue = (id) => room103Clues.find(c => c.clueId === id)
  
  return (
    <div className="hotel-room-interactions" onClick={handleBgClick}>
      {isHiddenUnlocked('10303') && (
        <img
          src={room103TurpentineArt}
          alt=""
          draggable="false"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', borderRadius: 'inherit', pointerEvents: 'none' }}
        />
      )}
      <RoomHotspot
        at={[17.2, 42.8, 30, 42]}
        label="窗户与房门"
        collected={isCollected('10301')}
        onClick={(e) => handleClueClick(e, '10301', true)}
      >
        {activeClueId === '10301' && (
          <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('10301')} onClick={(e) => handleLabelClick(e, getClue('10301'))} />
        )}
      </RoomHotspot>

      <RoomHotspot
        at={[54.3, 34.4, 20.7, 22]}
        label={paintingFlipped ? '翻回油画' : '翻看旅馆油画'}
        collected={isCollected('10302')}
        onClick={handlePaintingClick}
        artwork={paintingFlipped && <span className="room103-painting-reverse">这家山上的旅馆跟我的作品主题很契合...</span>}
      >
        {activeClueId === '10302' && (
          <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('10302')} onClick={(e) => handleLabelClick(e, getClue('10302'))} />
        )}
      </RoomHotspot>

      <RoomHotspot at={[62.5, 60.7, 6.8, 5.5]} label="手机" onClick={handlePhoneClick} />
      {isHiddenUnlocked('10303') && (
        <RoomHotspot
          at={[56.5, 57, 7, 13]}
          label="松节油"
          collected={isCollected('10303')}
          onClick={(e) => handleClueClick(e, '10303', true)}
        >
          {activeClueId === '10303' && (
            <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('10303')} onClick={(e) => handleLabelClick(e, getClue('10303'))} />
          )}
        </RoomHotspot>
      )}

      <Phone
        isOpen={isPhoneOpen}
        onClose={() => setIsPhoneOpen(false)}
        password={phone103Config.password}
        passwordHint={phone103Config.passwordHint}
        apps={phone103Config.apps}
        chatData={phone103Config.chatData}
        newsData={phone103Config.newsData}
        driveData={phone103Config.driveData}
        albumData={phone103Config.albumData}
        showHiddenApps={phone103Config.showHiddenApps}
        storageKey="room103PhoneUnlocked"
      />
    </div>
  )
}

export default Room103
