import assert from 'node:assert/strict'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createServer } from 'vite'

const dom = new Window({ url: 'http://localhost/' })
for (const key of ['window','document','navigator','HTMLElement','HTMLInputElement','Event','MouseEvent','PointerEvent']) Object.defineProperty(globalThis, key, { configurable:true, value:key === 'window' ? dom : dom[key] })
globalThis.IS_REACT_ACT_ENVIRONMENT = true
dom.HTMLElement.prototype.setPointerCapture = function () { this.captured = true }
dom.HTMLElement.prototype.hasPointerCapture = function () { return !!this.captured }
dom.HTMLElement.prototype.releasePointerCapture = function () { this.captured = false }
const { createRoot } = await import('react-dom/client')
const host = document.createElement('div'); document.body.append(host)
const root = createRoot(host)
const server = await createServer({ server: { middlewareMode:true, hmr:false }, optimizeDeps:{ noDiscovery:true, include:[] } })
const click = async element => { assert.ok(element, 'click target exists'); await act(async () => element.click()) }
const find = (text, selector='button') => [...host.querySelectorAll(selector)].find(el => el.textContent.trim() === text)
const mount = async (Component, props) => act(async () => root.render(React.createElement(Component, props)))
try {
  const { default: Phone } = await server.ssrLoadModule('/src/components/Phone/Phone.jsx')
  const collected = []
  const contact = { name:'老谢', messages:[{ type:'received',text:'明天这一趟我去跑。',time:'昨天 18:00' }], isCollectable:true, clueId:'20202',clueName:'202与老谢的聊天记录' }
  const news = { title:'海湾路发生一起车祸', content:'原有新闻正文', time:'一周前', isCollectable:true, clueId:'20105' }
  const props = { isOpen:true, onClose(){}, password:'r', storageKey:'testPhone', apps:['wechat','news'], chatData:{contacts:[contact],moments:[]}, newsData:[news], onCollect:clue=>collected.push(clue) }
  await mount(Phone, props)
  assert.match(host.textContent, /\d{2}:\d{2}/)
  const fill = async value => act(async () => { const input=host.querySelector('input'); Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype,'value').set.call(input,value); input.dispatchEvent(new dom.Event('input',{bubbles:true})); input.dispatchEvent(new dom.Event('change',{bubbles:true})) })
  const submit = async () => act(async () => host.querySelector('form').dispatchEvent(new dom.Event('submit',{bubbles:true,cancelable:true})))
  await fill('wrong'); await submit(); assert.match(host.textContent,/密码错误/)
  await fill('r'); await submit(); assert.ok(host.querySelector('.pp-desktop'), 'letter password unlocks')
  assert.equal(dom.localStorage.getItem('guining:v2:testPhone'), 'unlocked')
  await click(find('微信','.pp-apps button'))
  await click(find('收录线索'))
  assert.equal(collected.length,1,'list collection remains available before opening contact')
  assert.equal(collected[0].clueDesc,contact.messages[0].text)
  await click(find('已收录')); assert.equal(collected.length,1,'cannot collect twice')
  await click(host.querySelector('.pp-contact'))
  assert.equal(host.querySelector('.pp-header h2').textContent,'老谢')
  await click(host.querySelector('[aria-label="返回上一级"]'))
  assert.equal(host.querySelector('.pp-header h2').textContent,'微信')
  await click(host.querySelector('[aria-label="返回手机桌面"]'))
  await click(find('新闻','.pp-apps button'))
  await click(find('收录线索')); assert.equal(collected.at(-1).clueId,'20105')
  await click(host.querySelector('.pp-news-row > button')); assert.match(host.querySelector('.pp-news-article').textContent,/原有新闻正文/)
  await click(host.querySelector('[aria-label="返回上一级"]')); assert.ok(host.querySelector('.pp-news-row'))
  await act(async () => root.render(React.createElement(Phone, { ...props, key:'numeric', password:'19980607', storageKey:'testNumeric' })))
  await fill('19980607'); await submit(); assert.ok(host.querySelector('.pp-desktop'),'birthday password unlocks')
  let Wallet
  await act(async () => { Wallet = (await server.ssrLoadModule('/src/components/rooms/WalletInspection.jsx')).default })
  await mount(Wallet,{renderItem:i=>React.createElement('p',null,`证物${i}`)})
  assert.equal(host.querySelectorAll('.wallet-slot').length,4)
  const card=host.querySelector('.wallet-insert')
  const pointer=async(type,y)=>act(async()=>card.dispatchEvent(new dom.PointerEvent(type,{bubbles:true,button:0,pointerId:1,clientY:y})))
  await pointer('pointerdown',200); await pointer('pointermove',180); await pointer('pointerup',180)
  assert.equal(host.querySelector('.wallet-extracted'),null,'short pull returns to pocket')
  await pointer('pointerdown',200); await pointer('pointermove',70); await pointer('pointerup',70)
  assert.match(host.querySelector('.wallet-extracted').textContent,/身份证/)
  await click(find('放回夹层')); assert.equal(host.querySelector('.wallet-extracted'),null)
  await click(host.querySelector('[aria-label="向上抽出女儿照片"]'))
  assert.match(host.querySelector('.wallet-extracted').textContent,/女儿照片/)
  console.log('PASS: real-time clock, letter password, save, original collection timing, duplicate guard, phone back stack, news detail, wallet short/full pulls and keyboard extraction.')
} finally {
  await act(async()=>root.unmount())
  await server.close()
  await dom.happyDOM.close()
}
