import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { gameStorage } from '../../gameStorage'
import './PhoneReal.css'

export default function Phone({ isOpen, onClose, password, passwordHint, apps = ['wechat'], chatData = { contacts: [], moments: [] }, newsData = [], driveData = null, inventory = [], onCollect, isLocked: externalIsLocked, setIsLocked: externalSetIsLocked, storageKey }) {
  const [unlocked, setUnlocked] = useState(() => storageKey && gameStorage.getItem(storageKey) === 'unlocked')
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [app, setApp] = useState(null)
  const [tab, setTab] = useState('chat')
  const [contact, setContact] = useState(null)
  const [article, setArticle] = useState(null)
  const [momentsOpen, setMomentsOpen] = useState(false)
  const [collectedHere, setCollectedHere] = useState([])
  const isLocked = externalIsLocked !== undefined ? externalIsLocked : !!password && !unlocked
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer) }, [])
  const home = () => { setApp(null); setContact(null); setArticle(null); setTab('chat'); setMomentsOpen(false) }
  const close = () => { home(); setInput(''); setError(''); onClose() }
  useEffect(() => {
    if (!isOpen) return
    const onKey = event => { if (event.key === 'Escape') { event.stopImmediatePropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [isOpen, onClose])
  const unlock = event => {
    event.preventDefault()
    if (input !== password) { setError('密码错误'); setInput(''); return }
    if (externalSetIsLocked) externalSetIsLocked(false)
    else setUnlocked(true)
    if (storageKey) gameStorage.setItem(storageKey, 'unlocked')
    setInput(''); setError('')
  }
  const isCollected = id => inventory.some(item => item.id === id) || collectedHere.includes(id)
  const collect = clue => { if (!clue || isCollected(clue.clueId)) return; onCollect(clue); setCollectedHere(ids => [...ids, clue.clueId]) }
  const collectButton = (data, desc) => data?.isCollectable && data.clueId ? <button className="pp-collect" disabled={isCollected(data.clueId)} onClick={() => collect({ clueId: data.clueId, clueName: data.clueName || data.name || data.title || '行车记录', clueDesc: desc })}>{isCollected(data.clueId) ? '已收录' : '收录线索'}</button> : null
  const back = () => { if (contact) setContact(null); else if (article) setArticle(null); else if (momentsOpen) setMomentsOpen(false); else home() }
  if (!isOpen) return null
  const owner = storageKey?.includes('103') ? '赵青' : storageKey?.includes('201') ? '许鹤' : storageKey?.includes('202') ? '邹良生' : '我'
  const clock = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const contacts = chatData.contacts || []
  const title = contact?.name || (article ? '新闻详情' : momentsOpen ? '朋友圈' : app === 'wechat' ? ({ chat: '微信', contacts: '通讯录', discover: '发现', me: '我' }[tab]) : app === 'news' ? '新闻收藏' : '行车记录')
  const overlay = <div className="prop-phone-overlay" onClick={close}>
    <section className="prop-phone" role="dialog" aria-modal="true" aria-label={`${owner}的手机`} onClick={e => e.stopPropagation()}>
      <button className="pp-close" aria-label="关闭手机" onClick={close}>×</button>
      <div className={`pp-screen ${!app || isLocked ? 'pp-wallpaper' : ''}`}>
        <div className="pp-status"><time>{clock}</time><span className="pp-island" /><span><Icon name="signal" /><Icon name="wifi" /><Icon name="battery" /></span></div>
        {isLocked ? <form className="pp-lock" onSubmit={unlock}>
          <div className="pp-lock-clock">{clock}</div><div>{now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}</div>
          <div className="pp-unlock-prompt"><Icon name="lock" /><h2>输入密码</h2><p>{passwordHint}</p>
            <input autoFocus aria-label="手机密码" type="password" inputMode={/^\d+$/.test(password || '') ? 'numeric' : 'text'} autoComplete="off" value={input} onChange={e => { setInput(e.target.value); setError('') }} />
            <p className="pp-error" role="status">{error}</p><button type="submit">解锁</button>
          </div>
        </form> : !app ? <div className="pp-desktop"><div className="pp-date">{now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}</div><div className="pp-apps">{apps.map(key => <button key={key} onClick={() => { setApp(key); setTab('chat') }}><span className={`pp-app-icon ${key}`}><Icon name={key === 'wechat' ? 'wechat' : key === 'news' ? 'news' : 'map'} /></span><span>{key === 'wechat' ? '微信' : key === 'news' ? '新闻' : '行车记录'}</span></button>)}</div></div> : <div className={`pp-app pp-${app}`}>
          <header className="pp-header"><button aria-label="返回上一级" onClick={back}>‹</button><h2>{title}</h2><span className="pp-menu" aria-hidden="true">···</span></header>
          {app === 'wechat' && <>
            {contact ? <div className="pp-chat-scroll">{contact.messages.map((msg, i) => <div key={i}>
              {(i === 0 || msg.time !== contact.messages[i - 1].time) && <div className="pp-message-time">{msg.time}</div>}
              <div className={`pp-message ${msg.type}`}><Avatar name={msg.type === 'received' ? contact.name : owner} /><div className="pp-bubble">{msg.text}</div></div>
            </div>)}{collectButton(contact, contact.messages.at(-1)?.text)}</div> : momentsOpen ? <div className="pp-moments-scroll"><div className="pp-moments-cover"><span>{owner}</span><Avatar name={owner} /></div>{(chatData.moments || []).map((moment, i) => <article className="pp-moment" key={i}><Avatar name={owner} /><div><strong>{owner}</strong><p>{moment.text}</p><div className="pp-moment-meta"><time>{moment.time}</time><span>··</span></div><div className="pp-moment-social"><Icon name="heart" /> {moment.likes} <Icon name="chat" /> {moment.comments}</div>{collectButton(moment, moment.text)}</div></article>)}</div> : tab === 'chat' || tab === 'contacts' ? <div className="pp-list">
              {contacts.map((person, i) => <div className="pp-contact-wrap" key={i}><button className="pp-contact" onClick={() => setContact(person)}><Avatar name={person.name} /><span className="pp-contact-text"><span><strong>{person.name}</strong>{tab === 'chat' && <time>{person.messages.at(-1)?.time}</time>}</span>{tab === 'chat' && <small>{person.messages.at(-1)?.text}</small>}</span></button>{collectButton(person, person.messages.at(-1)?.text)}</div>)}
            </div> : tab === 'discover' ? <div className="pp-discover"><button onClick={() => setMomentsOpen(true)}><Icon name="moments" /><span>朋友圈</span><span>›</span></button></div> : <div className="pp-profile"><Avatar name={owner} /><h3>{owner}</h3></div>}
            {!contact && !momentsOpen && <nav className="pp-tabs">{[['chat','微信','chat'],['contacts','通讯录','contacts'],['discover','发现','compass'],['me','我','person']].map(([key,label,icon]) => <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)}><Icon name={icon} /><span>{label}</span></button>)}</nav>}
          </>}
          {app === 'news' && <div className="pp-news-scroll">{article ? <article className="pp-news-article"><h1>{article.title}</h1><time>{article.time}</time><p>{article.content}</p>{article.update && <aside><b>更新</b><p>{article.update}</p></aside>}{collectButton(article, article.content)}</article> : <><div className="pp-section-caption">已收藏</div>{newsData.map((news, i) => <article className="pp-news-row" key={i}><button onClick={() => setArticle(news)}><h3>{news.title}</h3><p>{news.content}</p><time>{news.time}</time><span>›</span></button>{collectButton(news, news.content)}</article>)}</>}</div>}
          {app === 'drive' && driveData && <div className="pp-drive-scroll"><div className="pp-map"><svg viewBox="0 0 360 290" aria-label="起终点路线示意图"><g fill="none" stroke="#fff" strokeWidth="12"><path d="M-30 210 400 55M25 -10 170 300M250 -10 90 300M-10 60 400 230" /></g><path d="M76 219 Q95 165 162 153 T280 75" fill="none" stroke="#4285f4" strokeWidth="6" strokeLinecap="round" /><circle cx="76" cy="219" r="8" fill="#20a27e" stroke="white" strokeWidth="3"/><circle cx="280" cy="75" r="8" fill="#e45b50" stroke="white" strokeWidth="3"/></svg><span>路线示意</span></div><section className="pp-drive-card"><small>行车记录</small><h3>{driveData.date}</h3><div className="pp-trip-point"><i />{driveData.route.split('→')[0]}</div><div className="pp-trip-point destination"><i />{driveData.route.split('→')[1]}</div><p>{driveData.note}</p>{collectButton(driveData, driveData.note)}</section></div>}
        </div>}
        {!isLocked && <button className="pp-home-indicator" aria-label="返回手机桌面" onClick={home}><span /></button>}
      </div>
    </section>
  </div>
  const portalRoot = typeof document !== 'undefined' ? document.getElementById('root') : null
  return portalRoot ? createPortal(overlay, portalRoot) : overlay
}

