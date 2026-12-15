# dsh-session-reminder

Three counters in the DeepSeek Harness left sidebar, so you can tell at a glance what needs you, what is still running, and what finished while you were somewhere else. A conversation counts once however many subagents carry it out, its green count stays until you clear it from the reminder page — even if you were looking at the conversation when it finished — and a selectable chime rings when a conversation finishes or starts needing your approval.

| Badge | Position on the bell | Meaning |
|---|---|---|
| 🟠 Amber circle | top-left | Complete sessions waiting on you: approval, a question, or a plan review |
| 🔵 Blue circle | top-right | Complete sessions currently running without a waiting request |
| 🟩 Green rounded square | bottom-right | Complete sessions that finished and have not been cleared from the Finished group yet |

A zero count hides its badge; counts above 9 show `9+`. When nothing is running but finished sessions are waiting, the green badge moves to the top-right so it is not hidden under an empty slot.

Clicking the bell opens the reminder page: an amber `! N 个等待你回应` / `! N waiting for you` group first, then a blue `▶ N 个进行中` / `▶ N running` group and a green `✓ N 个已完成待查看` / `✓ N finished, unread` group, each row with its status dot, relative finish time and a click target that opens that session.

Each row is a complete session: its title, folder and finish time come from the conversation that started it, and a running row adds how many subagents are working (`3 个子智能体`). Opening the row opens that root conversation.

**Workspace rows.** The same three counts are painted beside the folder name of every Workspace in the browsing region, so a project that needs you, has work running, or has an unread finish is visible before you open a conversation.

**Reminder sound.** The reminder page ends with a `提醒铃声` section: a master switch, ten rings to choose from, a ring-when-needed switch and a preview button. A finish rings once; a request that needs you rings twice, so the two are easy to tell apart by ear. The chime follows the conversation itself — subagent stops mid-flight stay quiet — and the choice lives in this browser (`localStorage`), after a first click anywhere in the app unlocks audio.

## What counts

- **Waiting** — a Session of the conversation holds a pending interaction (approval, question, plan review). That conversation leaves the running count and leads the page in the waiting group; answering it puts it back.
- **Running** — the conversation is running and nothing in it waits for you. A conversation whose root paused while a child works stays running.
- **Finished** — any Session of the conversation that goes from running to stopped, or that the host reports as newly unread. The running edge is what makes an open conversation count: looking at it does not hide its finish.
- **It stays** — a finished conversation keeps its green count, and leaves the group only when you click its row under Finished. The count is per page session: a reload starts from nothing, and the next stop lights it again.
- **One reminder per conversation** — subagent Sessions are implementation detail: the plugin follows their parent links to the root conversation and folds them into it, the way the sidebar tree reports them under their parent's row. A child that stops, or a child that asks for you, changes its conversation only — never a row of its own.
- **Clearing** — click the row under Finished: it opens the conversation and marks every stop shown so far as seen.

## Install

From GitHub (no build step, no dependencies):

```sh
dsh plugin --profile web add github:cccccccccccccy/dsh-session-reminder
```

Then restart `dsh web`. The plugin is a bundle, and bundles are mounted at boot, so a page refresh on an already-running host is not enough.

Once published to npm, the shorter form is:

```sh
dsh plugin --profile web add dsh-session-reminder
```

Uninstall:

```sh
dsh plugin --profile web remove dsh-session-reminder
```

and restart.

## Privacy

The plugin reads only the Session catalog, per-Session status and Workspace list the host already provides to its own sidebar. It makes no network requests, writes no files, and collects nothing. All of its code is in `index.js` (a no-op host half) and `client.js` (the sidebar UI), both plain readable JavaScript.

## Compatibility

Tested against DSH Web `0.2.1-rc.2`; `engines.dsh` declares `>=0.2.1-rc.1 <0.3.0`. The client half uses the host's client-slot API (`sidebar.panellist`, `main`, `sidebar.footer.action`), the global `useSessions` / `useSessionStatus` / `useWorkspaces` hooks and the locale service. The Workspace half decorates the rendered row element, because the browsing region ships no row seat, so a host release that renames those slots, hooks or row markup would need a matching update here.

## 中文说明

左侧栏铃铛上的三枚徽标：**橙色圆形**是正等着你回应的「完整会话」数（审批 / 回答 / 计划待审），**蓝色圆形**是正在进行中的会话数（不含正等你回应的），**绿色圆角方形**是已完成、还没在提醒页里点掉的数量。数量为 0 时徽标隐藏，超过 9 显示 `9+`；只剩已完成会话时，绿色徽标会移到右上角。

一个会话只算一次：即使它把工作拆给多个子智能体执行，也只在提醒里占一行、只加一个数。行的标题、目录、时间取自根会话，进行中时行尾会注明有几个子智能体在工作（如「3 个子智能体」），点开进入根会话。

「需要你回应」的口径：会话里**任何一个**智能体有等你处理的请求（审批 / 回答 / 计划待审），这个会话就排到提醒页最上面的「需要你回应」组，并从「进行中」计数里移出；你回应后它回到「进行中」或「已完成」。有新的请求时会双响提醒。

「已完成」的口径：会话里**任何一个**智能体（根会话或子智能体）从「运行中」变成结束，这个会话就记一次绿色。**即使你正开着这个会话、或者已经切到别的软件去了，也一样会亮**——绿色会一直留着，直到你在「已完成，待查看」里点开这一行才清零；之后再结束会再次点亮。绿色是页面内的状态：刷新页面会从头开始。

同样的三枚数字也画在浏览区每个工作区文件夹行后面，一眼看出哪个目录有活在跑、有未读的收尾、或者在等你。

点铃铛打开提醒页，按「需要你回应」「进行中」「已完成，待查看」分组列出会话，点任意一行直接打开该会话。提醒页底部是「提醒铃声」：总开关、10 种铃声、需要你回应时是否也响铃、以及试听。会话结束响一声，需要你回应的新请求响两声；铃声跟着“会话本身”走，子智能体的中途结束不会单独响。设置记在这个浏览器里，应用里点过一次之后就能正常出声。

安装（GitHub 直装，无需构建）：

```sh
dsh plugin --profile web add github:cccccccccccccy/dsh-session-reminder
```

装完需要**重启 `dsh web`**（bundle 在启动时挂载，刷新页面不够）。卸载用 `dsh plugin --profile web remove dsh-session-reminder`，同样要重启。

插件只读取宿主已经提供给侧栏的会话目录、会话状态与工作区列表，不联网、不写文件、不上报任何数据。兼容性：在 DSH Web `0.2.1-rc.2` 上验证；宿主若改动上述槽位、钩子或工作区行结构，需要同步调整。

## License

MIT
