# 交互素材与设计来源

## 2026-12-08（续）：103 松节油整图、101 枕下双日记与 202 感谢卡片近景

逐张目视核验通过并转为高质量 WebP（保留原 PNG）后接入：

| 线索/状态 | 文件 | 核验结论 |
| --- | --- | --- |
| 103 松节油解锁场景 | `src/assets/room103-turpentine.webp`（238KB） | 全房间与 `room103.webp` 像素级一致，调色盘与手机之间自然摆上同款旧玻璃松节油瓶与油彩抹布；已移除原 CSS 扁平色块图标。 |
| 101 枕下双日记 | `src/assets/interaction-pillow101-two-diaries.webp`（206KB） | 与 `interaction-pillow101-open.webp` 一致，枕头下清晰露出左右分开的两张泛黄撕边日记残片，无可读假字；双日记热区已对齐。 |
| `20201` 大额现金 | `src/assets/closeup-cash-202.webp` | 与 `closeup-thankyou-card-202.webp` 像素级一致，仅移除了感谢卡与圆珠笔，完整露出包内成捆现金。 |
| `20204` 大额现金二 / 感谢卡 | `src/assets/closeup-thankyou-card-202.webp`（235KB） | 打开的旧深棕皮手提包与 `room202.webp` 一致，包内成捆百元现金上方斜放未写完的米白感谢卡与圆珠笔，笔迹模糊无乱码。 |

## 2026-12-08：101 房间三层抽屉实物图补齐

以现有空抽屉图 `interaction-drawer-open.webp` 为参考外部生图，逐张目视核验通过并转为高质量 WebP（保留原 PNG）后接入 `Room101.jsx`，并将 `.drawer-object` 改为精准覆盖对应实物的透明悬停热区：

| 抽屉 | 文件 | 核验结论 |
| --- | --- | --- |
| 第一层（账本） | `src/assets/interaction-drawer-1-ledger.webp`（208KB） | 木抽屉、磨损漆面、黄铜弯把手与参考图高度一致；内放旧线装账本与圆珠笔，无可读假字。 |
| 第二层（诊疗单 + 户口本） | `src/assets/interaction-drawer-2-medical-hukou.webp`（196KB） | 左为折痕泛黄诊疗单（淡红十字印章，表格线模糊无字），右为暗酱红旧户口本，左右清晰分离。 |
| 第三层（住户记录） | `src/assets/interaction-drawer-3-guestbook.webp`（211KB） | 翻开的旧住户登记簿，装订线右侧可见清晰撕页残边，呼应“事发当晚记录丢失”，无可读乱码。 |

## 2026-12-05：高权重线索独立近景补齐（第一批 6 张）

用户依据原房间参考图外部生图，经逐张目视核验家具结构、材质、摆件与剧情约束（无多余可读品牌字、无血迹/烧毁/手部）后接入 `EvidenceVisual.jsx` 与 `Room203.jsx`：

| 线索 | 文件 | 对照原图 | 核验结论 |
| --- | --- | --- | --- |
| `20302` 灭火器 | `src/assets/closeup-extinguisher-203.png` | `room203-storage.webp` | 货架、绿铁箱、锈铁罐、旧红筒身与黑胶管一致；插销与铅封完好无使用痕迹。 |
| `20304` 画笔 | `src/assets/closeup-brush-203.png` | `room203-storage.webp` | 红条纹粗麻布、木板箱与后景扫把铁桶一致；沾油彩旧画刷笔身仅见单字“青”。 |
| `10302` 旅馆油画 | `src/assets/closeup-painting-103.png` | `room103.webp` | 与墙中央两层老木旅馆油画、木框及灰绿墙面高度一致；右下角克制落款“青”。 |
| `10303` 松节油 | `src/assets/closeup-turpentine-103.png` | `room103.webp` | 与青花笔筒、油彩木桌、调色盘一致；半瓶拧松瓶盖、湿痕与空白做旧标签无字。 |
| `20102` 安眠药 | `src/assets/closeup-sleeping-pills-201.png` | `room201.webp` | 与床尾木柱、棕色床毯及木地板一致；琥珀药瓶打翻、白盖在旁、余药不多、无字标签。 |
| `20203` 烟蒂与打火机 | `src/assets/closeup-cigarettes-lighter-202.png` | `room202.webp` | 与靠窗木桌、雨夜窗景、厚玻璃烟灰缸及金属翻盖打火机一致；未熄灭烟蒂微弱火星与细烟，无明火。 |

