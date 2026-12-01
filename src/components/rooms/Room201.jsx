import { gameStorage as localStorage } from '../../gameStorage'
import { useState } from 'react'
import Mirror from './Mirror'
import cluesData from '../../assets/clues.json'
import RoomHotspot, { CollectAction } from './RoomHotspot'
import Phone from '../Phone/Phone'

const Room201 = ({ onCollect, onShowDetail, inventory, unlockedHiddenIds }) => {
  const [activeClueId, setActiveClueId] = useState(null)
  const [isPhoneOpen, setIsPhoneOpen] = useState(false)
  const [mirrorRevealed, setMirrorRevealed] = useState(() =>
    localStorage.getItem('room201MirrorWiped') === 'true' || inventory.some(item => item.id === '20101'))

  const room201Clues = cluesData.room201.collectable
  const uncollectableClues = cluesData.room201.uncollectable

  const isCollected = (id) => inventory.some(item => item.id === id)
  const isHiddenUnlocked = (id) => unlockedHiddenIds.includes(id)

  // 获取线索对象
  const getClue = (id) => room201Clues.find(c => c.clueId === id) || uncollectableClues.find(c => c.clueId === id)

  // 线索点击逻辑
  const handleClueClick = (e, clueId, isCollectable = true) => {
    e.stopPropagation()
    const clue = getClue(clueId)
    if (!clue) return

    if (isCollected(clueId) || !isCollectable) {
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

  // 手机配置
  const phone201Config = {
    password: '19980607',
    passwordHint: '',
    apps: ['wechat', 'news', 'drive'],
    chatData: {
      contacts: [
        {
          name: '周主管',
          messages: [
            { type: 'received', text: '最近新组长的人选就在你和沈江河之中，虽然沈江河业绩更好，但我认为你也是个不错的苗子，要好好努力啊。', time: '2月20日 10:00' }
          ]
        }
      ]
    },
    newsData: [
      {
        title: '海湾路发生一起车祸',
        time: '一周前',
        content: '昨夜海湾路发生一起车祸，受害人沈某当场死亡，目前警方还在寻找肇事车辆。',
        isCollectable: true,
        clueId: '20105',
        clueName: '201海湾路车祸'
      },
      ...(isHiddenUnlocked('20106') ? [{
        title: '海湾路发生一起车祸 (更新)',
        time: '三天前',
        content: '警方已找到肇事车辆，嫌疑人王某声称自己当晚喝多才导致悲剧的发生……小编这里呼吁大家，开车不喝酒，喝酒不开车，行车不规范，亲人两行泪啊。',
        isCollectable: true,
        clueId: '20106',
        clueName: '201海湾路车祸二'
      }] : [])
    ],
    driveData: {
      route: '公司 → 海湾路',
      date: '一周前的晚上',
      note: '一周前的晚上出现在海湾路。',
      isCollectable: true,
      clueId: '20103',
      clueName: '201行车记录'
    }
  }

  // 如果隐藏线索已解锁，且 20105 已收集，则可以收集 20106
  const canCollect20106 = isHiddenUnlocked('20106') && isCollected('20105') && !isCollected('20106')

  return (
    <div className="hotel-room-interactions" onClick={handleBgClick}>
      <Mirror
        revealed={mirrorRevealed}
        collected={isCollected('20101')}
        onReveal={() => {
          setMirrorRevealed(true)
          localStorage.setItem('room201MirrorWiped', 'true')
        }}
        onCollect={event => handleLabelClick(event, getClue('20101'))}
      />
      <RoomHotspot at={[40.5, 50.8, 5.3, 5.2]} label="手机" onClick={(e) => { e.stopPropagation(); setIsPhoneOpen(true); }} />
      <RoomHotspot at={[46, 50.7, 5, 4.7]} label="身份证" onClick={(e) => handleClueClick(e, '20108', false)} />
      <RoomHotspot at={[53.8, 50.2, 9.6, 6.2]} label="晋升申请表" onClick={(e) => handleClueClick(e, '20109', false)} />
      <RoomHotspot
        at={[86.1, 90.1, 5.1, 7.4]}
        label="药瓶"
        collected={isCollected('20102')}
        onClick={(e) => handleClueClick(e, '20102', true)}
      >
        {activeClueId === '20102' && (
          <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('20102')} onClick={(e) => handleLabelClick(e, getClue('20102'))} />
        )}
      </RoomHotspot>
      {isHiddenUnlocked('20104') && (
        <RoomHotspot
          at={[68.4, 66.5, 11.1, 20]}
          label="背包"
          collected={isCollected('20104')}
          onClick={(e) => handleClueClick(e, '20104', true)}
        >
          {activeClueId === '20104' && (
            <CollectAction onClose={() => setActiveClueId(null)} clue={getClue('20104')} onClick={(e) => handleLabelClick(e, getClue('20104'))} />
          )}
        </RoomHotspot>
      )}

      <Phone
        isOpen={isPhoneOpen}
        onClose={() => setIsPhoneOpen(false)}
        password={phone201Config.password}
        passwordHint={phone201Config.passwordHint}
        apps={phone201Config.apps}
        chatData={phone201Config.chatData}
        newsData={phone201Config.newsData}
        driveData={phone201Config.driveData}
        inventory={inventory}
        onCollect={(clue) => {
          // 处理 20106 的特殊逻辑（如果需要）
          onCollect(clue)
        }}
        storageKey="room201PhoneUnlocked"
      />
    </div>
  )
}

export default Room201
