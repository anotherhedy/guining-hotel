import { gameStorage as localStorage } from './gameStorage'
import { useState, useEffect, useRef } from 'react'
import './App.css'
import RoomManager from './components/rooms/RoomManager'
import { SceneInspection } from './components/rooms/RoomHotspot'
import EvidenceVisual from './components/rooms/EvidenceVisual'
import cluesData from './assets/clues.json'
import truthStories from './assets/truthStories.json'
import TruthFlashback from './components/TruthFlashback'
import './HotelTheme.css'
import './GeminiInteraction.css'
import './EvidenceVisual.css'
import './FirstBatchGemini.css'
import './EvidencePaper.css'
import './MobileAdaptation.css'
import hotelArt from './assets/hotel-two-floors-black-red-v2.webp'

// Typewriter Component moved outside to prevent unmounting/remounting on every App render
const TypewriterText = ({ text, delay = 50, startDelay = 0, onComplete, forceComplete = false }) => {
  const [prevText, setPrevText] = useState(text)
  const [currentIndex, setCurrentIndex] = useState(forceComplete ? text.length : 0)
  const [isReady, setIsReady] = useState(forceComplete)

  if (prevText !== text) {
    setPrevText(text)
    setCurrentIndex(forceComplete ? text.length : 0)
    setIsReady(forceComplete)
  }

  useEffect(() => {
    if (forceComplete) return
    if (!isReady) {
      const startTimeout = setTimeout(() => {
        setIsReady(true)
      }, startDelay)
      return () => clearTimeout(startTimeout)
    }
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setCurrentIndex(prev => prev + 1)
      }, delay)
      return () => clearTimeout(timeout)
    }
    if (currentIndex === text.length && onComplete) {
      onComplete()
    }
  }, [isReady, currentIndex, delay, startDelay, text, onComplete, forceComplete])

  return <span>{forceComplete ? text : text.substring(0, currentIndex)}</span>
}

