/**
 * Session reminder — Client half.
 *
 * One global panel in the left sidebar: a bell with three separate badges —
 * an amber round badge for conversations waiting on the user (approval,
 * question, plan review), a blue round badge for conversations that are still
 * running, and a green square badge for conversations that finished. The green
 * count is kept until the user clears its Finished row. The panel page lists
 * the three groups with matching symbols and opens a conversation on click.
 *
 * The same counts are also projected onto every Workspace row in the browsing
 * region: a Workspace whose conversations are waiting, running, or finished
 * carries the matching badge beside its folder name. The browsing region ships
 * no Workspace-row seat, so that half decorates the rendered row element from a
 * headless sidebar-foot occupant instead of a slot.
 *
 * A reminder is per complete Session, not per agent: a conversation that
 * delegates to subagents is one row, because its children are implementation
 * detail of that conversation (the sidebar tree keeps them out of its rows the
 * same way). Their status still feeds the row, so a conversation whose root
 * paused while a child works stays in the running group, a child asking for the
 * user lifts the conversation into the waiting group, and a child that stops
 * outside the view still lights the conversation's green count. A waiting
 * conversation rings twice through the finish-sound machinery.
 *
 * Data arrives through the framework's standard props:
 * `useSessions` (Host catalog rows and their lineage) and `useSessionStatus`
 * (independent UI status per Session). Nothing here folds Session events itself.
 */
