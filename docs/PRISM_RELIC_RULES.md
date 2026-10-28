# 肝武副属性规则研究与实现

日期：2026-10-28。仅研究目录与独立模块，不改主工作台。国服源固定在 fae-industries/xiv-data `76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2`，复用本机Prism 0.6目录中的装备ID与整数属性上限。

## 文件与接口

- `relic-rules.js`：独立浏览器ESM，无第三方运行依赖。`ruleFor(c,g,job)`接收网页Catalog实例/原始目录和装备；`validateAllocation(rule,customStats)`返回`{valid,errors,complete,stats}`；`allocationsFor(rule)`返回合法有限搜索种子；`inferRolls(rule,stats)`重建优雷卡随机词条，无法重建则返回null。
- `relic-items.json`：全部294件具体ID规则/元数据。205件可严格处理，89件旧代继承阶段为manualOnly。生成器读取原始CSV，不按职业猜义军属性。
- `relic-rules.test.mjs`：9项测试全部通过。覆盖职业限制、合法离散分配、骑士剑盾非对称数值、义军预算、随机词条DP、古武治疗职业漏标、旧代自动搜索关闭。
- `item-stage-ids.json`：按装等列出的全部294件ID。

## 阶段类型

| 系列与阶段 | 操作模型 | 双手武器规则 |
| --- | --- | --- |
| 幻境秘影i795 | 三项离散选择 | 两条447、一条108 |
| 曼德维尔威严i645 | 三项离散选择 | 两条293、一条72 |
| 曼德维尔盈满i665 | 三项离散选择 | 两条306、一条72 |
| 义军裁决+1 i515 | 自由整数预算 | 总462，单项202 |
| 义军女王i535 | 自由整数预算 | 总468，单项210 |
| 上古新星i110 | 天球书卷分配 | 额外75点，最多5种属性；治疗武器固定直击另保留 |
| 百炼成钢元灵i240 | 录入成品现有数值 | 成长预算180/剑128/盾52仅作资料；不能未经验证当作显示属性总预算 |
| 优雷卡i385/390/395/400/405 | 录入实际随机词条 | 最多5条，每条30/36/42/48/54/60/66/72/78/84，同类相加 |
| 黄道i115/125/135、元灵i240/260/270/275 | 录入成品现有数值 | 成长点向升级后显示数值的映射尚未安装；不生成自动搜索候选 |

固定属性的早期肝武、幻化复制品不会因为紫色品质而开启编辑。幻境i790以及曼德维尔早期阶段均不在可调列表。

## 重要实现细节

1. 骑士幻境i795：剑的大属性319、小属性76；盾128/32。现代曼德维尔小属性剑51、盾21；大属性i645剑209/盾84，i665剑219/盾87。相同一组剑盾应使用相同的属性选择，编辑器可联动两件。
2. **原始游戏CSV覆盖泛用取整**：i515骑士剑32669预算331、盾32686预算131，单项144/58。不能用`round(462×5/7)`，它会得到错误330/132。i535剑33462预算334、盾33479预算134，单项150/60。
3. 现代四选三、义军和优雷卡：坦克CRT/DET/SKS/TEN；治疗CRT/DET/SPS/PIE；物理DPS CRT/DET/DHT/SKS；法系DPS CRT/DET/DHT/SPS。现代坦克与治疗不允许把自定义副属性分给DHT；普通魔晶石镶嵌规则另算。
4. 元灵i240原始表允许五种属性，旧代不能沿用现代四选三排除：物理CRT/DET/DHT/SKS/TEN；魔法CRT/DET/DHT/SPS/PIE。总成长剑128、盾52、双手180。
5. 优雷卡原始随机属性可超过普通装备上限，例如五条暴击84累加420。仅在实际同步后应用同步上限。骑士每条可选剑24/28/.../60、盾6/8/.../24。i390/395/400继承已有词条，不能在该阶段直接重洗；i385和i405可重洗。界面称“录入已有随机词条”，自动种子称理论随机分配，不称可随意指定掉落。
6. `inferRolls`对各属性做有限硬币DP，累加所需最少词条；总数须≤5。这样项目仍只保存汇总customStats，避免另造不兼容字段。
7. 上古治疗漏标8件：7868/7871、8654/8657、9496/9499、10059/10062。原始固定DHT分别9/9/10/11须保留。i110分配是额外点数，DHT最多额外35，PIE上限44；其它职业PIE31，其它副属性44；剑单项31/PIE22，盾13/PIE9。后续升级显示数值映射还需补齐。
8. 已有目录的customizable来自Asvel“紫装且仅有主属性和耐力”的启发式，因此会漏掉有固定直击的治疗古武。用具体ID匹配修正，不扩展成所有紫色装备都可调。

