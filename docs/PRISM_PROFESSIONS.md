# 生产采集属性目标与共通装备

本轮将生产采集推荐从单一属性加权，扩展为“先满足目标，再按偏好选择装备与逐孔镶嵌”。等级、装备可用职业、禁忌镶嵌规则、单件属性上限、食品品质与固定部位继续由同一装备引擎处理。

## 使用与结果解释

- 能工巧匠使用作业精度、加工精度、CP；大地使者使用获得力、鉴别力、GP。
- 不填目标时，以当前等级、来源和装等范围生成偏好方案。能工巧匠可比较综合、高作业、高加工与CP取向；采集可比较综合、获得力、鉴别力与GP取向。
- 自定义目标为食物生效后的面板数值。配方门槛、鱼种门槛和技能流程所需的CP／GP，应按用途分别输入。
- 存在目标时，先缩小各项目标缺口，达标方案优先于缺口方案。未达标会保留每项实际缺口；有界搜索未找到达标方案，不等于数学上证明无解。
- 属性偏好分数仅用于装备排序，既不是制作进度、HQ率，也不是钓鱼成功率。未运行制作技能时间轴，不根据属性相同就保证某宏可用。
- 捕鱼人的获得力门槛与鉴别力门槛分别处理。6.55鱼皇的Large尺寸参考鉴别力可选，未勾选时只要求提竿获得力。GP影响技能运用，不设为所有鱼共用的提竿条件。
- 达到捕鱼人所选获得力／鉴别力目标后，推荐降低这两项溢出部分的偏好，保留GP的价值；鱼王固有脱钩与天气、时间、捕鱼人之识、泳饵等条件仍需单独满足。

## 预设的来源与范围

核实日期：2026-10-30。每条预设保留版本、最低角色等级、来源链接与“制作条件／鱼种门槛／采集点加成”的用途。高等级预设不会显示在低等级职业下。

1. [Lodestone官方配方：Courtly Lover's Rapier](https://na.finalfantasyxiv.com/lodestone/playguide/db/recipe/d006da7b4e7/)提供7.4四星配方的作业精度5620、加工精度5080条件；配方本身没有统一CP硬性条件，故不擅自附加某条宏的CP。
2. [Shikhu的采集镶嵌研究](https://www.icy-veins.com/ffxiv/gathering-dol-endgame-melding-stat-priority)提供7.0、7.2、7.4传说采集点最低鉴别力，以及对应采集点的产量、优质率与次数档位；预设区分最低采集条件与效率加成。该作者为Teamcraft指南作者和The Balance生产采集理论研究者。7.4效率预设须采集点带有对应特质才生效，不当成所有采集点共享加成。
3. [Seori Mikumari的涅普特龙记录](https://na.finalfantasyxiv.com/lodestone/character/365561/blog/1796080/)记载获得力403；此条明确命名具体鱼种，不当成2.x每条鱼的统一门槛。中文名称同时对照[国服维基任务文本](https://ff14.huijiwiki.com/wiki/任务:海川鱼神)。
4. [Jay Miller的5.55实钓记录](https://jp.finalfantasyxiv.com/lodestone/character/17760904/blog/4812519)记载鱼皇获得力2250，并描述补足属性后的渔获。
5. [Sarimile Fon的6.55记录](https://jp.finalfantasyxiv.com/lodestone/character/19859416/blog/5336623)区分获得力3300与Large尺寸鉴别力2780；本工具保留这种区分。
6. [Sarimile Fon的7.55记录](https://jp.finalfantasyxiv.com/lodestone/character/19859416/blog/5712845/)记载鱼皇获得力4570；7.1至7.5鱼王各阶段数据另与Shikhu研究核对。

3.x、4.x的检索资料存在鱼种间差异与旧版HQ语境，本轮不将未充分核实的数值写成全资料片统一硬线；用户仍可输入具体鱼种或攻略所需属性。

## 共通装备

共通职业列表限制防具和饰品的实际可装备职业。三个大地使者或多个能工巧匠共用同件装备时，镶嵌跟随该物品，无需换职业重镶。

主手和副手继续按当前职业选择，避免把采矿镐错误要求为捕鱼人可装备。共通装备不代表不同工具下的总属性相同，也不代表其他职业的等级、工具与食品都已验算。固定的防具饰品若不兼容所选共通职业，直接提示冲突，避免忽略用户的固定选择。

## 接口

`options.profession = {profile, targets, sharedJobs}`：

- `profile`：生产为`balanced/craftsmanship/control/resource`，采集为`balanced/gathering/perception/resource`。
- `targets`：只接收本类职业的属性键；整数范围0至100000，0表示不设置。
- `sharedJobs`：同类职业代码数组。工具不受此筛选影响。

`professionPresets(job, level)`返回`id/kind/jobs?/level/patch/zh/en/targets/optional?/type/source/note?/note_en?`。

每个推荐结果包含`profession`诊断，内有`rows[{stat,current,target,deficit}]`、`hasTargets`、`met`及配置。`search.profession`保留本次搜索配置。`prism.profession`随项目JSON解析与导出保留；战斗职业忽略此字段。UI在生产与采集互切时应分开保存或清空目标，不能把作业精度键带入采集职业。

## 验证

新增7条测试覆盖预设的职业／等级过滤、硬获得力与可选Large鉴别力区分、输入验证、一点目标缺口优先于偏好、共通装备与工具例外、11职业×70／80／90／100级合法属性预览、项目往返，以及固定共享冲突和未满足目标时的真实缺口。
