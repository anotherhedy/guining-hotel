import { lazy, Suspense } from 'react'
import './VersionEntry.css'

const Game = lazy(() => import('./App'))

export default function VersionEntry() {
  const version = new URLSearchParams(window.location.search).get('version')
  if (version === 'new') {
    return <Suspense fallback={<p className="version-loading">正在重建旅馆…</p>}><Game /></Suspense>
  }
  if (version === 'old') {
    return (
      <div className="legacy-shell">
        <a className="version-return" href={window.location.pathname}>← 返回版本选择</a>
        <iframe title="归宁旅馆旧版" src="./legacy/index.html" />
      </div>
    )
  }
  return (
    <main className="version-entry">
      <div className="version-choice">
        <h1>归宁旅馆</h1>
        <p>选择游玩版本</p>
        <div className="version-options">
          <a href="?version=old"><strong>旧版</strong><span>原版画面与操作</span></a>
          <a href="?version=new"><strong>新版</strong><span>场景与交互优化</span></a>
        </div>
        <p className="version-save-note">两个版本分别保存进度</p>
      </div>
    </main>
  )
}