function Avatar({ name }) { return <span className="pp-avatar" title={name} aria-hidden="true"><Icon name="person" /></span> }
function Icon({ name }) {
  const paths = {
    wechat: <><path fill="currentColor" stroke="none" d="M2 3a9 7 0 0 1 16 5c-5-1-10 2-10 7l-3 2 1-4A7 7 0 0 1 2 3Z"/><path fill="currentColor" stroke="none" d="M10 12c0-7 14-7 14 0 0 3-2 5-4 5l1 3-4-2c-5 0-7-3-7-6Z"/></>,
    news: <><path d="M4 3h14v18H4zM18 8h3v13h-3M7 7h8M7 11h8M7 15h8" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" /></>,
    chat: <path d="M3 4h18v13H9l-5 4v-4H3z" />,
    contacts: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="11" cy="9" r="3"/><path d="M6 18c0-5 10-5 10 0M19 7h3M19 12h3M19 17h3"/></>,
    person: <><circle cx="12" cy="7" r="4"/><path d="M4 22v-3c0-8 16-8 16 0v3"/></>,
    compass: <><circle cx="12" cy="12" r="10"/><path d="m16 8-3 5-5 3 3-5z"/></>,
    moments: <><circle cx="12" cy="12" r="9"/><path d="m6 6 12 12M6 18 18 6M12 3v18M3 12h18"/></>,
    heart: <path d="M12 21 3 12C-3 4 8-1 12 6c4-7 15-2 9 6Z"/>,
    lock: <><rect x="5" y="10" width="14" height="12" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></>,
    signal: <path d="M4 18v2M9 14v6M14 10v10M19 5v15"/>,
    wifi: <><path d="M3 9a15 15 0 0 1 18 0M6 13a10 10 0 0 1 12 0M9 17a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".5"/></>,
    battery: <><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4M5 10h10v4H5z"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
