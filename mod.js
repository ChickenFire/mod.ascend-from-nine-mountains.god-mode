/*
 * god-mode 1.1.0 — mod bất tử cho Ascend From Nine Mountains.
 * Viết tay bằng JS thuần (không cần Node/esbuild). Dùng API chính thức window.modAPI.
 *
 * Cơ chế:
 *  1) onCalculateDamage  -> mọi sát thương lên entity 'Player' bị đặt về 0.
 *  2) onCombatRoundStart / RoundEnd / BeforeStep / AfterStep
 *     -> lưới an toàn: nếu HP trong trận < maxhp thì đặt lại = maxhp.
 *
 * Công tắc (mới ở 1.1.0):
 *  - Phím tắt F9 (đổi được trong Settings > Controls, mục "God Mode") bật/tắt, có thông báo toast.
 *  - Nút bật/tắt trong hộp thoại Options của mod (biểu tượng bánh răng ở tab Mods).
 *  - Trạng thái lưu bằng global flag `godMode_enabled` (1 = bật, 0 = tắt), giữ giữa các lần chạy và mọi save.
 *    Mặc định BẬT khi chưa có flag.
 *
 * Không thêm item, không đổi save. Gỡ mod = xoá/unsubscribe rồi khởi động lại game.
 */
(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') module.exports = factory();
  else root.AFNMMod = factory();
})(this, function () {
  'use strict';

  var TAG = '[god-mode]';
  var FLAG = 'godMode_enabled';
  var ACTION = 'godMode.toggle';
  var enabled = true;

  function log() {
    try { console.log.apply(console, [TAG].concat([].slice.call(arguments))); } catch (e) {}
  }

  var api = window.modAPI;

  // ---- Trạng thái + lưu trữ ----
  function loadState() {
    try {
      var flags = api && api.actions && api.actions.getGlobalFlags ? api.actions.getGlobalFlags() : null;
      if (flags && typeof flags[FLAG] === 'number') enabled = flags[FLAG] !== 0;
    } catch (e) { log('đọc flag lỗi:', e && e.message); }
  }

  function saveState() {
    try { if (api.actions && api.actions.setGlobalFlag) api.actions.setGlobalFlag(FLAG, enabled ? 1 : 0); }
    catch (e) { log('ghi flag lỗi:', e && e.message); }
  }

  function toast(msg, style) {
    try {
      var fn = (api.utils && api.utils.showToast) || (api.actions && api.actions.showToast);
      if (fn) fn(msg, 2500, style || 'info');
    } catch (e) {}
  }

  function setEnabled(value, silent) {
    enabled = !!value;
    saveState();
    log(enabled ? 'BẬT' : 'TẮT');
    if (!silent) toast('God Mode: ' + (enabled ? 'ON' : 'OFF'), enabled ? 'success' : 'warning');
    return enabled;
  }

  // ---- Lưới an toàn: giữ HP đầy trong state chiến đấu ----
  function healPlayer(ctx) {
    try {
      if (!enabled || !ctx || !ctx.playerState || !ctx.playerState.stats) return null;
      var s = ctx.playerState.stats;
      if (typeof s.maxhp !== 'number' || typeof s.hp !== 'number') return null;
      if (s.hp >= s.maxhp) return null;
      var stats = Object.assign({}, s, { hp: s.maxhp });
      var playerState = Object.assign({}, ctx.playerState, { stats: stats });
      return Object.assign({}, ctx, { playerState: playerState });
    } catch (e) {
      log('healPlayer lỗi:', e && e.message);
      return null;
    }
  }

  // ---- Phím tắt ----
  function installKeybinding() {
    try {
      if (!api.actions || !api.actions.registerKeybinding) return;
      api.actions.registerKeybinding({
        action: ACTION,
        category: 'combat',
        displayName: 'God Mode: bật/tắt',
        description: 'Bật hoặc tắt bất tử trong chiến đấu (mod god-mode).',
        defaultKey: 'F9',
        allowRebind: true,
        modName: 'god-mode',
      });
      window.addEventListener('keydown', function (ev) {
        try {
          if (ev.repeat) return;
          var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.isContentEditable)) return;
          var kb = api.utils && api.utils.getRegisteredKeybindValue ? api.utils.getRegisteredKeybindValue(ACTION) : undefined;
          if (!kb) return;
          if (ev.code === kb.code && !!ev.ctrlKey === !!kb.ctrlKey && !!ev.altKey === !!kb.altKey && !!ev.shiftKey === !!kb.shiftKey) {
            ev.preventDefault();
            setEnabled(!enabled);
          }
        } catch (e) { log('keydown lỗi:', e && e.message); }
      });
    } catch (e) { log('đăng ký phím tắt lỗi:', e && e.message); }
  }

  // ---- Giao diện Options (nút bật/tắt) ----
  function installOptionsUI() {
    try {
      var R = window.React;
      if (!R || !api.actions || !api.actions.registerOptionsUI) return;
      api.actions.registerOptionsUI(function GodModeOptions(props) {
        var st = R.useState(enabled), on = st[0], setOn = st[1];
        var Button = props && props.api && props.api.components && props.api.components.GameButton;
        var label = 'God Mode: ' + (on ? 'ON (bấm để TẮT)' : 'OFF (bấm để BẬT)');
        var click = function () { setOn(setEnabled(!enabled, true)); };
        return R.createElement('div', { style: { padding: 8 } },
          R.createElement('p', null, 'Bất tử trong chiến đấu. Phím tắt mặc định: F9 (đổi trong Settings > Controls).'),
          Button
            ? R.createElement(Button, { onClick: click }, label)
            : R.createElement('button', { onClick: click }, label)
        );
      });
    } catch (e) { log('đăng ký Options UI lỗi:', e && e.message); }
  }

  if (!api || !api.hooks) {
    log('window.modAPI.hooks không tồn tại — mod không hoạt động.');
  } else {
    loadState();

    if (api.hooks.onCalculateDamage) {
      api.hooks.onCalculateDamage(function (attacker, defender, damage) {
        try {
          if (enabled && defender && defender.entityType === 'Player') return 0;
        } catch (e) {}
        return damage;
      });
    }

    if (api.hooks.onCombatRoundStart) api.hooks.onCombatRoundStart(healPlayer);
    // Hai hook theo bước nhận (step, ctx) nên phải bọc lại.
    if (api.hooks.onCombatBeforeStep) api.hooks.onCombatBeforeStep(function (step, ctx) { return healPlayer(ctx); });
    if (api.hooks.onCombatAfterStep) api.hooks.onCombatAfterStep(function (step, ctx) { return healPlayer(ctx); });
    if (api.hooks.onCombatRoundEnd) api.hooks.onCombatRoundEnd(healPlayer);

    installKeybinding();
    installOptionsUI();

    log('đã nạp 1.1.0: bất tử trong chiến đấu ' + (enabled ? 'BẬT' : 'TẮT') + '.');
  }

  return {
    getMetadata: function () {
      return {
        name: 'god-mode',
        version: '1.1.0',
        author: { name: 'ChickenFire' },
        description: 'Combat invincibility with an on/off toggle (hotkey F9 and mod options button).',
        gameVersion: '0.7.22-8d9c30e',
      };
    },
  };
});