验证：`npm.cmd run build`、`node scripts/verify-interaction-render.mjs`、`node scripts/verify-prop-interactions.mjs` 及改动组件 ESLint 均通过（退出码 0）；真实浏览器视觉验收仍待完成。

## 当前轮次：真实手机与钱包交互

按用户最新指示，本轮由 Codex 设计实施，没有调用 Gemini。保留原线索数据、密码、收录时机和结局条件。手机时钟已恢复玩家当前本地时间。

- 手机：使用独立 `PhoneReal.css`，取代旧 Phone.css 的组件结构。微信四项导航、现有联系人与朋友圈、聊天时间分组、新闻收藏列表/正文、行程示意卡。应用仍只读取各房间原数据；列表收录入口保留，不能因新增详情层级而改变收录门槛。
- 钱包：`WalletInspection` 以皮夹内衬为底，身份证、照片、病历和缴费单位于夹层，Pointer Events 限定向上抽取。短拉回落、拉足展开、放回原位，支持键盘抽取。内部物件不创建新线索。
- 女儿照：明确初高中阶段女孩，眼部部分反光遮挡，不再裁掉整个头部。
- 文书：身份证整卡、申请表、病历/缴费单、户口登记表、账本与运单分化，不补造缺失字段。
- 监控使用可辨人形v2，102床铺使用匹配原房间v2，镜子血字始终位于灰尘下方；前轮修正继续保留。

新增图使用内置 image_gen，项目内保存：

1. `src/assets/closeup-wallet-open.png`：参考原枕下黑皮夹，生成同一旧皮夹的打开内衬，俯视3:2，空卡槽与深纸夹层、裂纹缝线、暗暖灯光，无证物文字/手/新增物件；证物由程序分层放入。
2. `src/assets/closeup-daughter-school.png`：初高中阶段东亚女孩日常生活照片，肩部以上构图、自然普通服装、眼部被照片反光与划痕部分遮挡，脸型、鼻口及女孩形象可辨；无校徽、校名、日期及其他人物。

验证：`node scripts/verify-interaction-render.mjs`；`node scripts/verify-prop-interactions.mjs`（DOM测试依赖可用 `npm install --no-save --package-lock=false happy-dom` 临时安装）。测试包含时钟、两种密码、存档、列表原时机收录、重复保护、返回层级、新闻详情、钱包短拉回落/完整抽取/放回/键盘操作。构建及改动组件ESLint另行执行。电脑控制服务仍超时，DOM测试不等同于真实浏览器视觉验收。

## 证件、死神及手机首批界面

设计来源：Gemini 会话 `1116cf49-8fba-4316-8181-586305e75e7d`，样式保存于 `src/FirstBatchGemini.css`。Codex 仅增加布局隔离与功能接入约束。没有新增生图。

- 身份证：左字段、右侧复用头像、底部号码区；未知字段使用不含假数据的磨损/反光层。
- 晋升表：表格、审批区域与原文“已批准”印章；不补造部门、公司或日期。
- 死神：分区阅读，回看时停止跟随新消息、提供新消息入口；保留输入计数、原回复、所有选项及收录入口。标题拖动和位置边界约束。
- 手机：SVG图标、正常软件内配色、仿微信列表及气泡、逐级返回、屏内密码错误反馈，保留数字及字母密码。未确定时刻用屏幕反光遮挡，不再显示现实日期时间。
- 最终抉择：保留原代码和原有紧迫感，新增样式不得命中最终抉择选择器；渲染检查包含此约束。

此批不宣称新闻/轨迹及所有文书均已完成后续细化。构建和扩充的组件渲染检查通过；App/Phone仍有既有lint问题。浏览器连接超时，实机验收未完成。

## 本轮近景一致性核验与修正

