import { gameStorage as localStorage } from '../../gameStorage'
import React, { useState, useEffect } from 'react';
import cluesData from '../../assets/clues.json'
import drawerOpenArt from '../../assets/interaction-drawer-open.webp'
import drawerLedgerArt from '../../assets/interaction-drawer-1-ledger.webp'
import drawerMedicalHukouArt from '../../assets/interaction-drawer-2-medical-hukou.webp'
import drawerGuestbookArt from '../../assets/interaction-drawer-3-guestbook.webp'
import pillowOpenArt from '../../assets/interaction-pillow101-open.webp'
import pillowTwoDiariesArt from '../../assets/interaction-pillow101-two-diaries.webp'
import monitorArt from '../../assets/closeup-surveillance-still-v2.webp'
import RoomHotspot, { CollectAction, SceneInspection } from './RoomHotspot';
import './Room101.css';

function ItemAction({ id, label, activeId, inspect, collect, close }) {
  return (
    <div className="hotel-item-row">
      <button type="button" className="hotel-item-action drawer-object" onClick={(e) => inspect(e, id, true)}>{label}</button>
      {activeId === id && <CollectAction onClose={close} clue={cluesData.room101.collectable.find(clue => clue.clueId === id)} onClick={(e) => collect(e, id)} />}
    </div>
  );
}

