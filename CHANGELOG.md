# Changelog

## 0.4.2

### 防撞

- **输入框的 CSS scope 到 `.dsr-wrap` 下**：原来是裸的 `.dsr-input` / `.dsr-input:focus-visible`。
  插件的 `<style>` 直接进 `<head>`，全局生效 —— 别的插件只要也有同名的 `.dsr-input`，
  就会被本插件的规则命中（0.0.4 之前的 dsh-sidebar-rail 就是：88px 宽 + 2px 蓝描边）。
  现在选择器是 `.dsr-wrap .dsr-input`（类名不变），只作用于本插件自己的包裹层。
- 新增回归测试：源文件里不能残留裸的 `.dsr-input` 选择器。

## 0.4.1

**正式版。** 0.4.1-alpha.1 / 0.4.1-alpha.2 的修复进入正式版。

- **改名双框**：本插件这一侧早已压掉 input 的 `:focus-visible` outline 与 hover ring。
  剩下的一圈 2px 蓝边来自 `dsh-sidebar-rail` 0.0.4 之前在设置卡片里写的同名
  `.dsr-input:focus-visible`（`outline: 2px solid rgba(76,141,255,.45)`、`width: 88px`）。
  那条规则直接插进 `<head>`，和本插件的输入框同名字，于是把输入框撑窄并重画了描边。
  已在 `dsh-sidebar-rail` 0.0.4 修掉：规则都收在 `.dsr-form` 下，类名改成 `.dsr-number-input`。
- **相对 0.4.1-alpha.2 没有代码改动**。

## 0.4.1-alpha.2

**作者署名改为 DDDMUC。**


`package.json` 的 author 从「暮迟」改成 `DDDMUC`，仓库提交作者一并同步。

**发布内容没有代码变化。**

## 0.4.1-alpha.1

预发布：**修「顶栏改名时出现两个框」**。两个独立原因叠在一起，之前只找到一半。

### 修

- **输入框聚焦时的系统描边。** `.dsr-input` 上的 `outline: none` 挡不住浏览器自己的
  `:focus-visible`：它照样在输入框外面画一圈 2px、`rgba(76, 141, 255, 0.45)` 的环。
  输入框在容器里内缩 14px，那圈环正好落在容器的 1px 内阴影里 —— 外一层、内一层。
  现在把 `outline: none` 重复到 `:focus` 与 `:focus-visible` 上，用更高的优先级压住它。

- **悬停预览环在编辑态没被压住。** 打开编辑器时先隐藏预览环，但「正在编辑」这枚标记
  要到几十行之后才落下，中间那段时间里一次鼠标移动就能把环重新画在输入框上面。
  这个环的宽度按标题文字量算（实测 94px），不是按输入框宽度（263px）—— 所以它看起来
  是**只圈住半句话的小框**。现在标记和「占住编辑器」同一刻落下，并在 CSS 里再压一层：

  ```css
  html[data-dsr-editing] .dsr-ring { display: none !important; }
  ```

  样式表这一层排在事件处理之外，不会被鼠标事件的先后顺序翻盘。

### 修（顺带）

- **样式表写入一次就再也不更新。** `ensureStyle()` 原本是「页面上已有就 return」，
  于是任何一次 CSS 修改都不会到达已经打开的窗口 —— 代码是新的，渲染还是旧的。
  改成「已有就比对内容，不同才覆盖」，内容没变时零开销。

### 验证

- 在 Chromium 152 与 158 上分别量过像素：修复后那条浅蓝边消失。
- 9 条测试，其中 5 条覆盖这次的回归；两条做过反向验证（删掉对应规则，测试立刻失败）。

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