import { useState } from 'react'
import xuhe from '../../assets/closeup-portrait-xuhe.webp'
import zou from '../../assets/closeup-portrait-zou.webp'
import friends from '../../assets/closeup-graduation-friends.webp'
import daughter from '../../assets/closeup-daughter-school.webp'
import WalletInspection from './WalletInspection'
import monitor from '../../assets/closeup-surveillance-still-v2.webp'
import bed from '../../assets/closeup-bed-disheveled-v2.webp'
import painting103 from '../../assets/closeup-painting-103.webp'
import turpentine103 from '../../assets/closeup-turpentine-103.webp'
import sleepingPills201 from '../../assets/closeup-sleeping-pills-201.webp'
import cigarettesLighter202 from '../../assets/closeup-cigarettes-lighter-202.webp'
import cash202 from '../../assets/closeup-cash-202.webp'
import thankyouCard202 from '../../assets/closeup-thankyou-card-202.webp'
import extinguisher203 from '../../assets/closeup-extinguisher-203.webp'
import brush203 from '../../assets/closeup-brush-203.webp'
import drawing10203 from '../../assets/drawing-10203.webp'
import drawing10206 from '../../assets/drawing-10206.webp'
import mirrorBlood from '../../assets/closeup-mirror-blood.webp'
import beam203 from '../../assets/room203-beam.webp'
import room102 from '../../assets/room102.webp'
import room103 from '../../assets/room103.webp'

const documents = {
  '10102': ['账本', '邹司机　10万'],
  '10103': ['日记残页', '他又来了，一年前……（字迹不清）杂物间或许还有遗留的旧物。'],
  '10106': ['诊疗单', '患者：蒋一一\n心智停留在8岁，容易被他人误导和欺骗，害怕强光和巨响，建议不要去人员过多的地方。'],
  '10108': ['日记残片', '今天打雷，一一躲在房间里说什么都不肯出来，后来听医生说，一一听到巨响会习惯性得躲起来。是我的错……我当时那么大声地敲门肯定更加吓到他了……'],
  '10109': ['户口本', '蒋晓丽　女　39岁\n蒋一一　男　18岁\n关系：母子'],
  '10110': ['营业执照', '旅馆钥匙保管处'],
  '10111': ['住户记录', '一年前的记录：邹司机\n事发当晚的记录丢失。'],
  '20109': ['晋升申请表', '申请人：许鹤\n已批准'],
  '20206': ['货物运输单', '目的地：深山附近\n蒋晓丽　归宁旅馆'],
  '20301': ['旧报纸', '一年前“归宁”旅馆发生死亡案件，旅馆老板蒋女士的前夫李某意外身亡。据传李某生前沉迷赌博，此次来到旅馆是为了要钱。真相究竟是意外还是人为，警方还在调查当中。\n蒋女士声称此房间后续将改为杂物间，不对旅客开放。'],
  '20305': ['住户记录碎片', '2月22日\n103　赵青'],
}