## 原始数据与证据

以下CSV已下载到此目录；均来自同一个固定国服游戏数据提交。

- [ResistanceWeaponAdjust.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/ResistanceWeaponAdjust.csv)：逐item的MaxTotalStats、MaxEachStat、BaseParam四属性，是义军严格规则的直接来源。
- [AnimaWeapon5.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/AnimaWeapon5.csv)、[AnimaWeapon5Param.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/AnimaWeapon5Param.csv)、[AnimaWeaponItem.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/AnimaWeaponItem.csv)：成长总量、允许参数和各阶段item映射。
- [Relic3.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/Relic3.csv)、[RelicItem.csv](https://github.com/fae-industries/xiv-data/blob/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/RelicItem.csv)：新星点数和各阶段item映射。
- [国服义军武器](https://ff14.huijiwiki.com/wiki/义军武器)：裁决+1、女王阶段，重新分配NPC“追忆系统”和记忆保护剂。
- [国服幻境咒杖·秘影](https://ff14.huijiwiki.com/wiki/物品:幻境咒杖·秘影)、[原始物品数据51006](https://ff14.huijiwiki.com/wiki/Data:Item/51006.json)：国服全名、i795、任务“幻境武器的最终形态”、主属性和上限。
- [国服曼德维尔威严武士刀39933](https://ff14.huijiwiki.com/wiki/Data:Item/39933.json)、[盈满牧杖40940](https://ff14.huijiwiki.com/wiki/Data:Item/40940.json)：国服威严/盈满术语及293/306上限。
- [Phantom Weapons Occultum/Quest](https://ffxiv.consolegameswiki.com/wiki/Phantom_Weapons_Occultum/Quest)：两主一副及骑士剑盾具体数值。
- [Manderville Weapons](https://ffxiv.consolegameswiki.com/wiki/Manderville_Weapons)：离散分配模型。
- [Eurekan Weapons](https://ffxiv.consolegameswiki.com/wiki/Eurekan_Weapons)：6.0压缩后的随机词条值、五条限制、阶段可重洗性。
- [Novus Zodiac Weapons/Quest](https://ffxiv.consolegameswiki.com/wiki/Novus_Zodiac_Weapons/Quest)：书卷75/53/22、最多五种属性、白魔学者固定直击、属性独立上限。
- Xivgear开发者源码`packages/core/src/relicstats/relicstats.ts`及`packages/xivmath/src/xivconstants.ts`用作交叉核对；本模块为独立实现，未复制其源码。尤其不能照搬其i515骑士预算泛用取整。

灰机Wiki直接网页读取在研究环境返回403，搜索索引仍能核对条目与原始Data页面；实际数值优先采用固定原始CSV。元灵旧文章中240点/120点等为压缩前数据，不直接用于现行国服。

## i240成长点复核修正

原表SecondaryStatTotal明确成长总量180/128/52，但尚未取得现行成品显示数值与成长点一一对应的直接证据。120/120属于压缩前历史资料，第一手2022玩家反馈提及90/90，不能据此给所有属性和部位强行装上显示数值总预算。版本3将i240同样设为manualOnly；growthTotal只是资料字段，total字段不存在。新星不同，任务说明明确每成功一颗魔晶石增加对应属性1点，且50级不受6.0属性压缩，75点显示增量保留。