Gemini 修正方向会话：`800b81e7-7c2a-4cb8-aca5-4acd970c1a79`。仅修正两张不合格图，其余复用。

| 近景 | 对照依据 | 核验结果 |
| --- | --- | --- |
| 102床铺 | room102.webp 左侧窄木床、灰白枕、红蓝米棕拼布被及磨损流苏、米色垂耳兔红颈结 | 原近景误成棕色大床，已换成以原图编辑的 v2，并目视核验以上特征。原房间背景不动。 |
| 101监控 | 单静帧、低清走廊、可辨人形、不透露年龄身份 | 原图只有光团，v2明确头、躯干、双臂双腿，保留原走廊。电脑屏幕和详情必须同步引用 v2。 |
| 101抽屉 | room101.webp 深色旧木桌、黄铜弯把手 | 材质及把手类型相符，继续复用。 |
| 101枕下日记 | room101.webp 粗棕枕和棕床单 | 布料与色系相符，纸张只是发现状态；文字继续按原线索展示。 |
| 202枕下钱包 | room202.webp 浅条纹枕和褪色棕橄榄被 | 布料相符，闭合钱包不提前露出内部。 |
| 许鹤证件与合照 | 同一人物轮廓、毕业服、原生日与赠言 | 面部由照片反光遮挡，不新增校徽和身份细节。继续复用。 |
| 邹良生证件与女儿照 | 原姓名生日、脸部留白、女儿年龄未定 | 磨损反光遮脸，生活照面部裁出，继续复用。 |
| 窗门 | room103.webp 本身 | 直接裁切原房间，不存在另造家具的问题。 |
| 203报纸、灭火器、画笔、记录碎片 | room203-storage.webp 本身 | 发现视图与裁切视图来自同一张图；这些物件并非都已完成独立生图近景。 |
| 203房梁 | room203-beam.webp | 场景和查验共用同一透明物件图。 |
| 文书 | 原clues.json的关键内容 | 日期、姓名、赠言、金额无额外补造。文书是阅读展开状态，未声称像素级复刻场景内封皮。 |

修正生图提示词：

- **床铺 v2**：以 room102.webp 为编辑参照，仅靠近原图左侧床。保留原床结构、拼布花纹配色、磨损流苏、灰白枕、垂耳兔和灯光，只稍弄乱原被子；禁止大床、雕花床头、花纹锦被、新玩偶、人体、毛发或指纹。
- **监控 v2**：以原监控静帧为编辑参照，走廊及机位保持一致。仅将光团改为自然暗影中的普通人形，清楚头躯干及四肢，中性站姿，面部、年龄、衣着细节不可辨认；禁止鬼影烟雾、光晕、门号及时间戳。

素材使用内置 image_gen，保存为 `src/assets/closeup-bed-disheveled-v2.png` 和 `src/assets/closeup-surveillance-still-v2.png`。旧图保留但不再引用。

验证：原图与生成图逐项目视对照，Vite 构建、14项渲染检查、改动组件 ESLint 通过。电脑屏幕图片新增明确宽高约束；屏幕与详情同源。此轮未完成浏览器实机验收。

## 第二批近景（用户补充限制后）

Gemini 设计会话：`94127854-4be4-4ca4-bc2e-7af6549bbc8f`。内置 image_gen 生成，文件均保存于 `src/assets/closeup-*.png`。提示词按 Gemini 的下列方向执行，并加上相应画幅、无可读文字和虚构游戏素材约束。

| 文件 | 生图提示词方向 |
| --- | --- |
| closeup-portrait-xuhe.png | Realistic Chinese ID card portrait photo, young adult East Asian male, neutral background, flash reflection heavily obscuring facial features, no text, photographic paper texture. |
| closeup-graduation-friends.png | Two East Asian men in plain black bachelor gowns, flash glare obscuring both faces, no school badges, emblems or text, vintage print texture. |
| closeup-portrait-zou.png | Adult East Asian male driver document headshot, scratches and laminated plastic glare covering facial features, no text, analog realism. |
| closeup-daughter-photo.png | Lifestyle snapshot with head cropped out, neutral clothing without distinct age stereotyping, domestic environment, no text or other people. |
| closeup-surveillance-still.png | Single low resolution grayscale hotel corridor surveillance still, pixel noise, indistinct silhouette without identifiable age, gender, height, body shape, clothing or identity; no room numbers or timestamp. |
| closeup-bed-disheveled.png | Disheveled empty hotel bed, rumpled brown sheets and tan duvet, dim lighting; no people, hair, fingerprint effects or text. |
| closeup-mirror-blood.png | Transparent background, exactly 对不起, hand-smeared glossy dark red blood strokes with short downward trails, no additional text or background. |