const Room101 = ({ onCollect, onShowDetail, inventory, unlockedHiddenIds }) => {
  const [activeClueId, setActiveClueId] = useState(null);
  const [drawersOpen, setDrawersOpen] = useState({ 1: false, 2: false, 3: false, 4: false });
  const [pillowMoved, setPillowMoved] = useState(false);
  const [computerOn, setComputerOn] = useState(false);
  const [isCabinetUnlocked, setIsCabinetUnlocked] = useState(() => {
    return localStorage.getItem('room101CabinetUnlocked') === 'true';
  });
  const [showCabinetLock, setShowCabinetLock] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Helper to find clue by ID from Room 101 or 203 (for newspaper)
  const findClue = (id) => {
    let clue = cluesData.room101.collectable.find(c => c.clueId === id);
    if (!clue) clue = cluesData.room101.uncollectable.find(c => c.clueId === id);
    if (!clue) clue = cluesData.room203.collectable.find(c => c.clueId === id);
    return clue;
  };

  const isCollected = (id) => inventory.some(item => item.id === id);
  const isVisible = (clue) => !clue.isHidden || unlockedHiddenIds.includes(clue.clueId);

  useEffect(() => {
    if (isCabinetUnlocked) {
      localStorage.setItem('room101CabinetUnlocked', 'true');
    }
  }, [isCabinetUnlocked]);

  // Handlers
  const toggleDrawer = (e, drawerId) => {
    e.stopPropagation();
    if (drawerId === 2 && !isCabinetUnlocked) {
      setPasswordError('');
      setShowCabinetLock(true);
      return;
    }
    setDrawersOpen(prev => ({ ...prev, [drawerId]: !prev[drawerId] }));
    setActiveClueId(null); // Close any active collect tag
  };

  const handlePasswordSubmit = () => {
    if (passwordInput.toLowerCase().trim() === 'jiangyiyi') {
      setIsCabinetUnlocked(true);
      setShowCabinetLock(false);
      setDrawersOpen(prev => ({ ...prev, 2: true }));
      setPasswordInput('');
      setPasswordError('');
    } else {
      setPasswordError('密码不正确，请再想想提示。');
    }
  };

  const togglePillow = (e) => {
    e.stopPropagation();
    setPillowMoved(!pillowMoved);
    setActiveClueId(null);
  };

  const toggleComputer = (e) => {
    e.stopPropagation();
    setComputerOn(!computerOn);
    // If turning on, maybe unlock the clue if it's the monitor footage
    if (!computerOn) {
        // The clue logic for monitor is handled by clicking the screen usually, 
        // but here clicking computer toggles screen. 
        // We'll let the user click the screen to see the clue.
    }
  };

  const handleClueClick = (e, clueId, isCollectable) => {
    e.stopPropagation();
    const clue = findClue(clueId);
    if (!clue) return;

    if (!isVisible(clue)) return;

    // If uncollectable, show detail immediately
    if (!isCollectable) {
      setDrawersOpen({ 1: false, 2: false, 3: false, 4: false });
      setPillowMoved(false);
      onShowDetail({
        id: clue.clueId,
        content: clue.clueDesc,
        title: clue.clueName
      });
      return;
    }

    // If already collected, show detail
    if (isCollected(clueId)) {
      setDrawersOpen({ 1: false, 2: false, 3: false, 4: false });
      setPillowMoved(false);
      onShowDetail({
        id: clue.clueId,
        content: clue.clueDesc,
        title: clue.clueName
      });
      return;
    }

    // Toggle collect tag
    setActiveClueId(activeClueId === clueId ? null : clueId);
  };

  const handleCollect = (e, clueId) => {
    e.stopPropagation();
    const clue = findClue(clueId);
    if (clue) {
      onCollect(clue);

    }
  };

  const handleBgClick = () => {
    setActiveClueId(null);
  };

  return (
    <div className="hotel-room-interactions" onClick={handleBgClick}>
      {[61.4, 69, 76.6, 84.6].map((y, index) => {
        const drawer = index + 1;
        const name = ['第一层抽屉', '第二层抽屉', '第三层抽屉', '第四层抽屉'][index];
        return (
          <RoomHotspot
            key={drawer}
            at={[41, y, 16.3, 6.6]}
            label={drawersOpen[drawer] ? `合上${name}` : name}
            onClick={(e) => toggleDrawer(e, drawer)}
          />
        );
      })}
      {Object.values(drawersOpen).some(Boolean) && (() => {
        const activeDrawerIndex = Object.values(drawersOpen).findIndex(Boolean)
        const drawerScenes = [
          { title: '第一层抽屉', detailSrc: drawerLedgerArt, kind: 'drawer-inspection drawer-layer-1', alt: '拉开的旧木抽屉，内有一本旧账本' },
          { title: '第二层抽屉', detailSrc: drawerMedicalHukouArt, kind: 'drawer-inspection drawer-layer-2', alt: '拉开的旧木抽屉，左侧是泛黄诊疗单，右侧是暗红户口本' },
          { title: '第三层抽屉', detailSrc: drawerGuestbookArt, kind: 'drawer-inspection drawer-layer-3', alt: '拉开的旧木抽屉，内有一本部分页被撕去的旧住户记录册' },
          { title: '第四层抽屉', detailSrc: drawerOpenArt, kind: 'drawer-inspection drawer-layer-4', alt: '拉开的空旧木抽屉' },
        ]
        const activeScene = drawerScenes[activeDrawerIndex] || drawerScenes[3]
        return (
          <SceneInspection
            title={activeScene.title}
            scene={{ detailSrc: activeScene.detailSrc, kind: activeScene.kind, alt: activeScene.alt }}
            onClose={() => { setDrawersOpen({ 1: false, 2: false, 3: false, 4: false }); setActiveClueId(null) }}
          >
            {drawersOpen[1] && (
              <ItemAction label="账本" id="10102" activeId={activeClueId} close={() => setActiveClueId(null)} inspect={handleClueClick} collect={handleCollect} />
            )}
            {drawersOpen[2] && (
              <>
                <ItemAction label="诊疗单" id="10106" activeId={activeClueId} close={() => setActiveClueId(null)} inspect={handleClueClick} collect={handleCollect} />
                <button type="button" className="hotel-item-action drawer-object secondary-object" onClick={(e) => handleClueClick(e, '10109', false)}>户口本</button>
              </>
            )}
            {drawersOpen[3] && (
              <button type="button" className="hotel-item-action drawer-object" onClick={(e) => handleClueClick(e, '10111', false)}>住户记录</button>
            )}
            {drawersOpen[4] && <p>第四层是空的</p>}
          </SceneInspection>
        )
      })()}

      <RoomHotspot at={[35.5, 48, 4.5, 4.4]} label={computerOn ? '关闭电脑' : '开启电脑'} onClick={toggleComputer}>
        {activeClueId === '10107' && (
          <CollectAction onClose={() => setActiveClueId(null)} clue={findClue('10107')} onClick={(e) => handleCollect(e, '10107')} />
        )}
      </RoomHotspot>
      {computerOn && (
        <RoomHotspot
          at={[30.8, 39.8, 10.3, 12.2]}
          label="监控片段"
          onClick={(e) => handleClueClick(e, '10107', true)}
          collected={isCollected('10107')}
          artwork={<img className="room101-monitor-image" src={monitorArt} alt="" draggable="false" />}
        />
      )}

      <RoomHotspot at={[72.6, 31.2, 13.5, 15.4]} label="营业执照" onClick={(e) => handleClueClick(e, '10110', false)} />
      <RoomHotspot at={[74.5, 58.2, 15.2, 9]} label={pillowMoved ? '放回枕头' : '翻看枕头'} onClick={togglePillow}>
        {pillowMoved && (
          <SceneInspection
            title="枕头下"
            scene={{
              detailSrc: unlockedHiddenIds.includes('10108') ? pillowTwoDiariesArt : pillowOpenArt,
              kind: unlockedHiddenIds.includes('10108') ? 'pillow-inspection pillow-two-diaries' : 'pillow-inspection',
              alt: unlockedHiddenIds.includes('10108') ? '掀开的枕头下露出两张泛黄日记残页' : '掀开的枕头下露出泛黄残页'
            }}
            onClose={() => { setPillowMoved(false); setActiveClueId(null) }}
          >
            <ItemAction label="日记一" id="10103" activeId={activeClueId} close={() => setActiveClueId(null)} inspect={handleClueClick} collect={handleCollect} />
            {unlockedHiddenIds.includes('10108') && (
              <ItemAction label="日记二" id="10108" activeId={activeClueId} close={() => setActiveClueId(null)} inspect={handleClueClick} collect={handleCollect} />
            )}
          </SceneInspection>
        )}
      </RoomHotspot>

      {/* Cabinet Lock Modal */}
      {showCabinetLock && (
        <div className="room101-modal-overlay" onClick={() => setShowCabinetLock(false)}>
            <div className="room101-modal-content" role="dialog" aria-modal="true" aria-label="抽屉密码锁" onClick={e => e.stopPropagation()}>
                <h3 className="room101-modal-title">抽屉被锁住了</h3>
                <p className="room101-modal-hint">提示：最重要的人</p>
                <input 
                    type="text" 
                    className="room101-modal-input" 
                    placeholder="输入密码 (拼音)"
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(''); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePasswordSubmit();
                      else if (e.key === 'Escape') setShowCabinetLock(false);
                    }}
                    autoFocus
                />
                {passwordError && <p className="inline-field-error" role="status">{passwordError}</p>}
                <div className="room101-modal-actions">
                    <button type="button" className="room101-modal-btn cancel" onClick={() => setShowCabinetLock(false)}>取消</button>
                    <button type="button" className="room101-modal-btn confirm" onClick={handlePasswordSubmit}>确认</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Room101;