export default function EvidenceVisual({ id }) {
  const [back, setBack] = useState(false)
  if (id === '20108') return <Identity name="许鹤" birthday="1998年6月7日" image={xuhe} />
  if (id === '20109') return <section className="promotion-form"><h3>晋升申请表</h3><table><tbody>
    <tr><th>申请人</th><td>许鹤</td><th>部门</th><td><Obscured /></td></tr>
    <tr><th>申请事项</th><td colSpan={3}>晋升申请</td></tr>
    <tr><th>申请说明</th><td colSpan={3}><Obscured /><Obscured /></td></tr>
    <tr><th>审批意见</th><td colSpan={3}><span className="promotion-stamp">已批准</span></td></tr>
    <tr><th>公司盖章</th><td><Obscured /></td><th>日期</th><td><Obscured /></td></tr>
  </tbody></table></section>
  if (id === '20104') return <div className="evidence-gallery">
    {back ? <Document title="照片背面" text="要做一辈子的好朋友" /> : <Photo src={friends} alt="两名穿学士服的男性，面容被照片反光遮挡" />}
    <button className="evidence-gallery-flip-btn" onClick={() => setBack(!back)}>{back ? '查看正面' : '翻看背面'}</button>
  </div>
  if (id === '20205') return <WalletInspection renderItem={page => page === 0 ? <Identity name="邹良生" birthday="1979年10月8日" image={zou} /> : page === 1 ? <Photo src={daughter} alt="初高中阶段女孩的生活照，部分五官被反光遮挡" /> : <Document title={page === 2 ? '父母病历' : '医院缴费单'} text={page === 2 ? '钱包内保存着父母的病历。' : '一张皱巴巴的医院缴费单，金额不小。'} />} />
  if (id === '10107') return <Photo src={monitor} alt="低清监控静帧，可见完整人形轮廓，无法辨认年龄和身份" />
  if (id === '10201') return <RoomCrop src={room102} x={11.4} y={63.4} zoom={3.2} label="102房间床头柜上的钥匙串局部近景" />
  if (id === '10202') return <Photo src={bed} alt="原房间窄木床的凌乱特写，保留拼布被、灰白枕和垂耳兔" />
  if (id === '10203') return <Photo src={drawing10203} alt="102房间桌上拼合后的奇怪蜡笔画" />
  if (id === '10204') return <RoomCrop src={room102} x={51.5} y={81} zoom={2.3} label="102房间地毯上的彩色积木局部近景" />
  if (id === '10205') return <RoomCrop src={room102} x={94.5} y={53.3} zoom={3.2} label="102房间书桌角落的糖果局部近景" />
  if (id === '10206') return <Photo src={drawing10206} alt="102房间墙上拼合后的可爱蜡笔画" />
  if (id === '10301') return <div className="evidence-room-crops"><div style={{ backgroundImage: `url(${room103})` }} aria-label="原房间窗户与房门局部" /></div>
  if (id === '10302') return <Photo src={painting103} alt="103房间墙上的归宁旅馆油画近景，右下角可见落款“青”" />
  if (id === '10303') return <Photo src={turpentine103} alt="103书桌颜料区的松节油玻璃瓶与残留痕迹" />
  if (id === '20101') return <figure className="evidence-photo evidence-photo-mirror"><img src={mirrorBlood} alt="201房间镜面上暗红色的血字“对不起”" draggable="false" /></figure>
  if (id === '20102') return <Photo src={sleepingPills201} alt="201床尾木地板上打翻的琥珀色安眠药瓶与散落药片" />
  if (id === '20201') return <Photo src={cash202} alt="202旧皮手提包内整整齐齐放着的成捆大额现金" />
  if (id === '20204') return <Photo src={thankyouCard202} alt="202旧皮手提包内成捆大额现金与上方未写完的感谢卡片" />
  if (id === '20203') return <Photo src={cigarettesLighter202} alt="202靠窗书桌烟灰缸内未熄灭的烟蒂与旧金属打火机" />
  if (id === '20302') return <Photo src={extinguisher203} alt="203货架上插销完好、无使用痕迹的旧红色灭火器" />
  if (id === '20303') return <figure className="evidence-photo evidence-photo-object"><img src={beam203} alt="203杂物间发现的沾有油漆的断裂房梁碎片" draggable="false" /></figure>
  if (id === '20304') return <Photo src={brush203} alt="203麻布木箱上沾着颜料、笔身写着“青”的旧画笔" />
  const paper = documents[id]
  return paper ? <Document title={paper[0]} text={paper[1]} /> : null
}
function Photo({ src, alt }) { return <figure className="evidence-photo"><img src={src} alt={alt} draggable="false" /></figure> }
function RoomCrop({ src, x, y, zoom = 2.6, label }) {
  return <figure className="evidence-photo evidence-crop-frame" aria-label={label}>
    <img src={src} alt={label} draggable="false" style={{ width: `${zoom * 100}%`, left: `calc(50% - ${x * zoom}%)`, top: `calc(50% - ${y * zoom}%)` }} />
  </figure>
}
function Document({ title, text }) {
  if (title === '账本') return <section className="evidence-document paper-ledger"><h3>账本</h3><table><thead><tr><th>日期</th><th>摘要</th><th>金额</th></tr></thead><tbody><tr><td>一年前</td><td>邹司机</td><td>10万</td></tr><tr><td colSpan={3}><Obscured /></td></tr></tbody></table></section>
  if (title === '户口本') return <section className="evidence-document paper-register"><h3>户口本</h3><table><thead><tr><th>姓名</th><th>性别</th><th>年龄</th></tr></thead><tbody><tr><td>蒋晓丽</td><td>女</td><td>39岁</td></tr><tr><td>蒋一一</td><td>男</td><td>18岁</td></tr><tr><th>关系</th><td colSpan={2}>母子</td></tr><tr><th>户籍地址</th><td colSpan={2}><Obscured /></td></tr></tbody></table></section>
  if (title === '诊疗单' || title === '父母病历' || title === '医院缴费单') return <section className="evidence-document paper-medical"><div className="paper-institution"><Obscured /></div><h3>{title}</h3><table><tbody><tr><th>姓名</th><td>{title === '诊疗单' ? '蒋一一' : <Obscured />}</td><th>日期</th><td><Obscured /></td></tr><tr><th>{title === '医院缴费单' ? '金额' : '记录'}</th><td colSpan={3}>{title === '诊疗单' ? text.split('\n').slice(1).join('\n') : <Obscured />}</td></tr><tr><th>{title === '医院缴费单' ? '经办' : '医师'}</th><td><Obscured /></td><th>编号</th><td><Obscured /></td></tr></tbody></table>{title !== '诊疗单' && <p className="paper-footnote">{text}</p>}</section>
  if (title === '货物运输单') return <section className="evidence-document paper-waybill"><h3>{title}</h3><table><tbody><tr><th>目的地</th><td>深山附近</td></tr><tr><th>姓名</th><td>蒋晓丽</td></tr><tr><th>地址</th><td>归宁旅馆</td></tr><tr><th>货物明细</th><td><Obscured /></td></tr><tr><th>单号</th><td><Obscured /></td></tr></tbody></table></section>
  if (title === '营业执照') return <section className="evidence-document paper-license"><h3>{title}</h3><dl><dt>名称</dt><dd>归宁旅馆</dd><dt>登记信息</dt><dd><Obscured /></dd><dt>经营范围</dt><dd><Obscured /></dd></dl><p className="paper-footnote">执照旁写着“旅馆钥匙保管处”。</p></section>
  return <section className={`evidence-document ${title.includes('日记') ? 'paper-diary' : title === '旧报纸' ? 'paper-newspaper' : ''}`}><h3>{title}</h3><p>{text}</p></section>
}
function Obscured() { return <span className="identity-obscured" aria-label="此处因反光或磨损无法辨认" /> }
export function Identity({ name, birthday, image }) { return <section className="evidence-id" aria-label={`${name}的身份证`}>
  <div className="identity-fields">
    <div className="identity-row"><span className="field-label">姓名</span><strong className="field-value">{name}</strong></div>
    <div className="identity-row"><span className="field-label">性别</span><b>男</b><span className="field-label">民族</span><Obscured /></div>
    <div className="identity-row"><span className="field-label">出生</span><b className="field-value">{birthday}</b></div>
    <div className="identity-row"><span className="field-label">住址</span><Obscured /></div>
  </div>
  <img className="identity-portrait" src={image} alt="证件头像，五官被覆膜反光和磨损遮挡" draggable="false" />
  <div className="identity-number"><span className="field-label">公民身份号码</span><Obscured /></div>
</section> }
