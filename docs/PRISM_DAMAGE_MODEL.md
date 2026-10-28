# 配装器数值与装备来源研究

日期：2026-10-28。独立研究输出，不直接改动主网页。

## 已可集成

- `potency-preview.mjs`：直接伤害、暴击/直击条件值及混合期望；50/60/70/80/90/100级；100级治疗职业的玩家直接治疗。输入现有已计算的属性，种族、同步、食品与队伍加成由现有属性预览先处理。药品窗口可传入`mainStatBonus`后比较。
- `direct-duty-sources.json`：5,105件目录装备的6,525条明确副本来源，含国服全名、进入等级、同步等级和副本类型。Teamcraft 的源ID属于`InstanceContent`，必须按精确中文名关联现有目录的`ContentFinderCondition`；例：虚月咏咒手套40797来自TC instance91，对应国服CFC823“异界深渊月面地下溪谷”，不能错连CFC91圆桌骑士。
- `combat-medicines.json`：20种主属性战斗药品，包含8级幻药及1—4级宝药的力量、灵巧、智力、精神四种；NQ/HQ均保留比例与上限。HQ持续30秒、复唱270秒，NQ复唱300秒。

## 数值参考及范围

- 当前本地xivgear研究提交`9a1d61ee08a66ceb6f0bde66994cc1e2683d4d3e`：`packages/xivmath/src/xivmath.ts`及`xivconstants.ts`。其公式区分法系/治疗与物理职业的取整位置；基础特性单独计算。
- https://www.akhmorning.com/allagan-studies/how-to-be-a-math-wizard/shadowbringers/damage-and-healing/ 展示直接伤害与直接治疗结构；其中旧信念130、旧坚韧100系数不应照搬，当前实现按研究源码的140/112。
- https://github.com/xiv-gear-planner/gear-planner/issues/860 记录当前Xivgear的治疗函数错误：把伤害主属性系数用于治疗。此处没有照搬该函数。
- https://jp.finalfantasyxiv.com/lodestone/character/34801907/blog/5678232/ 与 https://jp.finalfantasyxiv.com/lodestone/character/34801907/blog/5688437 提供100级玩家直接治疗的独立公式与实测。主属性系数`floor(207*(MND-440)/508)+100`。已使用其450威力、fHMP2574/fDET1114/fWD208示例作为固定测试，得到基础治疗34889。宠物治疗不套用此式。
- 普通、暴击、直击、暴直结果按取整后均匀±5%浮动模型显示；治疗为±3%且无直击。期望值对这个声明的连续均匀模型作积分，例：基础100的普通期望99.5。当前不是整场职业循环、自动攻击、宠物或必暴直特技模型。
- 蓝魔50级及以上基础威力特性50%，当前与本地xivgear的BLU1.5对应。职业量谱、黑魔天语/星极火等附加状态需要另一个动作/循环层处理，不混入通用100威力基础特性。

## 来源与许可

Teamcraft提交：`c022ca5385ae41ec0d747599ef16ce74e4fbfdcf`（staging）。

| 文件 | Git blob |
| --- | --- |
| `libs/data/src/lib/json/instance-sources.json` | `15f896ee0a5e4c69bc69f8970decd23addef6ad9` |
| `libs/data/src/lib/json/zh/zh-instances.json` | `a240477e2485498bef057b5206bbbba85b11af84` |
| `libs/data/src/lib/json/medicines.json` | `d7f354510ec212be68851d39b8de6c4f20176d01` |

Teamcraft许可证为MIT，Copyright (c) 2017 Flavien Normand，完整许可已保存为`TEAMCRAFT_NOTICE.txt`。来源重建脚本读取当前固定目录的装备ID与副本，不把国际服名称自动翻译成国服名称。

4级智力之宝药ID49237的10%/541、NQ8%/432、30秒持续/270秒HQ复唱另经国服维基核对：https://ff14.huijiwiki.com/wiki/Item:49237 。8级智力之幻药ID39730的HQ上限262，非334。

## 检查

`node --test research-math/potency-preview.test.mjs research-math/sources.test.mjs`通过5项测试，覆盖物理/法系取整、100级独立治疗系数、四种命中与期望、六等级覆盖、零威力/非法输入、药品额外主属性，以及副本ID关联回归。