接入范围：人物证物、毕业合照翻面、钱包分项查看、监控静帧、床铺、原图窗门裁切，以及一批纸质线索的程序排版近景。未宣称其余所有物件均已有独立生图近景。

镜子：从第一笔开始揭露底下的血字；60%仅开放收录，不隐藏或清除剩余灰尘；仍可继续擦。流痕位于同一灰尘层下方。存档中的已完成状态回看保留原行为。

本批构建、组件检查、14项渲染断言通过。浏览器控制连接仍超时，新增交互实机验收待完成。

设计：Gemini / Antigravity CLI，会话 `3fac829b-8ffa-41a9-ae3d-4a37e22d8bb1`、`9b607004-bbbd-4e76-b020-faac3c394877`。实现保留原剧情与条件。Gemini 候选文案中“怨毒绝笔”会把血字定性，因此未使用；完成提示复用原线索事实。

生成方式：内置 image_gen，基于原房间图片作为风格与材质参考，生成交互特写，不替换原背景。以下是实际提示词；图片在 `src/assets/`。

## interaction-drawer-open.png

Create one landscape 3:2 game interaction close-up asset. Use reference only to match the actual dark scratched wooden desk, brass curved handle and oppressive old Chinese inn materials. Gemini art direction: A cinematic close-up photograph looking down into an open wooden desk drawer, pulled out naturally, dark aged wood with worn varnish, scratched interior. Empty drawer interior, no objects or paper (game will add each drawer's objects separately to preserve puzzle logic). Muted dark crimson and amber shadows, realistic textures, 35mm film grain. Drawer interior clearly visible and centered filling frame. No text, no UI, no hands, no fire or burn damage, no blood. Preserve reference wood and handle design. This is an OPEN drawer state, not the original closed furniture.

## interaction-pillow101-open.png

One landscape 3:2 cinematic game interaction closeup, NOT a full room. Match reference room101 bed dark wood and coarse brown pillow and brown blanket exactly, not white pillow. Gemini art direction: A detailed cinematic close-up of a cheap worn hotel pillow partially lifted and folded back on a dimly lit wooden bed in an old Chinese motel. Directly underneath where pillow rested a single loose torn fragment of aged yellowed diary paper with ragged ripped edges, faint aged ink blurs, strictly NO legible writing or discernible characters. Oppressive muted dark crimson and amber shadow palette, realistic fabric weave, claustrophobic atmosphere, shallow depth of field, film still. Lifted pillow occupies upper half, revealed diary fragment in center lower third for clickable game hotspot. No hands, no blood, no fire, no additional objects or UI. Preserve the brown bedding from reference.

## interaction-pillow202-open.png

One landscape 3:2 realistic cinematic game interaction closeup, NOT full room. Match reference room202 left bed, beige striped pillow and faded tan olive quilt. Gemini art direction: A realistic close-up of a dingy motel pillow lifted up to reveal an old creased black faux-leather bi-fold wallet resting beneath it. Rumpled slightly yellowed bed linen, wallet CLOSED with cracked edges faded texture of working-class truck driver's everyday item. Oppressive dark red and dull amber ambient lighting, atmospheric shadows, 35mm film texture, high fidelity grounded everyday mystery. Lifted pillow in upper half; closed wallet centered lower third for game clicking. No hands, blood, ghosts, body, fire, readable text, cards, cash, documents or UI. Do not reveal wallet contents or change the reference room bedding style.

验证：`node scripts/verify-interaction-render.mjs` 验证隐藏条件与镜子收录门槛；构建及改动组件 ESLint 另行运行。浏览器连接超时，本轮新增动效与物件点击尚未实机验证。
