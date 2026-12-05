# Changelog

## 0.4.0

**拆包。** 侧栏单击延迟独立成 `dsh-session-click-delay`，这个插件只留顶栏改名。

### 移除

- **侧栏会话行的点击闸门**（`HOLD_MS` 那一整套：`onRowClick` / `onRowDoubleClick` /
  `replayClick` / `releaseHeldClick` / `readHoldMs` / `writeHoldMs`）。
  它是为了让 **DSH 自己的**行双击改名不被抢走，跟本插件的顶栏改名无关，
  放在一起既误导用户，也让两个功能的开关纠缠。现在归 `dsh-session-click-delay`。
- **设置卡**（`DelayCard` / `CARD_CSS` / `ensureCardStyle`）。它唯一那一项就是点击延迟，
  跟着一起搬走了。本插件不再有可调项，因此也不再注册 `plugins.row.config`。

### 保留

- 单击**顶栏面包屑标题**（`[class*="_crumbCurrent"]`）就地改名。
- `POST /dsh-session-rename/rename`（宿主侧），走 DSH 自己的 `sessionController.rename`。

## 0.3.1

- **双击改名的等待时间可调**：内置 120ms 改成设置项（0–600ms，0 即不按住）。
  这个等待不是缺点，而是**让双击改名不把会话切走**的代价 —— 单击和双击在第一次
  点击时无法区分，只能先按住；第一次的真实用途就是保护「双击改名时不要先跳走」。
- 新增插件页设置卡（独立安装时自己注册；装进聚合包时由聚合包的「左栏管理」渲染），
  一个数字输入框，改完下一次点击立即生效，不需要刷新。

## 0.3.0

- **改名**：`dsh-session-rename-dblclick` → `dsh-session-inline-rename`。
  旧名字里的 `dblclick` 已与功能不符：侧边栏那条双击路径移除后，本插件只改**顶栏标题**，单击即改。
- **修的错表述**：README 原先写「侧边栏那一行、顶栏那一条，两处都生效」和「双击仍会打开输入框」，
  两句都不成立，已改。
- 代码注释同步：说明现在只有顶栏这一处属于本插件，侧栏手势归产品。

## 0.2.5 及以前

见旧包 `dsh-session-rename-dblclick`（已标记 deprecated）。
