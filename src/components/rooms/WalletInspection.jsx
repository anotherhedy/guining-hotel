import { useRef, useState } from 'react'
import walletArt from '../../assets/closeup-wallet-open.webp'
import daughter from '../../assets/closeup-daughter-school.webp'
import zou from '../../assets/closeup-portrait-zou.webp'
import './WalletInspection.css'

const items = ['身份证', '女儿照片', '父母病历', '缴费单']
export default function WalletInspection({ renderItem }) {
  const [selected, setSelected] = useState(null)
  const [pulls, setPulls] = useState([0, 0, 0, 0])
  const gesture = useRef(null)
  const putBack = () => { setPulls([0, 0, 0, 0]); setSelected(null) }
  return <div className="wallet-inspection">
    <div className="wallet-stage" aria-label="打开的钱包，四件证物分别插在夹层内">
      <img className="wallet-base" src={walletArt} alt="旧黑皮钱包的打开内衬及夹层" draggable="false" />
      {items.map((label, i) => <div key={label} className={`wallet-slot slot-${i}`}>
        <button className={`wallet-insert insert-${i}`} aria-label={`向上抽出${label}`} data-extracted={selected === i || undefined} style={{ '--pull': `${pulls[i] * -130}px` }}
          onPointerDown={event => { if (event.button !== 0 || selected !== null) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); gesture.current = { index:i, y:event.clientY, amount:pulls[i] } }}
          onPointerMove={event => { if (gesture.current?.index !== i) return; const amount = Math.max(0, Math.min(1, gesture.current.amount + (gesture.current.y - event.clientY) / 130)); setPulls(values => values.map((v, n) => n === i ? amount : v)) }}
          onPointerUp={event => { if (gesture.current?.index !== i) return; const amount = Math.max(0, Math.min(1, gesture.current.amount + (gesture.current.y - event.clientY) / 130)); gesture.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setPulls(values => values.map((v, n) => n === i ? (amount >= .45 ? 1 : 0) : v)); if (amount >= .45) setSelected(i) }}
          onPointerCancel={() => { gesture.current = null; setPulls(values => values.map((v, n) => n === i ? 0 : v)) }}
          onClick={event => { if (event.detail === 0) { setPulls(values => values.map((v,n) => n === i ? 1 : v)); setSelected(i) } }}>
          {i === 0 ? <span className="wallet-mini-id"><span>姓名 邹良生<br/>性别 男</span><img src={zou} alt="" draggable="false" /></span> : i === 1 ? <img className="wallet-mini-photo" src={daughter} alt="" draggable="false" /> : <span className="wallet-mini-paper">{label}<span>━━━━━━━━<br/>━━━━━━<br/>━━━━━━━━</span></span>}
        </button>
        <span className="wallet-pocket-lip" aria-hidden="true" />
      </div>)}
    </div>
    <p className="wallet-instruction">按住露出的物件向上拉出查看；也可用 Tab 选中后按 Enter。</p>
    {selected !== null && <section className="wallet-extracted" aria-label={`已抽出的${items[selected]}`}>
      <header><h3>{items[selected]}</h3><button onClick={putBack}>放回夹层</button></header>
      {renderItem(selected)}
    </section>}
  </div>
}
