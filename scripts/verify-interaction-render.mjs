import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import postcss from 'postcss'

// No browser or persistent save mutations: verify conditional clue rendering.
globalThis.window = { localStorage: { getItem: () => null } }
const server = await createServer({ server: { middlewareMode: true, hmr: false }, optimizeDeps:{ noDiscovery:true, include:[] } })
try {
  const { default: Room203 } = await server.ssrLoadModule('/src/components/rooms/Room203.jsx')
  const props = { inventory: [], unlockedHiddenIds: [], isTruth1Unlocked: false, onCollect() {} }
  const render = (Component, values) => renderToStaticMarkup(React.createElement(Component, values))
  assert.doesNotMatch(render(Room203, props), /查验房梁碎片/)
  assert.match(render(Room203, { ...props, unlockedHiddenIds: ['20303'] }), /查验房梁碎片/)
  const { default: Room103 } = await server.ssrLoadModule('/src/components/rooms/Room103.jsx')
  assert.doesNotMatch(render(Room103, props), /aria-label="松节油"/)
  assert.match(render(Room103, { ...props, unlockedHiddenIds: ['10303'] }), /aria-label="松节油"/)
  const { default: Mirror } = await server.ssrLoadModule('/src/components/rooms/Mirror.jsx')
  const mirrorProps = { revealed: false, collected: false, onReveal() {}, onCollect() {} }
  assert.doesNotMatch(render(Mirror, mirrorProps), />收录线索</)
  assert.match(render(Mirror, { ...mirrorProps, revealed: true }), />收录线索</)
  assert.doesNotMatch(render(Mirror, { ...mirrorProps, revealed: true, collected: true }), />收录线索</)
  assert.match(render(Mirror, mirrorProps), /alt="对不起"/)
  assert.doesNotMatch(render(Mirror, { ...mirrorProps, revealed: true }), /is-revealed/)
  const { default: EvidenceVisual, Identity } = await server.ssrLoadModule('/src/components/rooms/EvidenceVisual.jsx')
  assert.match(render(EvidenceVisual, { id: '20108' }), /1998年6月7日/)
  assert.match(render(Identity, { name: '邹良生', birthday: '1979年10月8日', image: '/portrait.png' }), /1979年10月8日/)
  assert.match(render(EvidenceVisual, { id: '20205' }), /向上抽出女儿照片/)
  assert.equal((render(EvidenceVisual, { id: '20205' }).match(/class="wallet-slot /g) || []).length, 4)
  assert.doesNotMatch(render(EvidenceVisual, { id: '20108' }), /20108/)
  const card = render(EvidenceVisual, { id: '20108' })
  assert.match(card, /公民身份号码/)
  assert.ok(card.indexOf('identity-fields') < card.indexOf('identity-portrait'))
  assert.match(render(EvidenceVisual, { id: '20109' }), /<table>/)
  const { default: Phone } = await server.ssrLoadModule('/src/components/Phone/Phone.jsx')
  const phoneProps = { isOpen: true, onClose() {}, password: 'r', apps: ['wechat'] }
  assert.match(render(Phone, phoneProps), /inputMode="text"/)
  assert.match(render(Phone, { ...phoneProps, password: '19980607' }), /inputMode="numeric"/)
  assert.match(render(Phone, { ...phoneProps, isLocked: false }), /<svg/)
  assert.doesNotMatch(render(Phone, { ...phoneProps, isLocked: false }), /💬|📶|🔋/)
  assert.match(render(Phone, phoneProps), /<time>\d{2}:\d{2}<\/time>/)
  assert.doesNotMatch(render(Phone, phoneProps), /时钟区域无法辨认|phone-clock-obscured/)
  const styles = postcss.parse(await readFile('src/FirstBatchGemini.css', 'utf8'))
  styles.walkRules(rule => assert.doesNotMatch(rule.selector, /final-choice|final-btn/))
  const { SceneInspection } = await server.ssrLoadModule('/src/components/rooms/RoomHotspot.jsx')
  const scene = render(SceneInspection, { title: '枕头下', scene: { detailSrc: '/test.png', kind: 'pillow-inspection' }, children: '物件' })
  assert.match(scene, /inspection-state-image/)
  assert.match(scene, /src="\/test.png"/)
  console.log('PASS: hidden gates, mirror, identity layout, phone password modes/icons, final-choice CSS isolation, state images.')
} finally {
  await server.close()
  delete globalThis.window
}