window.__ModuleLoader__.load({
  id: 'dsh-session-reminder',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'session-reminder';
    const PANEL_ID = 'session-reminder';
    const STYLE_KEY = 'dsh-session-reminder/reminder.css';

    const zh = {
      panel: '会话提醒',
      title: '会话提醒',
      subtitleClear: '当前没有需要留意的会话',
      statRunning: '{n} 个进行中',
      statFinished: '{n} 个已完成待查看',
      statAttention: '{n} 个等待你回应',
      loading: '正在加载会话…',
      groupActive: '进行中',
      groupCompleted: '已完成，待查看',
      groupAttention: '需要你回应',
      emptyActive: '没有正在运行的会话',
      emptyCompleted: '没有待查看的已完成会话',
      emptyAttention: '没有等待你回应的会话',
      emptyHint: '当有会话正在运行、需要你回应，或有会话完成时，这里就会列出它们。',
      hint: '需要你回应的会话排在最上面。一个会话只占一行，已完成的提醒会一直留着，直到你在“已完成，待查看”里点开它。',
      statusRunning: '进行中',
      statusApproval: '等待审批',
      statusQuestion: '等待回答',
      statusPlanReview: '计划待审',
      statusPending: '等待你的回应',
      statusCompleted: '已完成',
      statusIdle: '空闲',
      folderRunning: '{n} 个会话进行中',
      folderCompleted: '{n} 个会话已完成待查看',
      folderWaiting: '{n} 个会话等待你回应',
      subagents: '{n} 个子智能体',
      soundTitle: '提醒铃声',
      soundHint: '会话结束响一声，需要你审批或回应响两声；开关和铃声记在这个浏览器里。',
      soundAttention: '需要你回应时也响铃',
      soundOn: '开启',
      soundOff: '关闭',
      soundRing: '铃声',
      soundPreview: '试听',
      ringChime: '清脆双音',
      ringTriad: '三连音',
      ringArpeggio: '上行琶音',
      ringBell: '钟声',
      ringKnock: '木质敲击',
      ringAlert: '电子提示',
      ringSoft: '柔和提示',
      ringRise: '上行双音',
      ringPentatonic: '五声音阶',
      ringDrops: '水滴',
      rowOpen: '打开会话：{title}',
      timeJustNow: '刚刚',
      timeMinutesAgo: '{n} 分钟前',
      timeHoursAgo: '{n} 小时前',
      timeDaysAgo: '{n} 天前',
    };

    const en = {
      panel: 'Session reminders',
      title: 'Session reminders',
      subtitleClear: 'Nothing needs your attention right now',
      statRunning: '{n} running',
      statFinished: '{n} finished, unread',
      statAttention: '{n} waiting for you',
      loading: 'Loading sessions…',
      groupActive: 'Running',
      groupCompleted: 'Finished, unread',
      groupAttention: 'Waiting for you',
      emptyActive: 'No session is running',
      emptyCompleted: 'No finished session awaits review',
      emptyAttention: 'Nothing awaits your response',
      emptyHint: 'Sessions appear here while they run, when they need your answer, and when they finish.',
      hint: 'Anything waiting for you leads the page. One conversation is one row, and a finished reminder stays until you open it from the Finished group.',
      statusRunning: 'Running',
      statusApproval: 'Waiting for approval',
      statusQuestion: 'Waiting for your answer',
      statusPlanReview: 'Plan review',
      statusPending: 'Waiting for you',
      statusCompleted: 'Finished',
      statusIdle: 'Idle',
      folderRunning: '{n} running',
      folderCompleted: '{n} finished, unread',
      folderWaiting: '{n} waiting for you',
      subagents: '{n} subagents',
      soundTitle: 'Reminder sound',
      soundHint: 'One ring when a conversation finishes, two when it needs your approval or answer; the switch and ring are stored in this browser.',
      soundAttention: 'Also ring when I am needed',
      soundOn: 'On',
      soundOff: 'Off',
      soundRing: 'Ring',
      soundPreview: 'Preview',
      ringChime: 'Bright chime',
      ringTriad: 'Triad',
      ringArpeggio: 'Rising arpeggio',
      ringBell: 'Bell',
      ringKnock: 'Wood knocks',
      ringAlert: 'Alert beeps',
      ringSoft: 'Soft tone',
      ringRise: 'Two notes up',
      ringPentatonic: 'Pentatonic',
      ringDrops: 'Water drops',
      rowOpen: 'Open session: {title}',
      timeJustNow: 'just now',
      timeMinutesAgo: '{n} min ago',
      timeHoursAgo: '{n} h ago',
      timeDaysAgo: '{n} d ago',
    };

    const CSS = `
.smr-page{display:flex;flex:1 1 auto;width:100%;min-width:0;height:100%;min-height:0;overflow:hidden;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px;line-height:1.6}
.smr-scroll{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable}
.smr-content{max-width:860px;margin:0 auto;padding:0 clamp(20px,4vw,40px) 48px}
.smr-heading{padding-top:28px;margin-bottom:6px}
[data-platform=darwin] .smr-heading{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}
.smr-heading h1{margin:0;font-size:20px;font-weight:500;line-height:28px}
.smr-subtitle{margin:6px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.smr-stats{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}
.smr-stat{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:11px;background:color-mix(in oklab,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:22px;font-variant-numeric:tabular-nums}
.smr-statMark{display:inline-flex;align-items:center;color:var(--dsw-alias-state-business-primary)}
.smr-statMark[data-kind=finished]{color:var(--dsw-alias-state-success-primary)}
.smr-statMark[data-kind=waiting]{color:var(--dsw-alias-state-warn-primary)}
.smr-groupMark{display:inline-flex;align-items:center;color:var(--dsw-alias-state-business-primary)}
.smr-groupMark[data-kind=finished]{color:var(--dsw-alias-state-success-primary)}
.smr-groupMark[data-kind=waiting]{color:var(--dsw-alias-state-warn-primary)}
.smr-loading{padding:16px 2px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.smr-group{margin-top:22px}
.smr-groupHead{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:0 12px}
.smr-groupTitle{display:flex;align-items:center;gap:6px;margin:0;font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-secondary)}
.smr-count{box-sizing:border-box;min-width:18px;height:18px;padding:0 6px;border-radius:9px;background:color-mix(in oklab,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:18px;font-variant-numeric:tabular-nums;text-align:center}
.smr-list{display:flex;flex-direction:column;gap:2px}
.smr-row{box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:10px 12px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.smr-row:hover{background:color-mix(in oklab,var(--dsw-alias-label-primary) 6%,transparent)}
.smr-row:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
.smr-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.smr-dot[data-tone=running]{background:var(--dsw-alias-state-business-primary)}
.smr-dot[data-tone=pending]{background:var(--dsw-alias-state-warn-primary)}
.smr-dot[data-tone=done]{background:var(--dsw-alias-state-success-primary)}
.smr-body{display:flex;flex:1;min-width:0;flex-direction:column;gap:2px}
.smr-rowTitle{overflow:hidden;font-size:14px;line-height:20px;white-space:nowrap;text-overflow:ellipsis}
.smr-rowMeta{overflow:hidden;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;white-space:nowrap;text-overflow:ellipsis}
.smr-chevron{flex:none;opacity:0;color:var(--dsw-alias-label-secondary);transition:opacity .12s}
.smr-row:hover .smr-chevron,.smr-row:focus-visible .smr-chevron{opacity:1}
.smr-empty{margin:0 12px;padding:14px 12px;border:1px dashed var(--dsw-alias-border-l1);border-radius:10px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.smr-emptyTop{margin:18px 0 0}
.smr-hint{margin:26px 12px 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.smr-sound{margin:26px 12px 0;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px}
.smr-soundTitle{margin:0 0 10px;font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-secondary)}
.smr-soundRow{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.smr-soundRow+.smr-soundRow{margin-top:10px}
.smr-soundLabel{color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.smr-switch{display:inline-flex;align-items:center;gap:8px;padding:2px;border:0;border-radius:9px;background:transparent;color:inherit;font:inherit;font-size:13px;line-height:20px;cursor:pointer}
.smr-switchTrack{position:relative;box-sizing:border-box;width:34px;height:20px;border-radius:10px;background:color-mix(in oklab,var(--dsw-alias-label-primary) 20%,transparent);transition:background .12s}
.smr-switch[data-on] .smr-switchTrack{background:var(--dsw-alias-state-success-primary)}
.smr-switchKnob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .12s}
.smr-switch[data-on] .smr-switchKnob{transform:translateX(14px)}
.smr-switch:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}
.smr-select{height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit;font-size:13px}
.smr-select:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}
.smr-preview{height:26px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}
.smr-preview:hover{background:color-mix(in oklab,var(--dsw-alias-label-primary) 6%,transparent)}
.smr-preview:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}
.smr-soundHint{margin:10px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.smr-glyph{position:relative;display:inline-flex;align-items:center;justify-content:center}
.smr-badge{position:absolute;right:-6px;box-sizing:border-box;min-width:13px;height:13px;padding:0 3px;color:#fff;font-size:9px;font-weight:600;line-height:13px;font-variant-numeric:tabular-nums;text-align:center;box-shadow:0 0 0 1.5px var(--dsw-specific-sidebar-fill)}
.smr-badge[data-kind=running]{top:-6px;border-radius:7px;background:var(--dsw-alias-state-business-primary)}
.smr-badge[data-kind=finished]{bottom:-6px;border-radius:4px;background:var(--dsw-alias-state-success-primary)}
.smr-badge[data-kind=waiting]{top:-6px;right:auto;left:-6px;border-radius:7px;background:var(--dsw-alias-state-warn-primary)}
.smr-glyph[data-solo=finished] .smr-badge[data-kind=finished]{top:-6px;bottom:auto}
/* Workspace-row badges: written into the shipped row element (no row slot
   exists), pinned to its inline end and hidden while the row shows its own
   hover actions in that same corner. */
[data-row-key^="workspace:"]{position:relative}
[data-row-key^="workspace:"]:hover>.smr-wsBadges{opacity:0}
.smr-wsBadges{position:absolute;inset-inline-end:8px;top:50%;display:inline-flex;align-items:center;gap:3px;transform:translateY(-50%);pointer-events:none;transition:opacity .1s}
.smr-wsBadge{box-sizing:border-box;min-width:13px;height:13px;padding:0 3px;color:#fff;font-size:9px;font-weight:600;line-height:13px;font-variant-numeric:tabular-nums;text-align:center}
.smr-wsBadge[data-kind=running]{border-radius:7px;background:var(--dsw-alias-state-business-primary)}
.smr-wsBadge[data-kind=finished]{border-radius:4px;background:var(--dsw-alias-state-success-primary)}
.smr-wsBadge[data-kind=waiting]{border-radius:7px;background:var(--dsw-alias-state-warn-primary)}
`;

    const EMPTY_STATUSES = new Map();
    const EMPTY_SESSIONS = { phase: 'ready', ids: [], byId: {}, projectionsBySession: {} };
    const useEmptyStatus = (selector) => selector(EMPTY_STATUSES);
    const useEmptySessions = (selector) => selector(EMPTY_SESSIONS);
    const useEmptySnapshot = (selector) => selector(undefined);

    /** Lineage walks stay bounded even if a catalog reports a cycle. */
    const LINEAGE_LIMIT = 32;

    /**
     * The complete Session that owns `id`: the ancestor conversation that
     * started it.
     *
     * A subagent Session is implementation detail of its parent conversation —
     * the sidebar tree keeps those rows out of its list and reports them under
     * the parent's own row — so one conversation yields one reminder, however
     * many agents carry it out.
     */
    function rootSessionOf(id, byId) {
      let current = id;
      const seen = new Set([id]);
      for (let guard = 0; guard < LINEAGE_LIMIT; guard += 1) {
        const row = byId[current];
        const parent = row === undefined ? undefined : (row.parentId ?? row.parentSessionId);
        if (typeof parent !== 'string' || parent.length === 0 || seen.has(parent)) return current;
        seen.add(parent);
        current = parent;
      }
      return current;
    }

    /** A stable name for one pending request across snapshots. */
    function pendingKeyOf(interaction) {
      if (typeof interaction.key === 'string' && interaction.key.length > 0) return interaction.key;
      return typeof interaction.kind === 'string' && interaction.kind.length > 0 ? interaction.kind : 'pending';
    }

    /** How much one pending request outranks another across a lineage. */
    function pendingWeight(kind) {
      if (kind === 'approval') return 3;
      if (kind === 'plan-review') return 2;
      if (kind === 'question') return 1;
      return 0;
    }

    function isActive(status) {
      return status.running === true || status.pendingInteraction !== undefined;
    }

    function statusPresentation(status, t) {
      const pending = status.pendingInteraction;
      if (pending !== undefined) {
        if (pending.kind === 'approval') return { tone: 'pending', label: t('statusApproval') };
        if (pending.kind === 'question') return { tone: 'pending', label: t('statusQuestion') };
        if (pending.kind === 'plan-review') return { tone: 'pending', label: t('statusPlanReview') };
        return { tone: 'pending', label: t('statusPending') };
      }
      if (status.running === true) return { tone: 'running', label: t('statusRunning') };
      if (status.completionUnread === true) return { tone: 'done', label: t('statusCompleted') };
      return { tone: 'idle', label: t('statusIdle') };
    }

    function folderName(cwd) {
      if (typeof cwd !== 'string' || cwd.length === 0) return '';
      const parts = cwd.split(/[\\/]+/).filter((part) => part.length > 0);
      return parts.length === 0 ? cwd : parts[parts.length - 1];
    }

    function relativeTime(t, value, now) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '';
      const elapsed = Math.max(0, now - value);
      if (elapsed < 45000) return t('timeJustNow');
      const minutes = Math.floor(elapsed / 60000);
      if (minutes < 60) return t('timeMinutesAgo', { n: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t('timeHoursAgo', { n: hours });
      const days = Math.floor(hours / 24);
      if (days < 7) return t('timeDaysAgo', { n: days });
      try {
        return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
      } catch {
        return '';
      }
    }

    /**
     * Reminder state that outlives one render.
     *
     * A stop is a Session that was running and is not any more, or one the Host
     * reports as newly unread. The plugin numbers every stop it observes and
     * remembers, per conversation, the tick the user already cleared from the
     * reminder page. Nothing else clears it — being on screen is not an
     * acknowledgement — so a conversation can finish while the user is in
     * another app and still keep its green count.
     */
    const lastRunning = new Map();
    const lastUnread = new Map();
    const stopTickOf = new Map();
    const seenTickOf = new Map();
    let stopTick = 0;
    let primed = false;
    let pendingFinishes = 0;
    let pendingAlerts = 0;
    const lastActiveOf = new Map();
    const lastPendingOf = new Map();
    let revision = 0;
    const revisionListeners = new Set();

    /** Bump the shared revision so every consumer rereads module state. */
    function publishRevision() {
      revision += 1;
      for (const listener of revisionListeners) listener();
    }

    function subscribeRevision(listener) {
      revisionListeners.add(listener);
      return () => revisionListeners.delete(listener);
    }

    function revisionSnapshot() {
      return revision;
    }

    /** Reread module state (acknowledgements, sound settings) on change. */
    function useRevision() {
      return React.useSyncExternalStore(subscribeRevision, revisionSnapshot, revisionSnapshot);
    }

    /**
     * Number every stop the status snapshot shows; idempotent, so any consumer
     * may call it. The first snapshot only establishes a baseline: stops from
     * before this page opened are not new reminders.
     * @returns how many stops this call discovered.
     */
    function observeStops(statuses) {
      const first = !primed;
      primed = true;
      let stops = 0;
      for (const [id, status] of statuses) {
        const running = status.running === true;
        const unread = status.completionUnread === true;
        const wasRunning = lastRunning.get(id);
        const wasUnread = lastUnread.get(id);
        lastRunning.set(id, running);
        lastUnread.set(id, unread);
        if (first) {
          // Unread facts that survived a plugin reload stay reminders; they are
          // not new, so they never ring.
          if (unread) {
            stopTick += 1;
            stopTickOf.set(id, stopTick);
          }
          continue;
        }
        if ((wasRunning === true && !running) || (wasUnread !== true && unread)) {
          stopTick += 1;
          stopTickOf.set(id, stopTick);
          stops += 1;
        }
      }
      for (const id of lastRunning.keys()) {
        if (statuses.has(id)) continue;
        lastRunning.delete(id);
        lastUnread.delete(id);
        stopTickOf.delete(id);
      }
      return stops;
    }

    /** Clear one conversation's finished reminder up to the stop it showed. */
    function acknowledge(row) {
      if (typeof row !== 'object' || row === null) return;
      const tick = typeof row.memberStopTick === 'number' ? row.memberStopTick : 0;
      if (tick <= (seenTickOf.get(row.id) ?? 0)) return;
      seenTickOf.set(row.id, tick);
      publishRevision();
    }

    /**
     * Ring for what this batch brought: two rings when a conversation started
     * needing the user, one when a conversation finished, nothing when only a
     * child stopping mid-flight redrew the green count.
     */
    function ringReminders() {
      const waiting = pendingAlerts;
      const finished = pendingFinishes;
      pendingAlerts = 0;
      pendingFinishes = 0;
      if (!sound.on) return;
      if (waiting > 0 && sound.attention !== false) {
        playRing(sound.ring, 2);
        return;
      }
      if (finished > 0) playRing(sound.ring, 1);
    }

    // --- Finish sound -------------------------------------------------------

    /** Ring definitions: short Web Audio phrases, so the bundle ships no audio. */
    const RINGS = [
      {
        id: 'chime',
        label: 'ringChime',
        notes: [
          { at: 0, dur: 0.4, freq: 880, gain: 0.16 },
          { at: 0.16, dur: 0.55, freq: 1318.5, gain: 0.14 },
        ],
      },
      {
        id: 'triad',
        label: 'ringTriad',
        notes: [
          { at: 0, dur: 0.28, freq: 659.25, gain: 0.14 },
          { at: 0.1, dur: 0.28, freq: 783.99, gain: 0.14 },
          { at: 0.2, dur: 0.36, freq: 1046.5, gain: 0.14 },
        ],
      },
      {
        id: 'arpeggio',
        label: 'ringArpeggio',
        notes: [
          { at: 0, dur: 0.3, freq: 523.25, gain: 0.12 },
          { at: 0.08, dur: 0.3, freq: 659.25, gain: 0.12 },
          { at: 0.16, dur: 0.3, freq: 783.99, gain: 0.12 },
          { at: 0.24, dur: 0.44, freq: 1046.5, gain: 0.12 },
        ],
      },
      {
        id: 'bell',
        label: 'ringBell',
        notes: [
          { at: 0, dur: 1, freq: 1046.5, gain: 0.13 },
          { at: 0, dur: 0.7, freq: 1568, gain: 0.05 },
          { at: 0, dur: 0.5, freq: 2093, gain: 0.03, type: 'triangle' },
        ],
      },
      {
        id: 'knock',
        label: 'ringKnock',
        notes: [
          { at: 0, dur: 0.09, freq: 220, gain: 0.16, type: 'triangle' },
          { at: 0.13, dur: 0.09, freq: 180, gain: 0.15, type: 'triangle' },
          { at: 0.26, dur: 0.12, freq: 200, gain: 0.14, type: 'triangle' },
        ],
      },
      {
        id: 'alert',
        label: 'ringAlert',
        notes: [
          { at: 0, dur: 0.13, freq: 988, gain: 0.07, type: 'square' },
          { at: 0.18, dur: 0.13, freq: 988, gain: 0.07, type: 'square' },
          { at: 0.36, dur: 0.22, freq: 1318.5, gain: 0.06, type: 'square' },
        ],
      },
      {
        id: 'soft',
        label: 'ringSoft',
        notes: [
          { at: 0, dur: 0.7, freq: 523.25, gain: 0.1, type: 'triangle' },
          { at: 0.06, dur: 0.7, freq: 659.25, gain: 0.06, type: 'triangle' },
        ],
      },
      {
        id: 'rise',
        label: 'ringRise',
        notes: [
          { at: 0, dur: 0.2, freq: 587.33, gain: 0.14 },
          { at: 0.15, dur: 0.45, freq: 880, gain: 0.14 },
        ],
      },
      {
        id: 'pentatonic',
        label: 'ringPentatonic',
        notes: [
          { at: 0, dur: 0.3, freq: 523.25, gain: 0.12 },
          { at: 0.09, dur: 0.3, freq: 587.33, gain: 0.12 },
          { at: 0.18, dur: 0.3, freq: 659.25, gain: 0.12 },
          { at: 0.27, dur: 0.3, freq: 783.99, gain: 0.12 },
          { at: 0.36, dur: 0.45, freq: 880, gain: 0.12 },
        ],
      },
      {
        id: 'drops',
        label: 'ringDrops',
        notes: [
          { at: 0, dur: 0.16, freq: 1318.5, gain: 0.1 },
          { at: 0.1, dur: 0.18, freq: 1046.5, gain: 0.09 },
          { at: 0.2, dur: 0.22, freq: 783.99, gain: 0.08 },
          { at: 0.32, dur: 0.3, freq: 587.33, gain: 0.07 },
        ],
      },
    ];

    const RING_STORE = 'dsh-session-reminder/sound';

    /** Stored preference: whether to ring, and which ring. */
    function loadSound() {
      const fallback = { on: true, ring: RINGS[0].id, attention: true };
      try {
        const raw = window.localStorage.getItem(RING_STORE);
        if (typeof raw !== 'string' || raw.length === 0) return fallback;
        const parsed = JSON.parse(raw);
        return {
          on: parsed?.on !== false,
          ring: RINGS.some((ring) => ring.id === parsed?.ring) ? parsed.ring : fallback.ring,
          attention: parsed?.attention !== false,
        };
      } catch {
        return fallback;
      }
    }

    let sound = loadSound();
    let audio;

    function saveSound(next) {
      sound = { ...sound, ...next };
      try {
        window.localStorage.setItem(RING_STORE, JSON.stringify(sound));
      } catch {
        // A browser that refuses storage still keeps the choice for this page.
      }
      publishRevision();
    }

    /** Create or resume the shared context; browsers start it suspended. */
    function audioContext() {
      try {
        if (audio === undefined) {
          const Ctor = window.AudioContext ?? window.webkitAudioContext;
          if (Ctor === undefined) return undefined;
          audio = new Ctor();
        }
        if (audio.state === 'suspended') void audio.resume();
        return audio;
      } catch {
        return undefined;
      }
    }

    /** Play one ring by id, scheduling its phrase once per requested play. */
    function playRing(id, plays = 1) {
      const context = audioContext();
      if (context === undefined) return;
      const ring = RINGS.find((candidate) => candidate.id === id) ?? RINGS[0];
      let length = 0;
      for (const note of ring.notes) {
        if (note.at + note.dur > length) length = note.at + note.dur;
      }
      const gap = length + 0.28;
      const base = context.currentTime + 0.03;
      const count = Math.max(1, plays);
      for (let play = 0; play < count; play += 1) {
        const start = base + play * gap;
        for (const note of ring.notes) {
          try {
            const oscillator = context.createOscillator();
            const envelope = context.createGain();
            const at = start + note.at;
            oscillator.type = note.type ?? 'sine';
            oscillator.frequency.setValueAtTime(note.freq, at);
            envelope.gain.setValueAtTime(0.0001, at);
            envelope.gain.exponentialRampToValueAtTime(note.gain ?? 0.15, at + 0.015);
            envelope.gain.exponentialRampToValueAtTime(0.0001, at + note.dur);
            oscillator.connect(envelope);
            envelope.connect(context.destination);
            oscillator.start(at);
            oscillator.stop(at + note.dur + 0.02);
          } catch {
            // A browser that refuses scheduling must not break the reminder.
          }
        }
      }
    }

    /**
     * Fold every known Session into the complete Session that owns it.
     *
     * Membership reaches children discovered through a subagent catalog, so
     * their stops still light the conversation; only a root the catalog lists
     * becomes a reminder, because that is the row the user can open.
     */
    function completeSessions(list, statuses) {
      observeStops(statuses);
      const byId = typeof list?.byId === 'object' && list.byId !== null ? list.byId : {};
      const listed = new Set(Array.isArray(list?.ids) ? list.ids : []);
      const members = new Map();
      const remember = (id) => {
        const root = rootSessionOf(id, byId);
        const group = members.get(root);
        if (group === undefined) members.set(root, [id]);
        else group.push(id);
      };
      for (const id of Object.keys(byId)) remember(id);
      for (const id of statuses.keys()) {
        if (byId[id] === undefined) remember(id);
      }
      const byRoot = new Map();
      for (const [root, group] of members) {
        if (!listed.has(root)) continue;
        const summary = byId[root];
        if (summary === undefined || summary.blank === true) continue;
        byRoot.set(root, completeSessionFacts(root, group, summary, byId, statuses));
      }
      for (const root of lastActiveOf.keys()) {
        if (!byRoot.has(root)) lastActiveOf.delete(root);
      }
      for (const [root, facts] of byRoot) {
        const previous = lastActiveOf.get(root);
        lastActiveOf.set(root, facts.active);
        if (previous === true && !facts.active) pendingFinishes += 1;
      }
      for (const root of lastPendingOf.keys()) {
        if (!byRoot.has(root)) lastPendingOf.delete(root);
      }
      for (const [root, facts] of byRoot) {
        const key = facts.pending === undefined ? undefined : pendingKeyOf(facts.pending);
        const previous = lastPendingOf.get(root);
        const known = lastPendingOf.has(root);
        lastPendingOf.set(root, key);
        if (known && key !== undefined && previous !== key) pendingAlerts += 1;
      }
      return { byId, byRoot };
    }

    /**
     * One complete Session's reminder facts: its own row's identity and time,
     * its lineage's pending request, activity folded from every member, and the
     * newest stop shown anywhere in the conversation.
     */
    function completeSessionFacts(root, members, summary, byId, statuses) {
      let updatedAt = typeof summary.updatedAt === 'number' ? summary.updatedAt : 0;
      let active = false;
      let activeChildren = 0;
      let memberStopTick = 0;
      let pending;
      let pendingRank = -1;
      for (const id of members) {
        const isRoot = id === root;
        const row = byId[id];
        if (row !== undefined && typeof row.updatedAt === 'number' && row.updatedAt > updatedAt) {
          updatedAt = row.updatedAt;
        }
        const tick = stopTickOf.get(id) ?? 0;
        if (tick > memberStopTick) memberStopTick = tick;
        const status = statuses.get(id);
        if (status === undefined) continue;
        const memberActive = isActive(status);
        if (memberActive) {
          active = true;
          if (!isRoot) activeChildren += 1;
        }
        const interaction = status.pendingInteraction;
        if (interaction !== undefined) {
          const rank = pendingWeight(interaction.kind) * 2 + (isRoot ? 1 : 0);
          if (rank > pendingRank) {
            pendingRank = rank;
            pending = interaction;
          }
        }
      }
      return {
        id: root,
        title: typeof summary.displayTitle === 'string' && summary.displayTitle.length > 0 ? summary.displayTitle : root,
        cwd: summary.cwd,
        updatedAt,
        active,
        activeChildren,
        memberStopTick,
        pending,
      };
    }

    /**
     * Reminder state for one conversation.
     *
     * Only clearing the row in the Finished group acknowledges a stop; being on
     * screen does not, so a conversation that finishes while the user is in
     * another app keeps its green count until they clear it there.
     */
    function conversationState(facts) {
      const finished = !facts.active
        && facts.memberStopTick > (seenTickOf.get(facts.id) ?? 0);
      return {
        ...facts,
        finished,
        status: {
          running: facts.active,
          pendingInteraction: facts.pending,
          completionUnread: finished,
        },
      };
    }

    /** Split complete Sessions into the waiting, running and finished groups. */
    function reminderGroups(list, statuses) {
      const { byRoot } = completeSessions(list, statuses);
      const waiting = [];
      const running = [];
      const finished = [];
      for (const facts of byRoot.values()) {
        const row = conversationState(facts);
        if (row.pending !== undefined) waiting.push(row);
        else if (isActive(row.status)) running.push(row);
        else if (row.finished) finished.push(row);
      }
      const newestFirst = (left, right) => right.updatedAt - left.updatedAt;
      waiting.sort(newestFirst);
      running.sort(newestFirst);
      finished.sort(newestFirst);
      return { waiting, running, finished };
    }

    function Chevron() {
      return h(
        'svg',
        {
          className: 'smr-chevron',
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M6 3.5 10.5 8 6 12.5',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function ReminderRow({ row, grouped, t, openSession, now }) {
      const presentation = statusPresentation(row.status, t);
      const meta = [presentation.label];
      const folder = folderName(row.cwd);
      if (folder.length > 0) meta.push(folder);
      if (row.activeChildren > 0) meta.push(t('subagents', { n: row.activeChildren }));
      const time = relativeTime(t, row.updatedAt, now);
      if (time.length > 0) meta.push(time);
      return h(
        'button',
        {
          type: 'button',
          className: 'smr-row',
          title: typeof row.cwd === 'string' ? row.cwd : undefined,
          'aria-label': t('rowOpen', { title: row.title }),
          onClick: () => {
            if (grouped === 'finished') acknowledge(row);
            openSession(row.id);
          },
        },
        h('span', { className: 'smr-dot', 'data-tone': presentation.tone, 'aria-hidden': 'true' }),
        h(
          'span',
          { className: 'smr-body' },
          h('span', { className: 'smr-rowTitle' }, row.title),
          h('span', { className: 'smr-rowMeta' }, meta.join(' · ')),
        ),
        Chevron(),
      );
    }

    /** Play mark: a Session is running. */
    function MarkRunning() {
      return h(
        'svg',
        { width: 10, height: 10, viewBox: '0 0 10 10', 'aria-hidden': 'true', focusable: 'false' },
        h('path', { d: 'M3 1.9 8.2 5 3 8.1Z', fill: 'currentColor' }),
      );
    }

    /** Check mark: a Session finished and still awaits review. */
    function MarkFinished() {
      return h(
        'svg',
        { width: 10, height: 10, viewBox: '0 0 10 10', 'aria-hidden': 'true', focusable: 'false' },
        h('path', {
          d: 'm1.8 5.2 2.1 2.1 4.3-4.6',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    /** Exclamation mark: something needs the user. */
    function MarkAttention() {
      return h(
        'svg',
        { width: 10, height: 10, viewBox: '0 0 10 10', 'aria-hidden': 'true', focusable: 'false' },
        h('path', {
          d: 'M5 1.7 9 8.3H1Z',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M5 4.1v2', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }),
        h('path', { d: 'M5 7.1v.6', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }),
      );
    }

    function ReminderGroup({ kind, heading, count, rows, emptyText, t, openSession, now }) {
      return h(
        'section',
        { className: 'smr-group', 'aria-label': heading },
        h(
          'div',
          { className: 'smr-groupHead' },
          h(
            'h2',
            { className: 'smr-groupTitle' },
            h('span', { className: 'smr-groupMark', 'data-kind': kind },
              kind === 'waiting' ? MarkAttention() : kind === 'running' ? MarkRunning() : MarkFinished()),
            heading,
          ),
          count > 0 ? h('span', { className: 'smr-count' }, String(count)) : null,
        ),
        rows.length > 0
          ? h(
              'div',
              { className: 'smr-list' },
              rows.map((row) => h(ReminderRow, { key: row.id, row, grouped: kind, t, openSession, now })),
            )
          : h('div', { className: 'smr-empty' }, emptyText),
      );
    }

    /** The reminder-sound row: a master switch, a ring choice, the attention switch, and a preview. */
    function SoundSettings({ t }) {
      const revision = useRevision();
      void revision;
      const enabled = sound.on;
      const ringId = sound.ring;
      const attention = sound.attention !== false;
      return h(
        'section',
        { className: 'smr-sound', 'aria-label': t('soundTitle') },
        h('h2', { className: 'smr-soundTitle' }, t('soundTitle')),
        h(
          'div',
          { className: 'smr-soundRow' },
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'smr-switch',
              'aria-checked': enabled ? 'true' : 'false',
              'data-on': enabled ? '1' : undefined,
              onClick: () => {
                saveSound({ on: !enabled });
                if (!enabled) playRing(ringId);
              },
            },
            h('span', { className: 'smr-switchTrack', 'aria-hidden': 'true' }, h('span', { className: 'smr-switchKnob' })),
            h('span', null, enabled ? t('soundOn') : t('soundOff')),
          ),
        ),
        h(
          'div',
          { className: 'smr-soundRow' },
          h('span', { className: 'smr-soundLabel' }, t('soundRing')),
          h(
            'select',
            {
              className: 'smr-select',
              value: ringId,
              'aria-label': t('soundRing'),
              onChange: (event) => {
                const next = event.target.value;
                saveSound({ ring: next });
                playRing(next);
              },
            },
            RINGS.map((ring) => h('option', { key: ring.id, value: ring.id }, t(ring.label))),
          ),
          h(
            'button',
            { type: 'button', className: 'smr-preview', onClick: () => playRing(ringId) },
            t('soundPreview'),
          ),
        ),
        h(
          'div',
          { className: 'smr-soundRow' },
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'smr-switch',
              'aria-checked': attention ? 'true' : 'false',
              'data-on': attention ? '1' : undefined,
              onClick: () => saveSound({ attention: !attention }),
            },
            h('span', { className: 'smr-switchTrack', 'aria-hidden': 'true' }, h('span', { className: 'smr-switchKnob' })),
            h('span', null, t('soundAttention')),
          ),
        ),
        h('p', { className: 'smr-soundHint' }, t('soundHint')),
      );
    }

    /** The sidebar panel page: what needs the user first, then running, then finished. */
    function ReminderPage(props) {
      const { t, openSession } = props;
      const useList = typeof props.useSessions === 'function' ? props.useSessions : useEmptySessions;
      const useStatus = typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useEmptyStatus;
      const list = useList((state) => state);
      const statuses = useStatus((snapshot) => snapshot);
      const revision = useRevision();
      const [now, setNow] = React.useState(() => Date.now());

      React.useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30000);
        return () => window.clearInterval(timer);
      }, []);

      const groups = React.useMemo(() => reminderGroups(list, statuses), [list, statuses, revision]);
      const waiting = groups.waiting;
      const running = groups.running;
      const finished = groups.finished;
      const loading = list.phase !== 'ready' && waiting.length === 0 && running.length === 0 && finished.length === 0;
      const hasRows = waiting.length + running.length + finished.length > 0;
      const body = loading
        ? h('div', { className: 'smr-loading' }, t('loading'))
        : hasRows
          ? [
              waiting.length > 0
                ? h(ReminderGroup, {
                    key: 'waiting',
                    kind: 'waiting',
                    heading: t('groupAttention'),
                    count: waiting.length,
                    rows: waiting,
                    emptyText: t('emptyAttention'),
                    t,
                    openSession,
                    now,
                  })
                : null,
              h(ReminderGroup, {
                key: 'running',
                kind: 'running',
                heading: t('groupActive'),
                count: running.length,
                rows: running,
                emptyText: t('emptyActive'),
                t,
                openSession,
                now,
              }),
              h(ReminderGroup, {
                key: 'finished',
                kind: 'finished',
                heading: t('groupCompleted'),
                count: finished.length,
                rows: finished,
                emptyText: t('emptyCompleted'),
                t,
                openSession,
                now,
              }),
              h('p', { key: 'hint', className: 'smr-hint' }, t('hint')),
            ].filter(Boolean)
          : h('div', { className: 'smr-empty smr-emptyTop' }, t('emptyHint'));

      return h(
        'section',
        { className: 'smr-page', 'aria-label': t('title') },
        h(
          'div',
          { className: 'smr-scroll' },
          h(
            'div',
            { className: 'smr-content' },
            h(
              'header',
              { className: 'smr-heading' },
              h('h1', null, t('title')),
              hasRows
                ? h(
                    'div',
                    { className: 'smr-stats' },
                    waiting.length > 0
                      ? h(
                          'span',
                          { className: 'smr-stat' },
                          h('span', { className: 'smr-statMark', 'data-kind': 'waiting' }, MarkAttention()),
                          t('statAttention', { n: waiting.length }),
                        )
                      : null,
                    h(
                      'span',
                      { className: 'smr-stat' },
                      h('span', { className: 'smr-statMark', 'data-kind': 'running' }, MarkRunning()),
                      t('statRunning', { n: running.length }),
                    ),
                    h(
                      'span',
                      { className: 'smr-stat' },
                      h('span', { className: 'smr-statMark', 'data-kind': 'finished' }, MarkFinished()),
                      t('statFinished', { n: finished.length }),
                    ),
                  )
                : h('p', { className: 'smr-subtitle' }, t('subtitleClear')),
            ),
            body,
            h(SoundSettings, { key: 'sound', t }),
          ),
        ),
      );
    }

    /** The sidebar bell: native panel row owns the click; this is its glyph. */
    function ReminderIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 18;
      const useList = typeof props.useSessions === 'function' ? props.useSessions : useEmptySessions;
      const useStatus = typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useEmptyStatus;
      const list = useList((state) => state);
      const statuses = useStatus((snapshot) => snapshot);
      const revision = useRevision();
      const groups = React.useMemo(() => reminderGroups(list, statuses), [list, statuses, revision]);
      const waiting = groups.waiting.length;
      const active = groups.running.length;
      const completed = groups.finished.length;

      // One chime per batch, never for the baseline this page opened on.
      React.useEffect(() => {
        ringReminders();
      }, [list, statuses, revision]);
      const badges = [];
      if (waiting > 0) {
        badges.push(
          h(
            'span',
            { key: 'waiting', className: 'smr-badge', 'data-kind': 'waiting' },
            waiting > 9 ? '9+' : String(waiting),
          ),
        );
      }
      if (active > 0) {
        badges.push(
          h(
            'span',
            { key: 'running', className: 'smr-badge', 'data-kind': 'running' },
            active > 9 ? '9+' : String(active),
          ),
        );
      }
      if (completed > 0) {
        badges.push(
          h(
            'span',
            { key: 'finished', className: 'smr-badge', 'data-kind': 'finished' },
            completed > 9 ? '9+' : String(completed),
          ),
        );
      }
      return h(
        'span',
        {
          className: 'smr-glyph',
          style: { width: size, height: size },
          'aria-hidden': 'true',
          'data-solo': completed > 0 && active === 0 ? 'finished' : undefined,
        },
        h(
          'svg',
          { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', focusable: 'false' },
          h('path', {
            d: 'M8 2.1a3.8 3.8 0 0 0-3.8 3.8v2.2L3 10.4c-.3.5.1 1.1.7 1.1h8.6c.6 0 1-.6.7-1.1l-1.2-2.3V5.9A3.8 3.8 0 0 0 8 2.1Z',
            stroke: 'currentColor',
            strokeWidth: 1.2,
            strokeLinejoin: 'round',
          }),
          h('path', {
            d: 'M6.5 12.4a1.55 1.55 0 0 0 3 0',
            stroke: 'currentColor',
            strokeWidth: 1.2,
            strokeLinecap: 'round',
          }),
        ),
        badges,
      );
    }

    const WORKSPACE_ROW = '[data-row-key^="workspace:"]';
    const BADGE_CLUSTER = 'smr-wsBadges';

    /**
     * Aggregate one Workspace's complete Sessions into its three counts.
     *
     * Counts follow the same fold as the sidebar bell and the reminder page:
     * waiting (needs the user), running, and the finished group belong to the
     * conversation, a Workspace's subagent children never add a second count,
     * and green stays until the conversation is opened. Archived Sessions stay
     * out, so a count never disagrees with the tree the user can see.
     */
    function workspaceCounts(items, list, statuses, archivedIds) {
      const archived = new Set(Array.isArray(archivedIds) ? archivedIds : []);
      const counts = new Map();
      if (!Array.isArray(items)) return counts;
      const { byId, byRoot } = completeSessions(list, statuses);
      for (const workspace of items) {
        const sessionIds = Array.isArray(workspace.sessionIds) ? workspace.sessionIds : [];
        const seen = new Set();
        let waiting = 0;
        let running = 0;
        let finished = 0;
        for (const id of sessionIds) {
          const root = rootSessionOf(id, byId);
          if (seen.has(root) || archived.has(root)) continue;
          seen.add(root);
          const facts = byRoot.get(root);
          if (facts === undefined) continue;
          const state = conversationState(facts);
          if (state.status.pendingInteraction !== undefined) waiting += 1;
          else if (isActive(state.status)) running += 1;
          else if (state.finished) finished += 1;
        }
        if (waiting > 0 || running > 0 || finished > 0) {
          counts.set(String(workspace.workspaceId), { waiting, running, finished });
        }
      }
      return counts;
    }

    /** The badges one Workspace row carries, in display order. */
    function badgeModel(counts, t) {
      const model = [];
      if (counts.waiting > 0) {
        model.push({ kind: 'waiting', n: counts.waiting, label: t('folderWaiting', { n: counts.waiting }) });
      }
      if (counts.running > 0) {
        model.push({ kind: 'running', n: counts.running, label: t('folderRunning', { n: counts.running }) });
      }
      if (counts.finished > 0) {
        model.push({ kind: 'finished', n: counts.finished, label: t('folderCompleted', { n: counts.finished }) });
      }
      return model;
    }

    /** Repaint one cluster, touching the DOM only when its badges really change. */
    function paintCluster(cluster, model) {
      const signature = model.map((badge) => `${badge.kind}:${badge.n}`).join('|');
      if (cluster.dataset.signature === signature) return;
      cluster.dataset.signature = signature;
      cluster.setAttribute('aria-label', model.map((badge) => badge.label).join(' · '));
      cluster.replaceChildren(
        ...model.map((badge) => {
          const element = document.createElement('span');
          element.className = 'smr-wsBadge';
          element.dataset.kind = badge.kind;
          element.textContent = badge.n > 9 ? '9+' : String(badge.n);
          return element;
        }),
      );
    }

    /** The cluster this row already carries, if any (React itself never adds one). */
    function clusterOf(row) {
      for (const child of row.children) {
        if (child.dataset !== undefined && child.dataset.smrBadges === '1') return child;
      }
      return undefined;
    }

    /**
     * Paint every rendered Workspace row's badges.
     *
     * The browsing region ships no Workspace-row seat, so the row element is
     * decorated directly. The cluster is appended AFTER the row's own children —
     * never between them — so React's reconciliation of its four children stays
     * untouched; absolute positioning puts it over the inline-end corner that
     * the row's own hover actions claim.
     */
    function syncWorkspaceBadges(counts, t) {
      for (const row of document.querySelectorAll(WORKSPACE_ROW)) {
        const key = row.getAttribute('data-row-key') ?? '';
        const count = counts.get(key.slice('workspace:'.length));
        const existing = clusterOf(row);
        if (count === undefined) {
          if (existing !== undefined) existing.remove();
          continue;
        }
        let cluster = existing;
        if (cluster === undefined) {
          cluster = document.createElement('span');
          cluster.className = BADGE_CLUSTER;
          cluster.dataset.smrBadges = '1';
          cluster.setAttribute('role', 'img');
          row.appendChild(cluster);
        }
        paintCluster(cluster, badgeModel(count, t));
      }
    }

    /**
     * Headless sidebar-foot occupant: keeps the Workspace rows' badges in step.
     *
     * It renders nothing. The counts arrive through the standard `useWorkspaces`
     * and `useSessionStatus` hooks; the row set changes with folding, grouping
     * mode and the browsing region's own re-renders, so a filtered
     * MutationObserver re-runs the paint instead of guessing those edges.
     */
    function WorkspaceBadgeSync(props) {
      const useWorkspaces = typeof props.useWorkspaces === 'function' ? props.useWorkspaces : useEmptySnapshot;
      const useList = typeof props.useSessions === 'function' ? props.useSessions : useEmptySessions;
      const useStatus = typeof props.useSessionStatus === 'function' ? props.useSessionStatus : useEmptyStatus;
      const snapshot = useWorkspaces((state) => state);
      const list = useList((state) => state);
      const statuses = useStatus((state) => state);
      const t = props.t;
      const revision = useRevision();
      const counts = React.useMemo(
        () => workspaceCounts(snapshot?.items, list, statuses, snapshot?.archivedSessionIds),
        [snapshot, list, statuses, revision],
      );

      const paint = React.useRef(() => {});
      paint.current = () => syncWorkspaceBadges(counts, t);

      // Repaint on every counts change; the observer below outlives them.
      React.useEffect(() => {
        paint.current();
      }, [counts, t]);

      React.useEffect(() => {
        paint.current();
        let frame = 0;
        const schedule = () => {
          if (frame !== 0) return;
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            paint.current();
          });
        };
        const observer = new MutationObserver((records) => {
          for (const record of records) {
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
              if (node.nodeType !== 1) continue;
              if (node.matches(WORKSPACE_ROW) || node.querySelector(WORKSPACE_ROW) !== null) {
                schedule();
                return;
              }
            }
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        return () => {
          observer.disconnect();
          if (frame !== 0) window.cancelAnimationFrame(frame);
          for (const cluster of document.querySelectorAll(`.${BADGE_CLUSTER}`)) cluster.remove();
        };
      }, []);

      return null;
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);

        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'session-reminder: dictionaries');

        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.pluginCss = STYLE_KEY;
          tag.textContent = CSS;
          document.head.appendChild(tag);
          return () => {
            tag.remove();
          };
        }, 'session-reminder: styles');

        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: PANEL_ID,
              locale: NS,
              inject: () => ({
                openSession: (sessionId) => {
                  ctx.get('uiWorkspace')?.openSession(sessionId);
                },
              }),
            },
            ReminderPage,
          ),
        );

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 20,
              locale: NS,
              label: () => t('panel'),
            },
            ReminderIcon,
          ),
        );

        // Browsers create an AudioContext suspended until the first gesture:
        // unlock it there so a later finish can ring while the user is elsewhere.
        ctx.effect(() => {
          const unlock = () => {
            audioContext();
          };
          document.addEventListener('pointerdown', unlock, { once: true });
          document.addEventListener('keydown', unlock, { once: true });
          return () => {
            document.removeEventListener('pointerdown', unlock);
            document.removeEventListener('keydown', unlock);
          };
        }, 'session-reminder: audio unlock');

        // Headless: no pixels of its own, it only decorates the Workspace rows.
        ctx.slots.inject('sidebar.footer.action', () =>
          ctx.slots.register(
            {
              name: 'sidebar.footer.action',
              id: 'session-reminder.workspace-badges',
              order: 90,
              locale: NS,
            },
            WorkspaceBadgeSync,
          ),
        );
      },
    };
  },
});