function App() {
  const [gameStatus, setGameStatus] = useState(() => {
    const savedStatus = localStorage.getItem('gameStatus')
    // Legacy saves have no room ID, so resume from the hotel after a reload.
    return savedStatus === 'room' ? 'hotel' : savedStatus || 'start'
  })
  const [isStarting, setIsStarting] = useState(false)
  const [showStartBtn, setShowStartBtn] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentRoomId, setCurrentRoomId] = useState(null)
  const [isLeftOpen, setIsLeftOpen] = useState(false)
  const [isRightOpen, setIsRightOpen] = useState(false)
  const [isDeathDialogOpen, setIsDeathDialogOpen] = useState(false)
  
  // State for Clue Collection
  const [inventory, setInventory] = useState(() => JSON.parse(localStorage.getItem('inventory')) || [])
  const [notification, setNotification] = useState(null)
  const [selectedClue, setSelectedClue] = useState(null)
  const [isEditingTag, setIsEditingTag] = useState(false)
  const [tempTagValue, setTempTagValue] = useState('')
  
  // 203 Room States
  const [isJiangXiaoliTruth1Unlocked, setIsJiangXiaoliTruth1Unlocked] = useState(() => JSON.parse(localStorage.getItem('isJiangXiaoliTruth1Unlocked')) || false)
  const [unlockedHiddenIds, setUnlockedHiddenIds] = useState(() => JSON.parse(localStorage.getItem('unlockedHiddenIds')) || [])
  const [visitedRooms, setVisitedRooms] = useState(() => JSON.parse(localStorage.getItem('visitedRooms')) || [])
  const [hasTriggeredFiveCorpses, setHasTriggeredFiveCorpses] = useState(() => JSON.parse(localStorage.getItem('hasTriggeredFiveCorpses')) || false)
  const [hasTriggeredDialogue1_5, setHasTriggeredDialogue1_5] = useState(() => JSON.parse(localStorage.getItem('hasTriggeredDialogue1_5')) || false)
  const [canTriggerDialogue1_5, setCanTriggerDialogue1_5] = useState(() => JSON.parse(localStorage.getItem('canTriggerDialogue1_5')) || false)
  const [canTriggerDialogue3, setCanTriggerDialogue3] = useState(() => JSON.parse(localStorage.getItem('canTriggerDialogue3')) || false)
  const [showFinalChoiceModal, setShowFinalChoiceModal] = useState(() => JSON.parse(localStorage.getItem('showFinalChoiceModal')) || false)
  const [showGameTips, setShowGameTips] = useState(false)
  
  // State for Room Verification
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [verificationName, setVerificationName] = useState('')
  const [unlockedRooms, setUnlockedRooms] = useState(() => JSON.parse(localStorage.getItem('unlockedRooms')) || ['203'])
  
  // Synthesis State
  const [synthesisSlots, setSynthesisSlots] = useState([null, null, null])
  const [synthesisName, setSynthesisName] = useState('')
  const [draggedClueId, setDraggedClueId] = useState(null)
  const [dropIndex, setDropIndex] = useState(null)
  const [truthFlashbackData, setTruthFlashbackData] = useState(null)
  const [truth1CompletedNames, setTruth1CompletedNames] = useState(() => JSON.parse(localStorage.getItem('truth1CompletedNames')) || [])
  const [truth2CompletedNames, setTruth2CompletedNames] = useState(() => JSON.parse(localStorage.getItem('truth2CompletedNames')) || [])
  const [hasTriggeredTruthAll, setHasTriggeredTruthAll] = useState(() => JSON.parse(localStorage.getItem('hasTriggeredTruthAll')) || false)
  const [hasTriggeredTruth2All, setHasTriggeredTruth2All] = useState(() => JSON.parse(localStorage.getItem('hasTriggeredTruth2All')) || false)
  const [finalChoice, setFinalChoice] = useState(null)
  const [deathMessageCount, setDeathMessageCount] = useState(() => JSON.parse(localStorage.getItem('deathMessageCount')) || 0)
  const [showHiddenOptions, setShowHiddenOptions] = useState(() => JSON.parse(localStorage.getItem('showHiddenOptions')) || false)
  const [triggeredHiddenChoices, setTriggeredHiddenChoices] = useState(() => JSON.parse(localStorage.getItem('triggeredHiddenChoices')) || [])

  const roomCorpseMap = { '101': 0, '102': 1, '103': 2, '201': 1, '202': 1, '203': 2 }
  const roomStatus = ['此房间无尸体', '此房间有一具男性尸体', '此房间有一具女性尸体'][roomCorpseMap[currentRoomId]]
  const inRoom = gameStatus === 'room'

  const [synthesisErrorPulse, setSynthesisErrorPulse] = useState(false)
  const [synthesisError, setSynthesisError] = useState('')
  const [verifyError, setVerifyError] = useState('')
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showSaveManager, setShowSaveManager] = useState(false)
  const [exportedSaveCode, setExportedSaveCode] = useState('')
  const [importCodeInput, setImportCodeInput] = useState('')
  const [saveManagerFeedback, setSaveManagerFeedback] = useState({ type: '', text: '' })
  const [isMobileLayout, setIsMobileLayout] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(max-width: 768px), ((max-height: 500px) and (orientation: landscape))').matches
  })
  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(hover: none), (pointer: coarse)').matches
  })
  const [isMobileWorkbenchOpen, setIsMobileWorkbenchOpen] = useState(false)
  const [mobileWorkbenchTab, setMobileWorkbenchTab] = useState('synthesis')
  const [mobileViewportHeight, setMobileViewportHeight] = useState(null)
  const [sceneFading, setSceneFading] = useState(false)
  const [deathTeaser, setDeathTeaser] = useState('')
  const teaserTimerRef = useRef(null)
  const sceneTimerRef = useRef(null)

  const transitionScene = (applyChange) => {
    if (sceneTimerRef.current) clearTimeout(sceneTimerRef.current)
    setSceneFading(true)
    sceneTimerRef.current = setTimeout(() => {
      applyChange()
      setSceneFading(false)
      sceneTimerRef.current = null
    }, 150)
  }

  const showDeathTeaser = (text = '死神似乎有话要说…') => {
    if (teaserTimerRef.current) clearTimeout(teaserTimerRef.current)
    setDeathTeaser(text)
    teaserTimerRef.current = setTimeout(() => {
      setDeathTeaser('')
      teaserTimerRef.current = null
    }, 3600)
  }

  const triggerSynthesisError = (message) => {
    setSynthesisError(message)
    setSynthesisErrorPulse(false)
    requestAnimationFrame(() => setSynthesisErrorPulse(true))
    setTimeout(() => setSynthesisErrorPulse(false), 450)
  }

  const returnToHotel = () => {
    transitionScene(() => {
      setGameStatus('hotel')
      setCurrentRoomId(null)
    })
  }

  useEffect(() => {
    const closeOverlay = event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      setSelectedClue(null)
      setIsEditingTag(false)
      setSelectedRoom(null)
      setVerifyError('')
      setIsDeathDialogOpen(false)
      setShowGameTips(false)
      setShowResetConfirm(false)
      setShowSaveManager(false)
      setIsMobileWorkbenchOpen(false)
    }
    window.addEventListener('keydown', closeOverlay)
    return () => window.removeEventListener('keydown', closeOverlay)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mobileQuery = window.matchMedia('(max-width: 768px), ((max-height: 500px) and (orientation: landscape))')
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)')
    const syncMedia = () => {
      setIsMobileLayout(mobileQuery.matches)
      setIsTouchDevice(touchQuery.matches)
      if (!mobileQuery.matches) {
        setIsMobileWorkbenchOpen(false)
      }
    }
    syncMedia()
    mobileQuery.addEventListener('change', syncMedia)
    touchQuery.addEventListener('change', syncMedia)
    return () => {
      mobileQuery.removeEventListener('change', syncMedia)
      touchQuery.removeEventListener('change', syncMedia)
    }
  }, [])

  useEffect(() => {
    if (!isMobileLayout || typeof window === 'undefined' || !window.visualViewport) return
    const vv = window.visualViewport
    const syncViewport = () => {
      const keyboardLikelyOpen = window.innerHeight - vv.height > 100
      setMobileViewportHeight(keyboardLikelyOpen ? Math.round(vv.height) : null)
    }
    syncViewport()
    vv.addEventListener('resize', syncViewport)
    return () => {
      vv.removeEventListener('resize', syncViewport)
      setMobileViewportHeight(null)
    }
  }, [isMobileLayout])

  // State for Death Dialog Chat
  const [chatHistory, setChatHistory] = useState(() => JSON.parse(localStorage.getItem('chatHistory')) || [
    {
      id: 1,
      sender: 'death',
      text: '昨夜归宁旅馆起了一场大火，所有人都死在房间内。',
      type: 'clue',
      clueId: '死神 - 大火'
    },
    {
      id: 2,
      sender: 'death',
      text: '在探索过程中有问题可以呼唤我，但我不一定会回答你。',
      type: 'text'
    }
  ])

  const [displayedMessages, setDisplayedMessages] = useState(() => {
    const savedCount = localStorage.getItem('displayedMessageCount')
    if (savedCount !== null) {
      const count = Math.max(0, Math.min(chatHistory.length, Number.parseInt(savedCount, 10) || 0))
      return chatHistory.slice(0, count)
    }
    return localStorage.getItem('chatHistory') ? chatHistory : []
  })
  const [hasUnread, setHasUnread] = useState(() => {
    const savedCount = localStorage.getItem('displayedMessageCount')
    if (savedCount !== null) {
      const count = Number.parseInt(savedCount, 10) || 0
      return count < chatHistory.length || canTriggerDialogue1_5 || canTriggerDialogue3
    }
    return !localStorage.getItem('chatHistory') || canTriggerDialogue1_5 || canTriggerDialogue3
  })
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef(null)
  const deathScroll = useRef(0)
  const deathViewport = useRef(null)
  const [readingDeathHistory, setReadingDeathHistory] = useState(false)
  const [seenDeathMessages, setSeenDeathMessages] = useState(0)

  // Auto-save useEffect
  useEffect(() => {
    localStorage.setItem('gameStatus', gameStatus === 'ending' ? 'hotel' : gameStatus) // Keep 'hotel' if refresh on ending
    localStorage.setItem('inventory', JSON.stringify(inventory))
    localStorage.setItem('isJiangXiaoliTruth1Unlocked', JSON.stringify(isJiangXiaoliTruth1Unlocked))
    localStorage.setItem('unlockedHiddenIds', JSON.stringify(unlockedHiddenIds))
    localStorage.setItem('visitedRooms', JSON.stringify(visitedRooms))
    localStorage.setItem('hasTriggeredFiveCorpses', JSON.stringify(hasTriggeredFiveCorpses))
    localStorage.setItem('hasTriggeredDialogue1_5', JSON.stringify(hasTriggeredDialogue1_5))
    localStorage.setItem('canTriggerDialogue1_5', JSON.stringify(canTriggerDialogue1_5))
    localStorage.setItem('canTriggerDialogue3', JSON.stringify(canTriggerDialogue3))
    localStorage.setItem('showFinalChoiceModal', JSON.stringify(showFinalChoiceModal))
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory))
    localStorage.setItem('displayedMessageCount', String(displayedMessages.length))
    localStorage.setItem('unlockedRooms', JSON.stringify(unlockedRooms))
    localStorage.setItem('truth1CompletedNames', JSON.stringify(truth1CompletedNames))
    localStorage.setItem('truth2CompletedNames', JSON.stringify(truth2CompletedNames))
    localStorage.setItem('hasTriggeredTruthAll', JSON.stringify(hasTriggeredTruthAll))
    localStorage.setItem('hasTriggeredTruth2All', JSON.stringify(hasTriggeredTruth2All))
    localStorage.setItem('deathMessageCount', JSON.stringify(deathMessageCount))
    localStorage.setItem('showHiddenOptions', JSON.stringify(showHiddenOptions))
    localStorage.setItem('triggeredHiddenChoices', JSON.stringify(triggeredHiddenChoices))
  }, [gameStatus, inventory, isJiangXiaoliTruth1Unlocked, unlockedHiddenIds, visitedRooms, hasTriggeredFiveCorpses, hasTriggeredDialogue1_5, canTriggerDialogue1_5, canTriggerDialogue3, showFinalChoiceModal, chatHistory, displayedMessages.length, unlockedRooms, truth1CompletedNames, truth2CompletedNames, hasTriggeredTruthAll, hasTriggeredTruth2All, deathMessageCount, showHiddenOptions, triggeredHiddenChoices])

  const clearSave = () => {
    localStorage.clear()
    window.location.reload()
  }

  const openSaveManager = () => {
    setSaveManagerFeedback({ type: '', text: '' })
    setImportCodeInput('')
    const result = localStorage.exportSaveCode()
    setExportedSaveCode(result.ok ? result.code : '')
    setShowSaveManager(true)
  }

  const handleCopySaveCode = async () => {
    const result = localStorage.exportSaveCode()
    if (!result.ok) {
      setExportedSaveCode('')
      setSaveManagerFeedback({ type: 'error', text: result.error })
      return
    }
    setExportedSaveCode(result.code)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(result.code)
      } else {
        const helper = document.createElement('textarea')
        helper.value = result.code
        helper.setAttribute('readonly', '')
        helper.style.position = 'fixed'
        helper.style.opacity = '0'
        document.body.appendChild(helper)
        helper.select()
        document.execCommand('copy')
        document.body.removeChild(helper)
      }
      setSaveManagerFeedback({ type: 'success', text: '存档码已复制到剪贴板，可粘贴保存或在其它设备导入。' })
    } catch {
      setSaveManagerFeedback({ type: 'success', text: '存档码已生成，请手动全选下方文本框复制。' })
    }
  }

  const handleImportSaveCode = () => {
    const result = localStorage.importSaveCode(importCodeInput)
    if (!result.ok) {
      setSaveManagerFeedback({ type: 'error', text: result.error })
      return
    }
    setSaveManagerFeedback({ type: 'success', text: '存档导入成功，正在恢复进度…' })
    setTimeout(() => window.location.reload(), 350)
  }

  const handleToggleClueInSlot = (item) => {
    const existingIndex = synthesisSlots.findIndex(slot => slot && slot.id === item.id)
    if (existingIndex !== -1) {
      handleRemoveFromSlot(existingIndex)
      return
    }
    const emptyIndex = synthesisSlots.findIndex(slot => !slot)
    if (emptyIndex === -1) {
      triggerSynthesisError('合成栏已满（最多 3 条），点击上方槽位可移出')
      return
    }
    const newSlots = [...synthesisSlots]
    newSlots[emptyIndex] = item
    setSynthesisSlots(newSlots)
    setSynthesisError('')
  }
  
  // Drag and Drop Handlers
  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('clue', JSON.stringify(item))
    e.dataTransfer.effectAllowed = 'copy'
    setDraggedClueId(item.id)
  }
  
  const handleDragOver = (e) => {
    if (!e.dataTransfer.types.includes('clue')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }
  
  const handleDrop = (e, index) => {
    const clue = e.dataTransfer.getData('clue')
    if (!clue) return
    e.preventDefault()
    setDropIndex(null)
    const item = JSON.parse(clue)
    
    // Check if clue is already in slots
    if (synthesisSlots.some(slot => slot && slot.id === item.id)) {
      setNotification('该线索已放入合成栏')
      setTimeout(() => setNotification(null), 2000)
      return
    }
    
    const newSlots = [...synthesisSlots]
    newSlots[index] = item
    setSynthesisSlots(newSlots)
    setSynthesisError('')
  }
  
  const handleRemoveFromSlot = (index) => {
    const newSlots = [...synthesisSlots]
    newSlots[index] = null
    setSynthesisSlots(newSlots)
    setSynthesisError('')
  }
  
  // Room ownership mapping
  const roomOwners = {
    '101': '蒋晓丽',
    '102': '蒋一一',
    '103': '赵青',
    '201': '许鹤',
    '202': '邹良生'
  }
  
  // Truth synthesis mapping
  const truthClueMap = cluesData.truthClueMap
  
  // State for Death Dialog Chat
  
  
  

  // Dragging State for Death Icon and Dialog
  const [iconPos, setIconPos] = useState(() => ({
    x: Math.max(20, window.innerWidth - 88),
    y: Math.max(80, window.innerHeight - 130)
  }))
  const [isDragging, setIsDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const hasMoved = useRef(false)

  const handleMouseDown = (e) => {
    // Start dragging from the icon container
    if (e.target.closest('.death-icon')) {
      setIsDragging(true)
      hasMoved.current = false
      const rect = e.currentTarget.getBoundingClientRect()
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      }
    }
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        hasMoved.current = true
        setIconPos({
          x: e.clientX - dragOffset.current.x,
          y: e.clientY - dragOffset.current.y
        })
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])
  
  // Handle message revealing effect (comfortable reading pace)
  useEffect(() => {
    if (isDeathDialogOpen) {
      if (displayedMessages.length >= chatHistory.length) return
      const nextMsg = chatHistory[displayedMessages.length]
      const prevMsg = displayedMessages[displayedMessages.length - 1]
      const delayMs = nextMsg?.type === 'divider'
        ? 350
        : !prevMsg
          ? 750
          : Math.min(2600, Math.max(1300, 1050 + (prevMsg.text?.length || 0) * 48))

      const timer = setTimeout(() => {
        setDisplayedMessages(prev => {
          if (prev.length < chatHistory.length) {
            return [...prev, chatHistory[prev.length]]
          }
          return prev
        })
      }, delayMs)

      return () => clearTimeout(timer)
    }
  }, [isDeathDialogOpen, chatHistory, displayedMessages])

  const revealNextDeathMessage = () => {
    if (displayedMessages.length >= chatHistory.length) return
    setDisplayedMessages(prev => {
      if (prev.length >= chatHistory.length) return prev
      const next = chatHistory[prev.length]
      if (next?.type === 'divider' && prev.length + 1 < chatHistory.length) {
        return [...prev, next, chatHistory[prev.length + 1]]
      }
      return [...prev, next]
    })
  }
  
  // Auto-scroll to bottom
  useEffect(() => {
    if (!readingDeathHistory && deathViewport.current) deathViewport.current.scrollTo({ top: deathViewport.current.scrollHeight, behavior: 'instant' })
  }, [displayedMessages, readingDeathHistory])

  useEffect(() => {
    const viewport = deathViewport.current
    if (viewport && isDeathDialogOpen) viewport.scrollTo({ top: readingDeathHistory ? deathScroll.current : viewport.scrollHeight, behavior: 'instant' })
  }, [isDeathDialogOpen, readingDeathHistory])
  
  const handleStartGame = () => {
    setIsStarting(true)
    setTimeout(() => {
      setIsLoading(true)
      setGameStatus('hotel')
      setIsStarting(false)
      
      // Simulate resource loading/initialization
      setTimeout(() => {
        setIsLoading(false)
      }, 2000)
    }, 1500)
  }

  const handleShowTips = () => {
  setShowGameTips(true)
  }

  /* 通用线索收集函数 */
  const handleGenericCollectClue = (clue) => {
    if (inventory.some(item => item.id === clue.clueId)) return
    const newClue = {
      id: clue.clueId,
      title: `${clue.clueName}`,
      content: clue.clueDesc,
      detail: clue.detail,
      customLabel: '' // 初始化自定义标签
    };
    setInventory(prev => {
      const newInventory = [...prev, newClue];
      
      // Trigger Dialogue 1.5 red dot after collecting specific clues
      const hasDuiBuQi = newInventory.some(item => item.id === '20101');
      const hasCheHuo = newInventory.some(item => item.id === '20105');
      const alreadyInChat = chatHistory.some(msg => msg.clueId === '死神 - 亡者复仇');
      
      if (!hasTriggeredDialogue1_5 && !canTriggerDialogue1_5 && hasDuiBuQi && hasCheHuo && !alreadyInChat) {
        setCanTriggerDialogue1_5(true);
        setHasUnread(true);
        showDeathTeaser('死神对话出现新选项…');
      }
      
      return newInventory;
    })
    
    setNotification(`已收集线索：${clue.clueName}`)
    setTimeout(() => setNotification(null), 3000)
  }
  
  /* 死神对话可收集 */
  const isDeathClueCollected = (clueTextId) => {
    const id = normalizeClueId(clueTextId)
    return inventory.some(item => item.id === id)
  }
  
  const handleCollectClue = (clueTextId) => {
    const normalized = normalizeClueId(clueTextId)
    if (inventory.some(item => item.id === normalized)) return
    
    const titleMap = { 'XS001': '死神 - 大火', 'XS002': '死神 - 亡者复仇' }
    const contentMap = {
      'XS001': '昨夜归宁旅馆起了一场大火，所有人都死在房间内。',
      'XS002': '亡者复仇的故事确实存在，但那个死去的灵魂仇恨必须很深才能影响到现实。'
    }
    
    setInventory(prev => [...prev, {
      id: normalized,
      title: titleMap[normalized] || '线索：死神线索',
      content: contentMap[normalized] || '',
      customLabel: '' // 初始化自定义标签
    }])
    
    setNotification(`已收集线索：${titleMap[normalized]}`)
    setTimeout(() => setNotification(null), 2000)
  }

  // 更新自定义标签
  const handleUpdateCustomLabel = (id, label) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, customLabel: label } : item
    ))
  }
  
  const handleTriggerDialogue1_5 = () => {
    if (hasTriggeredDialogue1_5) return;
    setHasTriggeredDialogue1_5(true);
    setCanTriggerDialogue1_5(false);
    
    const dialogLines = [
      { sender: 'user', text: '还在吗？', type: 'text' },
      { sender: 'user', text: '这个灵魂……会不会是来复仇的？', type: 'text' },
      { sender: 'death', text: '亡者复仇的故事确实存在，但那个死去的灵魂仇恨必须很深才能影响到现实。', type: 'clue', clueId: '死神 - 亡者复仇' }
    ];
    
    setChatHistory(prevChat => {
      let nextId = prevChat.length + 1;
      const divider = { id: nextId++, sender: 'system', type: 'divider', text: '新的疑点' };
      const appended = dialogLines.map(line => ({
        id: nextId++,
        sender: line.sender,
        text: line.text,
        type: line.type,
        clueId: line.clueId
      }));
      return [...prevChat, divider, ...appended];
    });
  };

  const handleTriggerDialogue3 = () => {
    if (hasTriggeredTruth2All) return;
    setHasTriggeredTruth2All(true);
    setCanTriggerDialogue3(false);

    const dialogLines = [
      { sender: 'user', text: '为什么……', type: 'text' },
      { sender: 'death', text: '看来，你有了新的发现。', type: 'text' },
      { sender: 'user', text: '我找到了一些新的线索，但这些线索指向的，是完全截然不同的故事。', type: 'text' },
      { sender: 'user', text: '我不明白，两种真相都说得通，到底哪个才是正确的？', type: 'text' },
      { sender: 'death', text: '不管真相是哪一种，对我来说都无所谓，只要能符合逻辑，我就可以交差了。', type: 'text' },
      { sender: 'death', text: '既然两种都能说通。', type: 'text' },
      { sender: 'death', text: '那你就选一种给我吧。', type: 'text' }
    ]

    setChatHistory(prev => {
      let nextId = prev.length + 1
      const divider = { id: nextId++, sender: 'system', type: 'divider', text: '双面真相' }
      const appended = dialogLines.map(line => ({
        id: nextId++,
        sender: line.sender === 'death' ? 'death' : 'user',
        text: line.text,
        type: line.type
      }))
      return [...prev, divider, ...appended]
    })
  };

  const handleEnterFinalChoice = () => {
    setShowFinalChoiceModal(true);
    setIsDeathDialogOpen(false); // Close dialog when entering final choice
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return
    const currentCount = deathMessageCount + 1
    setDeathMessageCount(currentCount)

    const newMessage = {
      id: chatHistory.length + 1,
      sender: 'user',
      text: inputValue,
      type: 'text'
    }
    
    setChatHistory(prev => [...prev, newMessage])
    setDisplayedMessages(prev => [...prev, newMessage])
    setInputValue('')

    // Death automatic response
    setTimeout(() => {
      let responseText = '在忙，勿cue'
      const bothTriggered = triggeredHiddenChoices.includes('identity') && triggeredHiddenChoices.includes('commission')

      if (bothTriggered) {
        responseText = '在忙，勿cue'
      } else if (currentCount === 3) {
        responseText = '什么事？'
        setShowHiddenOptions(true)
      } else if (currentCount > 3) {
        if (!showHiddenOptions) {
          responseText = '什么事？'
          setShowHiddenOptions(true)
        } else {
          responseText = '在忙，勿cue'
        }
      }

      const deathResponse = {
        id: chatHistory.length + 2,
        sender: 'death',
        text: responseText,
        type: 'text'
      }
      setChatHistory(prev => [...prev, deathResponse])
      setDisplayedMessages(prev => [...prev, deathResponse])
    }, 1000)
  }

  const handleHiddenChoice = (choice) => {
     setShowHiddenOptions(false)
     setTriggeredHiddenChoices(prev => prev.includes(choice) ? prev : [...prev, choice])
     let dialogLines = []
    
    if (choice === 'identity') {
      dialogLines = [
        { sender: 'user', text: '你真的是死神？', type: 'text' },
        { sender: 'user', text: '现在还处理跨国业务吗？', type: 'text' },
        { sender: 'death', text: '我隶属于地府驻人间办事处。', type: 'text' },
        { sender: 'death', text: '真名不可说，你叫我“死神”就好，只是个代号罢了。', type: 'text' }
      ]
    } else if (choice === 'commission') {
      dialogLines = [
        { sender: 'user', text: '为什么找我，是我有什么特殊之处吗？', type: 'text' },
        { sender: 'death', text: '随便选的。', type: 'text' },
        { sender: 'death', text: '如果你不想做，我也可以找别人。', type: 'text' },
        { sender: 'user', text: '行行行……', type: 'text' }
      ]
    }

    setChatHistory(prev => {
      let nextId = prev.length + 1
      const appended = dialogLines.map(line => ({
        id: nextId++,
        sender: line.sender === 'death' ? 'death' : 'user',
        text: line.text,
        type: line.type
      }))
      return [...prev, ...appended]
    })
  }
  
  const handleRoomClick = (room) => {
    if (unlockedRooms.includes(room)) {
      transitionScene(() => {
        setGameStatus('room')
        setCurrentRoomId(room)
        
        if (!visitedRooms.includes(room)) {
          const newVisited = [...visitedRooms, room]
          setVisitedRooms(newVisited)
          const roomsAll = ['101', '102', '103', '201', '202', '203']
          
          if (!hasTriggeredFiveCorpses && roomsAll.every(r => newVisited.includes(r))) {
            const dialogLines = [
              { sender: 'death', text: '进展如何？', type: 'text' },
              { sender: 'user', text: '有一个问题，旅馆之中只有 5 具尸体。', type: 'text' },
              { sender: 'death', text: '奇怪，我明明抓到了 6 个灵魂来着……', type: 'text' },
              { sender: 'death', text: '……', type: 'text' },
              { sender: 'death', text: '哦，有一个灵魂是一周前的，没想到啊，藏了这么久。', type: 'text' }
            ]
            
            setChatHistory(prev => {
              let nextId = prev.length + 1
              const divider = { id: nextId++, sender: 'system', type: 'divider', text: '新的发现' }
              const appended = dialogLines.map(line => ({
                id: nextId++,
                sender: line.sender === 'death' ? 'death' : 'user',
                text: line.text,
                type: line.type
              }))
              return [...prev, divider, ...appended]
            })
            setHasUnread(true)
            setHasTriggeredFiveCorpses(true)
            showDeathTeaser('死神发来了新消息…')
          }
        }
      })
    } else {
      setSelectedRoom(room)
      setVerificationName('')
      setVerifyError('')
    }
  }
  
  const handleVerifyConfirm = () => {
    if (!verificationName.trim()) {
      setVerifyError('请输入该房间住户的姓名')
      return
    }
    const correctName = roomOwners[selectedRoom]
    if (verificationName.trim() === correctName) {
      setUnlockedRooms(prev => [...prev, selectedRoom])
      setNotification(`验证成功！房间 ${selectedRoom} 已解锁`)
      setTimeout(() => setNotification(null), 2000)
      setSelectedRoom(null)
      setVerifyError('')
    } else {
      setVerifyError('姓名与该房间住户不符，请重试')
    }
  }
  
  const normalizeClueId = (id) => {
    if (id === '死神 - 大火') return 'XS001'
    if (id === '死神 - 亡者复仇') return 'XS002'
    return id
  }
  
  const arraysEqualAsSet = (a, b) => {
    if (a.length !== b.length) return false
    const sa = new Set(a)
    for (const x of b) {
      if (!sa.has(x)) return false
    }
    return true
  }
  
  const handleSynthesize = () => {
    const name = synthesisName.trim()
    if (!name) {
      triggerSynthesisError('请先输入人物姓名')
      return
    }
    const config = truthClueMap[name]
    if (!config) {
      triggerSynthesisError('姓名不正确或暂无对应真相')
      return
    }
    const slotIds = synthesisSlots.map(s => s && normalizeClueId(s.id)).filter(Boolean)
    if (slotIds.length !== 3) {
      triggerSynthesisError('请向合成栏拖入 3 条线索')
      return
    }
    const isTruth1 = arraysEqualAsSet(slotIds, config.truth1)
    const isTruth2 = arraysEqualAsSet(slotIds, config.truth2)
    
    if (!isTruth1 && !isTruth2) {
      triggerSynthesisError('线索组合与该人物的真相不匹配')
      return
    }
    
    setSynthesisError('')
    const title = isTruth1 ? `【${name}-死亡真相】` : `【${name}-死亡真相 2】`
    const storyConfig = truthStories[name]
    const content = storyConfig
      ? (isTruth1 ? storyConfig.truth1Story : storyConfig.truth2Story)
      : '真相已还原'
    
    setTruthFlashbackData({ title, content })
    
    if (isTruth1) {
      setTruth1CompletedNames(prev => (prev.includes(name) ? prev : [...prev, name]))
    } else {
      setTruth2CompletedNames(prev => (prev.includes(name) ? prev : [...prev, name]))
    }
    
    setSynthesisSlots([null, null, null])
  }
  
  const getGroupedInventory = () => {
    const groups = {}
    inventory.forEach(item => {
      let groupKey = '其他'
      if (item.id.startsWith('XS')) groupKey = '死神线索'
      else if (/^\d{3}/.test(item.id)) groupKey = item.id.substring(0, 3) + '房间'
      if (!groups[groupKey]) groups[groupKey] = []
      groups[groupKey].push(item)
    })
    return groups
  }
  
  const handleShowTruthReview = (name, type) => {
    const storyConfig = truthStories[name]
    if (!storyConfig) return
    const title = type === 1 ? `【${name}-死亡真相】` : `【${name}-死亡真相 2】`
    const content = type === 1 ? storyConfig.truth1Story : storyConfig.truth2Story
    setTruthFlashbackData({ title, content })
  }
  
  useEffect(() => {
    if (hasTriggeredTruthAll) return
    const allNames = Object.keys(truthClueMap)
    if (!allNames.every(n => truth1CompletedNames.includes(n))) return

    const timer = setTimeout(() => {
      const allHiddenClues = Object.values(truthClueMap)
        .map(cfg => cfg.hiddenClue)
        .filter(Boolean)

      setUnlockedHiddenIds(prev => {
        const s = new Set(prev)
        allHiddenClues.forEach(id => s.add(id))
        return Array.from(s)
      })
      setIsJiangXiaoliTruth1Unlocked(true)

      const dialogLines = [
        { sender: 'user', text: '喂。', type: 'text' },
        { sender: 'user', text: '我已经知道真相了。', type: 'text' },
        { sender: 'death', text: '哦？怎样的真相？', type: 'text' },
        { sender: 'user', text: '……非异人作恶，异人受苦报，自业自得果。', type: 'text' },
        { sender: 'user', text: '做过的事，总是要还的。', type: 'text' },
        { sender: 'death', text: '看来你挺有感触的。', type: 'text' },
        { sender: 'death', text: '我刚刚又复原了一部分线索，你可以去看看有什么遗漏的地方。', type: 'text' }
      ]

      setChatHistory(prev => {
        let nextId = prev.length + 1
        const divider = { id: nextId++, sender: 'system', type: 'divider', text: '真相初现' }
        const appended = dialogLines.map(line => ({
          id: nextId++,
          sender: line.sender === 'death' ? 'death' : 'user',
          text: line.text,
          type: line.type
        }))
        return [...prev, divider, ...appended]
      })
      setHasUnread(true)
      setHasTriggeredTruthAll(true)
      showDeathTeaser('死神似乎有新的话要说…')
    }, 0)

    return () => clearTimeout(timer)
  }, [truth1CompletedNames, hasTriggeredTruthAll, truthClueMap])

  useEffect(() => {
    if (hasTriggeredTruth2All || canTriggerDialogue3) return
    const allNames = Object.keys(truthClueMap)
    if (!allNames.every(n => truth2CompletedNames.includes(n))) return

    const timer = setTimeout(() => {
      setCanTriggerDialogue3(true)
      setHasUnread(true)
      showDeathTeaser('死神在等你给出答案…')
    }, 0)

    return () => clearTimeout(timer)
  }, [truth2CompletedNames, hasTriggeredTruth2All, canTriggerDialogue3, truthClueMap])
  
  const handleFinalChoice = (choice) => {
    setFinalChoice(choice)
    setGameStatus('ending')
  }

  const handleReturnFromEnding = () => {
    setFinalChoice(null)
    setShowFinalChoiceModal(false)
    setGameStatus('hotel')
  }

  const rooms = ['101', '102', '103', '201', '202', '203']
  
  // 辅助函数：生成灰烬粒子 (使用惰性 state 避免重渲染时位置跳变)
  const [ashParticles] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      width: `${Math.random() * 4 + 2}px`,
      height: `${Math.random() * 4 + 2}px`,
      duration: `${Math.random() * 5 + 5}s`,
      delay: `${Math.random() * 5}s`
    }))
  )

  const renderAshParticles = () => {
    return ashParticles.map(p => (
      <div 
        key={p.id} 
        className="ash" 
        style={{
          left: p.left,
          width: p.width,
          height: p.height,
          animationDuration: p.duration,
          animationDelay: p.delay
        }}
      />
    ))
  }

  return (
    <div className={`app-container ${isStarting ? 'game-starting' : ''}`}>
      {/* Loading Overlay */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <div className="loading-text">正在还原大火前的场景...</div>
          </div>
        </div>
      )}

      {/* Start Screen */}
      {gameStatus === 'start' && (
        <div className={`start-screen ${isStarting ? 'fade-out' : ''}`}>
          {/* 背景粒子与环境效果 */}
          <div className="ash-container">
            {renderAshParticles()}
          </div>
          <div className="fire-glow"></div>
          <div className="mist-overlay"></div>
          
          {/* 标题区域 */}
          <div className="title-wrapper">
            <h1 className="start-title">归宁旅馆</h1>
            <div className="start-subtitle">死亡档案 · 编号 2026-0223</div>
          </div>
          
          {/* 剧情文本区域 */}
          <div className="story-text">
            <p>
              <TypewriterText 
                text="你是一名灵异小说作家，最近因为没有素材很苦恼。" 
                delay={40}
                startDelay={1000}
                forceComplete={showStartBtn}
              />
            </p>
            <p>
              <TypewriterText 
                text="这天，一个自称是“死神”的男人找了过来。" 
                delay={40}
                startDelay={3000}
                forceComplete={showStartBtn}
              />
            </p>
            <p>
              <TypewriterText 
                text="他说有一家旅馆在昨天一夜之间起了大火，所有线索都被烧了干净。更糟糕的是，滞留的6个灵魂全部失去了记忆。" 
                delay={40}
                startDelay={5000}
                forceComplete={showStartBtn}
              />
            </p>
            <p>
              <TypewriterText 
                text="现在，他必须找到这旅馆中 6 个灵魂的身份和对应的死因才能回去交差。因为他还有别的业务要忙，所以找你来帮忙解决这件事。" 
                delay={40}
                startDelay={9000}
                forceComplete={showStartBtn}
              />
            </p>
            <p>
              <TypewriterText 
                text="他会尝试还原大火前的旅馆，但只能复原死物，且不保证线索的完整度，你需要寻找线索找到所有人的身份和真正死因。" 
                delay={40}
                startDelay={12000}
                onComplete={() => {
                  setShowStartBtn(true);
                  setShowGameTips(true);
                }}
                forceComplete={showStartBtn}
              />
            </p>
          </div>
          
          {/* 开始按钮 */}
          <div className={`btn-container ${showStartBtn ? 'visible' : ''}`}>
            <button className="start-btn" onClick={handleStartGame}>
              接受委托
            </button>
          </div>

          {/* 跳过按钮 */}
          {!showStartBtn && (
            <div className="skip-btn" onClick={() => {
              setShowStartBtn(true);
              setShowGameTips(true);
            }}>
              跳过剧情
            </div>
          )}
        </div>
      )}

      {/* 游玩提示弹窗 - 移出 start-screen 容器，防止布局干扰 */}
      {showGameTips && (
        <div className="modal-overlay tips-modal-overlay" onClick={() => setShowGameTips(false)}>
          <div className="modal-content tips-modal-content" role="dialog" aria-modal="true" aria-label="游玩提示" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">游玩提示</h3>
            <div className="tips-list">
              <p>1.主要玩法是收集线索合成真相，每个真相需要 3 个线索碎片；</p>
              <p>2.一般情况下，1 个线索碎片仅对应 1 个人；</p>
              <p>3.旅馆房间需要输入对应住户名称解锁，203 未上锁；</p>
              <p>4.点击房间里的物件进行查验。收集过的线索可以在「线索」栏回看。</p>
              <p>5.支持线索的文字标记，在线索详情处，推荐标记住户姓名。</p>
              {hasTriggeredTruthAll && (
                <div style={{ color: '#ff8a80', fontWeight: 'bold', borderTop: '1px dashed rgba(255, 138, 128, 0.3)', marginTop: '10px', paddingTop: '10px' }}>
                  <p>6. 开启【真相 2】探索：</p>
                  <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>· 所有线索碎片将被重新使用，请寻找新的组合方案；</p>
                  <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>· 同一人物的真相 2 与真相 1 可能共享 1-2 个线索；</p>
                  <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>· 线索旁的 “t1” 标签表示其曾属于真相 1。</p>
                </div>
              )}
            </div>
            <button className="modal-btn confirm" onClick={() => setShowGameTips(false)}>
              我已知晓
            </button>
          </div>
        </div>
      )}
      
          {/* Hotel Main Screen */}
      {(gameStatus === 'hotel' || gameStatus === 'room') && (
        <div
          className={`hotel-screen hotel-themed${isMobileLayout ? ' is-mobile-layout' : ''}`}
          style={mobileViewportHeight ? { '--mobile-vv-height': `${mobileViewportHeight}px` } : undefined}
        >
          <header className="hotel-header">
            {inRoom ? (
              <button type="button" className="hotel-control hotel-back" onClick={returnToHotel}>← 返回旅馆</button>
            ) : (
              <button type="button" className="hotel-control hotel-back" onClick={handleShowTips}>游玩提示</button>
            )}
            <div className="hotel-heading">
              {inRoom ? (
                <>
                  <span className="hotel-number">{currentRoomId}</span>
                  <div>
                    <h1>{currentRoomId === '203' ? '杂物间' : '客房'}</h1>
                    <p>{roomStatus}</p>
                  </div>
                </>
              ) : <h1>归宁旅馆</h1>}
            </div>
            <div className="hotel-header-controls">
              <a className="hotel-version-link" href={window.location.pathname}>版本选择</a>
              {isMobileLayout ? (
                <button
                  type="button"
                  className="hotel-control mobile-save-trigger"
                  onClick={openSaveManager}
                >存档</button>
              ) : (
                <>
                  <button
                    type="button"
                    className="hotel-control"
                    aria-controls="hotel-inventory"
                    aria-expanded={isLeftOpen}
                    onClick={() => setIsLeftOpen(open => !open)}
                  >线索</button>
                  <button
                    type="button"
                    className="hotel-control"
                    aria-controls="hotel-synthesis"
                    aria-expanded={isRightOpen}
                    onClick={() => setIsRightOpen(open => !open)}
                  >合成真相</button>
                </>
              )}
            </div>
          </header>
          {/* Notification Toast */}
          {notification && (
            <div className="notification-toast" role="status">
              {notification}
            </div>
          )}
          
          {/* Left Sidebar: Inventory */}
          <div
            id="hotel-inventory"
            className={`sidebar left-sidebar ${isLeftOpen ? 'open' : 'closed'}`}
            inert={!isLeftOpen}
          >
            <div className="sidebar-content">
              <h2 className="sidebar-title">物品栏</h2>
              <div className="inventory-list">
                {inventory.length === 0 ? (
                  <div className="empty-tip">暂无收集的线索</div>
                ) : (
                  Object.entries(getGroupedInventory()).map(([groupName, items]) => (
                    <div key={groupName} className="inventory-group">
                      <h3 className="inventory-group-title">{groupName}</h3>
                      {items.map((item) => {
                        // 判定线索状态
                        const normalizedId = normalizeClueId(item.id);
                        
                        // 是否是真相1的相关线索
                        const isRelatedToT1 = Object.values(truthClueMap).some(config => 
                          config.truth1.includes(normalizedId)
                        );
                        
                        // 是否在已完成的真相1中
                        const isInCompletedT1 = truth1CompletedNames.some(name => 
                          truthClueMap[name]?.truth1.includes(normalizedId)
                        );
                        
                        // 是否在已完成的真相2中
                        const isInCompletedT2 = truth2CompletedNames.some(name => 
                          truthClueMap[name]?.truth2.includes(normalizedId)
                        );

                        let cardClass = "clue-card";
                        let showT1Label = false;

                        if (!hasTriggeredTruthAll) {
                           // 死神对话2之前：成功合成真相1的变灰
                           if (isInCompletedT1) cardClass += " success-gray";
                         } else {
                           // 死神对话2之后：所有恢复红色（默认），t1相关打上标签，成功合成真相2的变灰
                           if (isRelatedToT1) showT1Label = true;
                           if (isInCompletedT2) cardClass += " success-gray";
                         }

                        const isInSlot = synthesisSlots.some(slot => slot && slot.id === item.id);

                        return (
                          <div
                            key={item.id}
                            className={cardClass}
                            data-dragging={draggedClueId === item.id}
                            data-in-slot={isInSlot || undefined}
                            draggable="true"
                            onDragStart={(e) => handleDragStart(e, item)}
                            onDragEnd={() => {
                              setDraggedClueId(null)
                              setDropIndex(null)
                            }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={event => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                setSelectedClue(item)
                              }
                            }}
                            onClick={() => setSelectedClue(item)}
                          >
                            <div className="clue-title-row">
                              <span className="clue-main-title">{item.title}</span>
                              {isInSlot && <span className="in-slot-tag">已放入</span>}
                              {showT1Label && <span className="t1-tag">t1</span>}
                              {item.customLabel && (
                                <span className="custom-clue-label" title={item.customLabel}>
                                  {item.customLabel}
                                </span>
                              )}
                              {!isMobileLayout && isTouchDevice && (
                                <button
                                  type="button"
                                  className={`touch-slot-toggle${isInSlot ? ' active' : ''}`}
                                  aria-label={isInSlot ? `从合成栏移出${item.title}` : `投入合成栏：${item.title}`}
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    if (!isRightOpen) setIsRightOpen(true)
                                    handleToggleClueInSlot(item)
                                  }}
                                >
                                  {isInSlot ? '已投入' : '+投入'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          {/* Center Content: Switch between Hotel Doors and Room */}
          <div className={`hotel-stage-shell ${sceneFading ? 'is-fading' : ''}`}>
          {gameStatus === 'hotel' ? (
            <main className="hotel-hall">
              {/* Final Choice Prompt (Triggered by user click in death dialog) */}
              {showFinalChoiceModal && !finalChoice && (
                <div className="final-choice-overlay">
                    <div className="final-choice-content">
                        <h2 className="final-choice-title">最终的抉择</h2>
                        <p className="final-choice-desc">死神正在等待你的答案。大火烧尽了一切，唯有你的笔尖能决定他们的终局。</p>
                        <div className="final-choice-buttons">
                            <button className="final-btn choice-1" onClick={() => handleFinalChoice('truth1')}>
                                提交【真相1】
                                <span className="btn-subtext">真相 1：执念造就的因果</span>
                            </button>
                            <button className="final-btn choice-2" onClick={() => handleFinalChoice('truth2')}>
                                提交【真相2】
                                <span className="btn-subtext">真相 2：无可奈何的意外</span>
                            </button>
                        </div>
                    </div>
                </div>
              )}
              <div className="hotel-building-viewport">
                <nav className="hotel-building" aria-label="旅馆两层客房">
                  <img src={hotelArt} alt="" draggable="false" />
                  {rooms.map((room, index) => {
                    const unlocked = unlockedRooms.includes(room)
                    const collectedIds = new Set(inventory.map(item => normalizeClueId(item.id)))
                    const roomHiddenIds = unlockedHiddenIds.filter(id => id.startsWith(room))
                    if (room === '203' && isJiangXiaoliTruth1Unlocked && !roomHiddenIds.includes('20303')) {
                      roomHiddenIds.push('20303')
                    }
                    const hasNewHidden = unlocked && roomHiddenIds.some(id => !collectedIds.has(id))
                    return (
                      <button
                        type="button"
                        key={room}
                        className="hotel-room-door"
                        style={{ left: `${[23.3, 50.3, 77.3][index % 3]}%`, top: room.startsWith('2') ? '31%' : '66%' }}
                        aria-label={`${room} ${unlocked ? (hasNewHidden ? '可进入，有新变化' : '可进入') : '已上锁'}`}
                        data-unlocked={unlocked}
                        data-has-new={hasNewHidden || undefined}
                        onClick={() => handleRoomClick(room)}
                      />
                    )
                  })}
                </nav>
              </div>
              <button type="button" className="hotel-control hotel-reset" onClick={openSaveManager}>存档管理</button>
            </main>
          ) : (
            <RoomManager
              roomId={currentRoomId}
              onCollect={handleGenericCollectClue}
              onShowDetail={setSelectedClue}
              inventory={inventory}
              isTruth1Unlocked={isJiangXiaoliTruth1Unlocked}
              unlockedHiddenIds={unlockedHiddenIds}
            />
          )}
          </div>
          
          {/* Right Sidebar: Truth Synthesis */}
          <div
            id="hotel-synthesis"
            className={`sidebar right-sidebar ${isRightOpen ? 'open' : 'closed'}`}
            inert={!isRightOpen}
          >
            <div className="sidebar-content">
              <h2 className="sidebar-title">合成真相</h2>
              
              {/* 真相进度条 */}
              <div className="truth-progress-container">
                <div className="truth-progress-label">
                  还原进度: {truth1CompletedNames.length + truth2CompletedNames.length}/{hasTriggeredTruthAll ? 12 : 6}
                </div>
                <div className="truth-progress-bar-bg">
                  <div 
                    className="truth-progress-bar-fill" 
                    style={{ 
                      width: `${((truth1CompletedNames.length + truth2CompletedNames.length) / (hasTriggeredTruthAll ? 12 : 6)) * 100}%` 
                    }}
                  ></div>
                </div>
                <p className="truth-phase-hint">
                  {hasTriggeredTruthAll ? '重审证物，寻找另一重解释' : '还原 6 位住户的死因'}
                </p>
              </div>

              <div className={`synthesis-form ${synthesisErrorPulse ? 'synthesis-error' : ''}`}>
                <input
                  type="text"
                  className="name-input"
                  placeholder="请输入人物姓名"
                  value={synthesisName}
                  onChange={(e) => { setSynthesisName(e.target.value); setSynthesisError('') }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSynthesize()}
                />
                
                <div className="clue-drop-section">
                  <h3 className="section-subtitle">线索投入（需 3 个）</h3>
                  <div className="clue-drop-container" data-dragging-clue={draggedClueId ? 'true' : undefined}>
                    {synthesisSlots.map((slot, index) => (
                      <div
                        key={index}
                        className={`clue-drop-box ${slot ? 'filled' : ''}${dropIndex === index ? ' drop-ready' : ''}`}
                        onDragOver={handleDragOver}
                        onDragEnter={event => {
                          handleDragOver(event)
                          if (event.dataTransfer.types.includes('clue')) setDropIndex(index)
                        }}
                        onDragLeave={event => {
                          if (!event.currentTarget.contains(event.relatedTarget)) setDropIndex(null)
                        }}
                        onDrop={(e) => handleDrop(e, index)}
                        onClick={() => slot && handleRemoveFromSlot(index)}
                        title={slot ? '点击移除' : ''}
                      >
                        {slot ? (
                          <div className="dropped-clue">
                            {slot.title}
                          </div>
                        ) : (
                          '拖入线索'
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <button className="synthesize-btn" onClick={handleSynthesize}>合成真相</button>
                {synthesisError && <p className="inline-field-error" role="status">{synthesisError}</p>}
              </div>
              
              {/* Truth Review Section */}
              {(truth1CompletedNames.length > 0 || truth2CompletedNames.length > 0) && (
                <div className="truth-review-section">
                  <h2 className="sidebar-title" style={{ marginTop: '1.6rem' }}>案件档案</h2>
                  <div className="truth-dossier-list">
                    {Object.keys(truthClueMap).map(name => {
                      const hasT1 = truth1CompletedNames.includes(name)
                      const hasT2 = truth2CompletedNames.includes(name)
                      if (!hasT1 && !hasT2 && !hasTriggeredTruthAll) return null
                      return (
                        <div key={name} className="truth-dossier-row">
                          <span className="truth-dossier-name">{name}</span>
                          <div className="truth-dossier-badges">
                            <button
                              type="button"
                              className={`truth-dossier-chip ${hasT1 ? 'done' : 'pending'}`}
                              disabled={!hasT1}
                              onClick={() => hasT1 && handleShowTruthReview(name, 1)}
                            >
                              {hasTriggeredTruthAll ? '真相 1' : '真相'}
                            </button>
                            {hasTriggeredTruthAll && (
                              <button
                                type="button"
                                className={`truth-dossier-chip ${hasT2 ? 'done' : 'pending'}`}
                                disabled={!hasT2}
                                onClick={() => hasT2 && handleShowTruthReview(name, 2)}
                              >
                                真相 2
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Mobile Unified Workbench Drawer (Synthesis + Inventory + Dossier) */}
          {isMobileLayout && isMobileWorkbenchOpen && (
            <div
              className="mobile-workbench-overlay"
              onClick={() => setIsMobileWorkbenchOpen(false)}
            >
              <section
                id="mobile-workbench"
                className="mobile-workbench-sheet"
                role="dialog"
                aria-modal="true"
                aria-label="线索与真相合成"
                onClick={e => e.stopPropagation()}
              >
                <div className="mobile-workbench-header">
                  <div className="mobile-workbench-tabs" role="tablist" aria-label="推理工作台">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mobileWorkbenchTab === 'synthesis'}
                      className={`mobile-workbench-tab${mobileWorkbenchTab === 'synthesis' ? ' active' : ''}`}
                      onClick={() => setMobileWorkbenchTab('synthesis')}
                    >
                      推理合成
                      <span className="mobile-tab-count">{inventory.length}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mobileWorkbenchTab === 'dossier'}
                      className={`mobile-workbench-tab${mobileWorkbenchTab === 'dossier' ? ' active' : ''}`}
                      onClick={() => setMobileWorkbenchTab('dossier')}
                    >
                      案件档案
                      <span className="mobile-tab-count">
                        {truth1CompletedNames.length + truth2CompletedNames.length}/{hasTriggeredTruthAll ? 12 : 6}
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="mobile-workbench-close"
                    aria-label="关闭推理工作台"
                    onClick={() => setIsMobileWorkbenchOpen(false)}
                  >×</button>
                </div>

                {mobileWorkbenchTab === 'synthesis' ? (
                  <div className="mobile-workbench-body">
                    <div className={`mobile-synthesis-sticky ${synthesisErrorPulse ? 'synthesis-error' : ''}`}>
                      <div className="mobile-progress-row">
                        <span>还原进度 {truth1CompletedNames.length + truth2CompletedNames.length}/{hasTriggeredTruthAll ? 12 : 6}</span>
                        <span className="mobile-progress-hint">
                          {hasTriggeredTruthAll ? '重审证物，寻找另一重解释' : '点选下方 3 条线索投入槽位'}
                        </span>
                      </div>
                      <div className="mobile-name-row">
                        <input
                          type="text"
                          className="name-input mobile-name-input"
                          placeholder="输入住户姓名"
                          value={synthesisName}
                          onChange={(e) => { setSynthesisName(e.target.value); setSynthesisError('') }}
                          onKeyDown={(e) => e.key === 'Enter' && handleSynthesize()}
                        />
                        <button type="button" className="synthesize-btn mobile-synth-submit" onClick={handleSynthesize}>
                          合成
                        </button>
                      </div>
                      <div className="mobile-slot-grid">
                        {synthesisSlots.map((slot, index) => (
                          <button
                            key={index}
                            type="button"
                            className={`mobile-slot-chip${slot ? ' filled' : ''}`}
                            onClick={() => slot && handleRemoveFromSlot(index)}
                            aria-label={slot ? `移出槽位 ${index + 1}：${slot.title}` : `空槽位 ${index + 1}`}
                          >
                            {slot ? (
                              <>
                                <span className="mobile-slot-text">{slot.title}</span>
                                <span className="mobile-slot-remove" aria-hidden="true">×</span>
                              </>
                            ) : (
                              <span className="mobile-slot-placeholder">线索 {index + 1}</span>
                            )}
                          </button>
                        ))}
                      </div>
                      {synthesisError && <p className="inline-field-error" role="status">{synthesisError}</p>}
                    </div>

                    <div className="mobile-clue-scroll">
                      {inventory.length === 0 ? (
                        <div className="empty-tip">暂无收集的线索，先去房间查验物件吧</div>
                      ) : (
                        Object.entries(getGroupedInventory()).map(([groupName, items]) => (
                          <div key={groupName} className="inventory-group">
                            <h3 className="inventory-group-title">{groupName}</h3>
                            {items.map((item) => {
                              const normalizedId = normalizeClueId(item.id)
                              const isRelatedToT1 = Object.values(truthClueMap).some(config =>
                                config.truth1.includes(normalizedId)
                              )
                              const isInCompletedT1 = truth1CompletedNames.some(name =>
                                truthClueMap[name]?.truth1.includes(normalizedId)
                              )
                              const isInCompletedT2 = truth2CompletedNames.some(name =>
                                truthClueMap[name]?.truth2.includes(normalizedId)
                              )
                              let cardClass = 'mobile-clue-row'
                              let showT1Label = false
                              if (!hasTriggeredTruthAll) {
                                if (isInCompletedT1) cardClass += ' success-gray'
                              } else {
                                if (isRelatedToT1) showT1Label = true
                                if (isInCompletedT2) cardClass += ' success-gray'
                              }
                              const isInSlot = synthesisSlots.some(slot => slot && slot.id === item.id)
                              return (
                                <div key={item.id} className={cardClass} data-in-slot={isInSlot || undefined}>
                                  <button
                                    type="button"
                                    className="mobile-clue-pick"
                                    onClick={() => handleToggleClueInSlot(item)}
                                    aria-pressed={isInSlot}
                                  >
                                    <span className={`mobile-pick-indicator${isInSlot ? ' checked' : ''}`} aria-hidden="true">
                                      {isInSlot ? '✓' : '+'}
                                    </span>
                                    <span className="mobile-clue-meta">
                                      <span className="clue-main-title">{item.title}</span>
                                      <span className="mobile-clue-tags">
                                        {isInSlot && <span className="in-slot-tag">已放入</span>}
                                        {showT1Label && <span className="t1-tag">t1</span>}
                                        {item.customLabel && (
                                          <span className="custom-clue-label">{item.customLabel}</span>
                                        )}
                                      </span>
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    className="mobile-clue-inspect"
                                    onClick={() => setSelectedClue(item)}
                                    aria-label={`查看${item.title}详情`}
                                  >
                                    查看
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mobile-dossier-scroll">
                    <div className="truth-progress-container">
                      <div className="truth-progress-label">
                        还原进度: {truth1CompletedNames.length + truth2CompletedNames.length}/{hasTriggeredTruthAll ? 12 : 6}
                      </div>
                      <div className="truth-progress-bar-bg">
                        <div
                          className="truth-progress-bar-fill"
                          style={{
                            width: `${((truth1CompletedNames.length + truth2CompletedNames.length) / (hasTriggeredTruthAll ? 12 : 6)) * 100}%`
                          }}
                        />
                      </div>
                      <p className="truth-phase-hint">
                        {hasTriggeredTruthAll ? '重审证物，寻找另一重解释' : '还原 6 位住户的死因'}
                      </p>
                    </div>
                    {truth1CompletedNames.length === 0 && truth2CompletedNames.length === 0 ? (
                      <div className="empty-tip">尚未还原任何住户的真相</div>
                    ) : (
                      <div className="truth-dossier-list">
                        {Object.keys(truthClueMap).map(name => {
                          const hasT1 = truth1CompletedNames.includes(name)
                          const hasT2 = truth2CompletedNames.includes(name)
                          if (!hasT1 && !hasT2 && !hasTriggeredTruthAll) return null
                          return (
                            <div key={name} className="truth-dossier-row">
                              <span className="truth-dossier-name">{name}</span>
                              <div className="truth-dossier-badges">
                                <button
                                  type="button"
                                  className={`truth-dossier-chip ${hasT1 ? 'done' : 'pending'}`}
                                  disabled={!hasT1}
                                  onClick={() => {
                                    if (!hasT1) return
                                    setIsMobileWorkbenchOpen(false)
                                    handleShowTruthReview(name, 1)
                                  }}
                                >
                                  {hasTriggeredTruthAll ? '真相 1' : '真相'}
                                </button>
                                {hasTriggeredTruthAll && (
                                  <button
                                    type="button"
                                    className={`truth-dossier-chip ${hasT2 ? 'done' : 'pending'}`}
                                    disabled={!hasT2}
                                    onClick={() => {
                                      if (!hasT2) return
                                      setIsMobileWorkbenchOpen(false)
                                      handleShowTruthReview(name, 2)
                                    }}
                                  >
                                    真相 2
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Mobile Bottom Navigation Bar */}
          {isMobileLayout && (
            <nav className="mobile-bottom-nav" aria-label="主导航">
              {!isDeathDialogOpen && deathTeaser && (
                <button
                  type="button"
                  className="mobile-death-teaser"
                  onClick={() => {
                    setIsMobileWorkbenchOpen(false)
                    setIsDeathDialogOpen(true)
                    setHasUnread(false)
                    setDeathTeaser('')
                  }}
                >
                  {deathTeaser}
                </button>
              )}
              <button
                type="button"
                className={`mobile-nav-btn${!isMobileWorkbenchOpen && !isDeathDialogOpen ? ' active' : ''}`}
                onClick={() => {
                  setIsMobileWorkbenchOpen(false)
                  setIsDeathDialogOpen(false)
                }}
              >
                <span className="mobile-nav-label">{inRoom ? `${currentRoomId} 房` : '大厅'}</span>
              </button>
              <button
                type="button"
                className={`mobile-nav-btn${isMobileWorkbenchOpen ? ' active' : ''}`}
                aria-expanded={isMobileWorkbenchOpen}
                aria-controls="mobile-workbench"
                onClick={() => {
                  setIsDeathDialogOpen(false)
                  setIsMobileWorkbenchOpen(open => !open)
                }}
              >
                <span className="mobile-nav-label">推理</span>
                <span className="mobile-nav-badge">
                  {synthesisSlots.filter(Boolean).length > 0
                    ? `${synthesisSlots.filter(Boolean).length}/3`
                    : inventory.length}
                </span>
              </button>
              <button
                type="button"
                className={`mobile-nav-btn${isDeathDialogOpen ? ' active' : ''}`}
                aria-expanded={isDeathDialogOpen}
                onClick={() => {
                  const nextOpen = !isDeathDialogOpen
                  setIsMobileWorkbenchOpen(false)
                  setIsDeathDialogOpen(nextOpen)
                  if (nextOpen) {
                    setHasUnread(false)
                    setDeathTeaser('')
                  }
                }}
              >
                <span className="mobile-nav-label">死神</span>
                {(hasUnread || canTriggerDialogue1_5 || canTriggerDialogue3) && !isDeathDialogOpen && (
                  <span className="mobile-nav-dot" aria-label="有新消息" />
                )}
              </button>
            </nav>
          )}

          {/* Floating Death Icon (Desktop only) */}
          {!isMobileLayout && (
          <div 
            className={`death-icon-container ${isDragging ? 'dragging' : ''}`}
            onMouseDown={handleMouseDown}
            style={{
              left: `${iconPos.x}px`,
              top: `${iconPos.y}px`,
              position: 'fixed'
            }}
          >
              {!isDeathDialogOpen && deathTeaser && (
                <button
                  type="button"
                  className="death-teaser-bubble"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    setIsDeathDialogOpen(true)
                    setHasUnread(false)
                    setDeathTeaser('')
                  }}
                >
                  {deathTeaser}
                </button>
              )}
              <div
                className="death-icon"
                onClick={() => {
                  // Only toggle if we haven't been dragging
                  if (!hasMoved.current) {
                    const nextOpen = !isDeathDialogOpen
                    setIsDeathDialogOpen(nextOpen)
                    if (nextOpen) {
                      setHasUnread(false)
                      setDeathTeaser('')
                    }
                  }
                }}
              >
                {(hasUnread || canTriggerDialogue1_5 || canTriggerDialogue3) && !isDeathDialogOpen && <div className="notification-dot"></div>}
              
              <div className="skull-shape">
                <div className="skull-eyes"></div>
                <div className="skull-nose"></div>
                <div className="skull-teeth"></div>
              </div>
            </div>
          </div>
          )}
            
          {/* Death Dialog */}
          {isDeathDialogOpen && (
            <div 
              className={`death-dialog${isMobileLayout ? ' mobile-death-dialog' : ''}`}
              style={isMobileLayout ? undefined : {
                left: `${Math.max(12, Math.min(iconPos.x, window.innerWidth - 452))}px`,
                top: `${Math.max(12, Math.min(iconPos.y - 590, window.innerHeight - 592))}px`,
                position: 'fixed'
              }}
            >
              <div className="dialog-header" onMouseDown={event => {
                if (isMobileLayout || event.target.closest('button,.close-btn')) return
                dragOffset.current = { x: event.clientX - iconPos.x, y: event.clientY - iconPos.y }
                setIsDragging(true)
              }}>
                <span className="dialog-title">与死神的对话</span>
                <span
                  className="close-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsDeathDialogOpen(false)
                  }}
                >×</span>
              </div>
              <div
                className="dialog-content chat-content"
                ref={deathViewport}
                onClick={(e) => {
                  if (e.target.closest('.collectible-text, .collected-text')) return
                  if (displayedMessages.length < chatHistory.length) {
                    revealNextDeathMessage()
                  }
                }}
                onScroll={event => {
                const node = event.currentTarget
                deathScroll.current = node.scrollTop
                const reading = node.scrollHeight - node.scrollTop - node.clientHeight > 48
                setReadingDeathHistory(reading)
                if (!reading) setSeenDeathMessages(displayedMessages.length)
              }}>
                {displayedMessages.map((msg) => (
                  msg.type === 'divider' ? (
                    <div key={msg.id} className="chat-divider" role="separator">
                      <span>{msg.text}</span>
                    </div>
                  ) : (
                  <div key={msg.id} className={`chat-message ${msg.sender}`}>
                    <div className="message-sender">{msg.sender === 'death' ? '死神' : '你'}</div>
                    <div className="message-bubble">
                      {msg.type === 'clue' ? (
                        <>
                          {msg.text}
                          <span
                            className={isDeathClueCollected(msg.clueId) ? "collected-text" : "collectible-text"}
                            onClick={() => handleCollectClue(msg.clueId)}
                            title={isDeathClueCollected(msg.clueId) ? "已收集" : "点击收集线索"}
                          >
                            {isDeathClueCollected(msg.clueId) ? '【已收集】' : '【可收集】'}
                          </span>
                        </>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                  )
                ))}
                {displayedMessages.length < chatHistory.length && chatHistory[displayedMessages.length].sender === 'death' && (
                  <div className="chat-message death thinking">
                    <div className="message-sender">死神</div>
                    <div className="message-bubble">
                      <span className="thinking-dots" aria-label="对方正在输入"><i /><i /><i /></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              {readingDeathHistory && seenDeathMessages < displayedMessages.length && <button className="dialog-option-btn death-new-messages" onClick={() => setReadingDeathHistory(false)}>新消息 ↓</button>}

              {/* 对话触发选项 */}
              {(canTriggerDialogue1_5 || canTriggerDialogue3 || showHiddenOptions || (hasTriggeredTruth2All && !finalChoice && !showFinalChoiceModal)) && (displayedMessages.length >= chatHistory.length) && (
                <div className="dialog-options">
                  {showHiddenOptions && (
                    <>
                      <button 
                        className="dialog-option-btn" 
                        onClick={() => handleHiddenChoice('identity')}
                      >
                        关于死神这一身份
                      </button>
                      <button 
                        className="dialog-option-btn" 
                        onClick={() => handleHiddenChoice('commission')}
                      >
                        关于这次委托
                      </button>
                    </>
                  )}
                  {canTriggerDialogue1_5 && (
                    <button 
                      className="dialog-option-btn" 
                      onClick={handleTriggerDialogue1_5}
                    >
                      一周前的灵魂难道是来复仇的？（点击发送）
                    </button>
                  )}
                  {canTriggerDialogue3 && (
                    <button 
                      className="dialog-option-btn" 
                      onClick={handleTriggerDialogue3}
                    >
                      为什么有2种真相（点击发送）
                    </button>
                  )}
                  {hasTriggeredTruth2All && !finalChoice && !showFinalChoiceModal && (
                    <button 
                      className="dialog-option-btn highlight" 
                      onClick={handleEnterFinalChoice}
                    >
                      进入最后的选择
                    </button>
                  )}
                </div>
              )}

              <div className="chat-input-area">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="输入对话..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  onMouseDown={(e) => e.stopPropagation()} // Prevent dragging when clicking input
                />
                <button 
                  className="send-btn" 
                  onClick={handleSendMessage}
                  onMouseDown={(e) => e.stopPropagation()} // Prevent dragging when clicking button
                >发送</button>
              </div>
            </div>
          )}
          
          {/* Verification Modal */}
          {selectedRoom && (
            <div className="modal-overlay" onClick={() => { setSelectedRoom(null); setVerifyError('') }}>
              <div className="modal-content verification-modal" role="dialog" aria-modal="true" aria-label={`身份验证 - ${selectedRoom}`} onClick={e => e.stopPropagation()}>
                <h3 className="modal-title">身份验证 - {selectedRoom}</h3>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="请输入姓名"
                  value={verificationName}
                  autoFocus
                  onChange={(e) => { setVerificationName(e.target.value); setVerifyError('') }}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerifyConfirm()}
                />
                {verifyError && <p className="inline-field-error" role="status">{verifyError}</p>}
                <div className="modal-actions">
                  <button type="button" className="modal-btn cancel" onClick={() => { setSelectedRoom(null); setVerifyError('') }}>取消</button>
                  <button type="button" className="modal-btn confirm" onClick={handleVerifyConfirm}>确认</button>
                </div>
              </div>
            </div>
          )}
          
          {/* Clue Detail Modal */}
          {selectedClue && (
            <SceneInspection title={selectedClue.title || '线索详情'} onClose={() => {
              setSelectedClue(null);
              setIsEditingTag(false);
            }}>
              <div className="clue-detail-modal">
                <div className="modal-body">
                  <EvidenceVisual key={selectedClue.id} id={selectedClue.id} />
                  <p>{selectedClue.content}</p>
                  {inventory.some(item => item.id === selectedClue.id) && (
                    <div className="detail-actions" style={{ marginTop: '1.5rem', borderTop: '1px solid #333', paddingTop: '1rem' }}>
                      {!isEditingTag ? (
                        <button 
                          className="modal-btn confirm" 
                          onClick={() => {
                            const currentLabel = inventory.find(item => item.id === selectedClue.id)?.customLabel || '';
                            setTempTagValue(currentLabel);
                            setIsEditingTag(true);
                          }}
                        >
                          标记线索
                        </button>
                      ) : (
                        <div className="inline-edit-tag">
                          <input 
                            type="text"
                            className="inline-tag-input"
                            autoFocus
                            value={tempTagValue}
                            onChange={(e) => setTempTagValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleUpdateCustomLabel(selectedClue.id, tempTagValue.trim());
                                setIsEditingTag(false);
                              } else if (e.key === 'Escape') {
                                setIsEditingTag(false);
                              }
                            }}
                            placeholder="标记文字..."
                          />
                          <div className="inline-edit-buttons">
                            <button 
                              className="inline-btn confirm"
                              onClick={() => {
                                handleUpdateCustomLabel(selectedClue.id, tempTagValue.trim());
                                setIsEditingTag(false);
                              }}
                            >
                              确认
                            </button>
                            <button 
                              className="inline-btn cancel"
                              onClick={() => setIsEditingTag(false)}
                            >
                              取消
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </SceneInspection>
          )}
          
          {/* Truth Flashback Overlay */}
          {truthFlashbackData && (
            <TruthFlashback
              title={truthFlashbackData.title}
              content={truthFlashbackData.content}
              onClose={() => setTruthFlashbackData(null)}
            />
          )}
        </div>
      )}

      {/* Ending Screen */}
      {gameStatus === 'ending' && (
        <div className="ending-screen">
          <div className="ash-container">
            {renderAshParticles()}
          </div>
          <div className="ending-content">
            <h1 className="ending-title">结案：{finalChoice === 'truth1' ? '罪恶与惩罚' : '遗憾与安宁'}</h1>
            <div className="ending-text">
              {finalChoice === 'truth1' ? (
                <>
                  <p><TypewriterText text="死神走了，带着那份充满罪恶的档案。" delay={50} startDelay={500} /></p>
                  <p><TypewriterText text="蒋晓丽是杀人犯，许鹤是谋杀者，邹良生是勒索者……" delay={50} startDelay={2500} /></p>
                  <p><TypewriterText text="这是一个完美的悬疑故事，有动机，有手法，有人性的黑暗。" delay={50} startDelay={5500} /></p>
                  <p><TypewriterText text="我知道，这可能不是真相。" delay={50} startDelay={9000} /></p>
                  <p><TypewriterText text="也许蒋晓丽只是想去拿灭火器，也许许鹤只是过度自责，也许邹良生只是来还钱。" delay={50} startDelay={11000} /></p>
                  <p><TypewriterText text="但谁在乎呢？大火烧尽了一切，死人无法辩解。" delay={50} startDelay={15500} /></p>
                  <p><TypewriterText text="我最初只是为了找素材才接下这个委托。" delay={50} startDelay={18500} /></p>
                  <p><TypewriterText text="现在，我得到了最好的素材。" delay={50} startDelay={21000} /></p>
                </>
              ) : (
                <>
                  <p><TypewriterText text="死神走了，带着那份充满遗憾的档案。" delay={50} startDelay={500} /></p>
                  <p><TypewriterText text="赵青没能完成作品，邹良生难以偿还恩情，沈江河无法救下朋友……" delay={50} startDelay={2500} /></p>
                  <p><TypewriterText text="这是一个平淡的悲剧故事，没有反转，只有无奈和意外。" delay={50} startDelay={6500} /></p>
                  <p><TypewriterText text="我知道，这可能也不是真相。" delay={50} startDelay={10000} /></p>
                  <p><TypewriterText text="也许他们真的犯过罪，真的有过恶念，真的互相伤害过。" delay={50} startDelay={12000} /></p>
                  <p><TypewriterText text="但谁在乎呢？大火烧尽了一切，死人需要安宁。" delay={50} startDelay={15500} /></p>
                  <p><TypewriterText text="我最初只是为了找素材才接下这个委托。" delay={50} startDelay={18500} /></p>
                  <p><TypewriterText text="现在，我亲手毁掉了最好的素材。" delay={50} startDelay={21000} /></p>
                  <p><TypewriterText text="但当我写下“意外”二字时，我仿佛看到他们松了一口气。" delay={50} startDelay={23500} /></p>
                  <p><TypewriterText text="归宁旅馆的火灭了，记忆随灰烬被风吹去。" delay={50} startDelay={27000} /></p>
                  <p><TypewriterText text="愿你们在另一个世界安好。" delay={50} startDelay={30000} /></p>
                </>
              )}
            </div>
            <div className="ending-actions">
              <button className="restart-btn" onClick={handleReturnFromEnding}>返回</button>
              <button className="restart-btn secondary" onClick={() => setShowResetConfirm(true)}>清除存档并重置</button>
            </div>
          </div>
        </div>
      )}

      {/* Save Code & Reset Manager Modal */}
      {showSaveManager && (
        <div className="modal-overlay" onClick={() => setShowSaveManager(false)}>
          <div
            className="modal-content save-manager-modal"
            role="dialog"
            aria-modal="true"
            aria-label="存档管理"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="modal-title">存档管理</h3>
            <p className="save-manager-hint">
              可导出存档码备份当前进度，或在手机与电脑间跨设备续玩。
            </p>

            <div className="save-manager-section">
              <div className="save-section-head">
                <span>导出当前存档</span>
                <button type="button" className="modal-btn confirm save-inline-btn" onClick={handleCopySaveCode}>
                  复制存档码
                </button>
              </div>
              {exportedSaveCode ? (
                <textarea
                  className="save-code-box"
                  readOnly
                  rows={3}
                  value={exportedSaveCode}
                  aria-label="当前存档码"
                  onFocus={e => e.target.select()}
                />
              ) : (
                <p className="save-empty-note">当前暂无可导出的进度记录。</p>
              )}
            </div>

            <div className="save-manager-section">
              <label className="save-section-label" htmlFor="save-code-import-input">
                导入存档码（将覆盖当前进度）
              </label>
              <textarea
                id="save-code-import-input"
                className="save-code-box"
                rows={3}
                placeholder="粘贴以 GN2: 开头的存档码..."
                value={importCodeInput}
                onChange={e => {
                  setImportCodeInput(e.target.value)
                  if (saveManagerFeedback.text) setSaveManagerFeedback({ type: '', text: '' })
                }}
              />
              <button type="button" className="modal-btn confirm save-import-btn" onClick={handleImportSaveCode}>
                导入并恢复进度
              </button>
            </div>

            {saveManagerFeedback.text && (
              <p
                className={saveManagerFeedback.type === 'error' ? 'inline-field-error' : 'save-feedback-success'}
                role="status"
              >
                {saveManagerFeedback.text}
              </p>
            )}

            <div className="save-manager-footer">
              <button
                type="button"
                className="modal-btn save-danger-btn"
                onClick={() => {
                  setShowSaveManager(false)
                  setShowResetConfirm(true)
                }}
              >
                清除所有存档
              </button>
              <button type="button" className="modal-btn cancel" onClick={() => setShowSaveManager(false)}>
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Save Confirmation Modal */}
      {showResetConfirm && (
        <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="modal-content reset-confirm-modal" role="dialog" aria-modal="true" aria-label="确认清除存档" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">清除所有存档</h3>
            <p className="reset-confirm-desc">此操作将清空当前新版的所有线索、解锁进度与死神对话记录，且无法撤销。确定要重新开始吗？</p>
            <div className="modal-actions">
              <button type="button" className="modal-btn cancel" onClick={() => setShowResetConfirm(false)}>取消</button>
              <button type="button" className="modal-btn confirm" onClick={clearSave}>确认清除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
