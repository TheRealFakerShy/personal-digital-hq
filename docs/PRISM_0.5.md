# PRISM 网页版 0.5

本轮把食品移到计算前，把手动搭配来源与求解器锁定状态拆开，并补充速度目标、技能参考、获取链和双语体验。沿用国服 7.57 装备快照及 `stats-preview-0.4.0` 项目格式，旧方案可继续打开。

## 新功能

- 食品在生成按钮上方选择。可以不吃，也可以先指定 HQ／NQ 再计算；手选食品会关闭自动食品推荐。按实际属性分为战斗、能工巧匠、大地使者、日常及其他，默认适合当前职业。已有方案显示实际增加点数，切换语言仍保留。
- 每个部位都有锁定／解锁按钮。解锁保留当前装备，下一次计算可替换；顶部提供清空当前方案和全部解锁。手选装备、品质、镶嵌和肝武分配仍会自动锁定。新 `prism.pinnedPositions` 与 `manualPositions` 独立保存；旧方案默认迁移手选部位为锁定部位。
- 速度目标可选常驻加速 GCD、基础 GCD 或面板速度总值，只填写一种。输入即时换算合法整数档位，依据同步等级及对应职业加速计算。武士 100 级常驻 2.14 秒对应技速 677–783；420 技速对应基础 2.50 秒、风花后 2.17 秒。
- 技能目录按职业与同步等级筛选，保留原始中英说明，含基础形态。明确配置的直接伤害技能支持必需倍率和必暴击：冰晶保留 1300 威力，在伤害阶段另乘生杀予夺 1.30；纷乱／天道雪月花计算必暴击和风月；炽炎区分基础法系特性、天语及星极火。未核验的技能提供说明，不生成专属伤害数字。
- 武器选择器可按 2.x–7.x 肝武系列筛选，也可仅显示可分配副属性的阶段。先选定并调整武器，再锁定其余部位参与计算。
- 补充装备→命名装备箱→具体副本的关联，显示副本类型、完整名称和链接。覆盖当前三个阿卡狄亚零式阶段的部位箱；相同副本去重。制作来源增加材料、数量及追溯入口，材料默认折叠。
- 六套材质风格：折光、夜曲、青瓷、极光、终端、画室。各自支持明暗、字号和对比度设置；风格卡片提供直接预览。

## 内容与本地化

中文采用核对后的国服术语，例如风月、风花、猛袭、疾速、生杀予夺。英文补齐来源、NPC、地点、技能、肝武编辑、校验反馈、种族选项及无障碍标签。中文物品链接继续使用灰机；英文使用官方英文名指向 FFXIV Online Wiki，物品 ID 后备链接使用 Garland Tools。自定义方案名称及笔记保留用户原文。

来源摘要只表达来源类别；具体材料在对应物品的获取记录中展示，避免把同系列其他部位的兑换成本带入摘要。英文来源与获取链按装备族加载；双语及获取补充数据使用静态 gzip 分片，兼容 CDN 原样传输和解压传输。

例如，原先选定武器后没有取消固定入口，现在点击“已锁定 · 解锁”即可保留当前武器、允许下次计算替换；原先先生成才能选食品，现在可先选择 NQ 炖剑山芋再生成，实际加成按最终装备更新。

## 证据与可复现构建

- 固定游戏数据：`fae-industries/xiv-data` 提交 `76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2`。技能使用 `Action`、`ActionTransient` 及职业分类；材料来自 `Recipe.Ingredient` 与 `AmountIngredient`。技能说明不是通用数值公式，不能自动把第一个数字当威力。
- 补充获取关系：`Critical-Impact/LuminaSupplemental` 提交 `bd265c2b39868387937ae5b0c038593af997e0f9`。`ItemSupplement.ItemId → SourceItemId`，筛选 Loot／Coffer；再通过 `DungeonChestItem.ChestId → DungeonChest.RowId → ContentFinderConditionId` 找到具体副本。数据中的观测概率未用于显示或推荐。此社区数据独立保留 GPL-3.0 来源及许可说明。
- [忍者官方指南](https://na.finalfantasyxiv.com/jobguide/ninja/)、[武士](https://na.finalfantasyxiv.com/jobguide/samurai/)、[蝰蛇剑士](https://na.finalfantasyxiv.com/jobguide/viper/)、[黑魔法师](https://na.finalfantasyxiv.com/jobguide/blackmage/)用于交叉核验特性与必需状态；官方指南描述满级效果，低等级配置单独限制。
- GCD 截断顺序与伤害基础公式交叉参考 Xivgear 的 `packages/xivmath/src/xivmath.ts`，实现为本项目独立代码。
- `scripts/build-prism-actions.mjs` 生成中英技能目录；`scripts/build-prism-locales.mjs` 生成英文名称；`scripts/build-prism-acquisition.mjs` 生成获取与制作材料分片。
- `scripts/audit-prism-job-mapping.mjs` 逐件核对 `Item.ClassJobCategory` 的原始布尔列。26,044 件装备均匹配，包括全部能工巧匠、大地使者工具。内部展示分类不是这个原始外键，核验时按真实物品 ID 关联。

## 验证

41 项 Node 测试通过，覆盖已有属性对照、同步、合法镶嵌、搜索、导入导出和缓存，以及本轮的锁定迁移、三种速度输入、NQ 食品、技能倍率、必暴击、装备箱楼层及全部装备职业映射。

浏览器已验证：计算前选择 NQ 食品后生成开荒装；武士常驻 2.14 秒；逐部位锁定／解锁；清空后重新计算；冰晶技能及中英说明；面板速度无效输入；义军系列筛选与编辑；重量级头箱链接到完整 M2 零式名称。英文工作台、装备编辑器的可见正文及提示标签逐项检查。390px 视口、20px 字号下六套风格的明暗共 12 种组合无文档横向溢出，装备编辑弹窗亦无横向溢出。

自动审阅追加回归：先选择冰晶技能，再导入同职业手动威力 777 的方案；已确认技能选择恢复为空、威力保留 777，计算及再次导出均不沿用前一套方案的技能。

线上追加检查修复了首次加载状态中的中英混排：英文界面的职业装备加载提示现在整体本地化，中文提示保持原义。

国际服 Wiki 代表页面 Historia Blade、Hyosho Ranryu、Rock-fisted Popoto Stew、Babyface Champion’s Head Gear Coffer 返回 HTTP 200，且不是空页面。外部 Wiki 是否开放自动访问不由本工具控制。

![六套风格与独立外观设置](assets/prism-v05-styles.png)

## 计算范围

推荐仍是有界属性搜索，未证明全局最优，也未实现完整职业循环、战斗时间轴或通用实战 DPS。速度目标会优先接近合法档位，但装备来源、同步或固定部位可能使目标无法达到，结果会说明差距。当前技能规则应用于旧副本同步场景，不是历史技改复原。技能目录的满级说明与可计算配置分开；未覆盖的持续伤害、分身、宠物、多段或特殊机制不生成虚构结果。数值预览保留既有整数截断与暴击／直击／浮动模型，未计所列条件以外的团队增伤与目标特有减伤。

English: This release adds pre-search food selection, independent slot pins, three speed-target modes, a level-filtered bilingual action reference, reviewed direct-hit profiles, coffer and recipe acquisition chains, and six light/dark material presets. It preserves native project compatibility and the distinction between bounded stat search and a full combat simulator.
