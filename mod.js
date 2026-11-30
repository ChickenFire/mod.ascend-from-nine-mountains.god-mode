/*
 * god-mode — mod bất tử cho Ascend From Nine Mountains (hướng C: hook chiến đấu).
 * Viết tay bằng JS thuần (không cần Node/esbuild). Dùng API chính thức window.modAPI.hooks.
 *
 * Cơ chế:
 *  1) onCalculateDamage  -> mọi sát thương lên entity 'Player' bị đặt về 0.
 *  2) onCombatRoundStart / onCombatAfterStep / onCombatBeforeStep
 *     -> lưới an toàn: nếu HP trong trận < maxhp thì đặt lại = maxhp.
 *
 * Không thêm item, không đổi save. Gỡ mod = xoá file zip trong thư mục mods/ rồi khởi động lại game.
 */
(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') module.exports = factory();
  else root.AFNMMod = factory();
})(this, function () {
  'use strict';

  var TAG = '[god-mode]';
  var ENABLED = true;

  function log() {
    try { console.log.apply(console, [TAG].concat([].slice.call(arguments))); } catch (e) {}
  }

  // Giữ HP người chơi ở mức tối đa trong state chiến đấu. Trả về state mới (không mutate) hoặc null nếu không cần đổi.
  function healPlayer(ctx) {
    try {
      if (!ENABLED || !ctx || !ctx.playerState || !ctx.playerState.stats) return null;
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

  var api = window.modAPI;
  if (!api || !api.hooks) {
    log('window.modAPI.hooks không tồn tại — mod không hoạt động.');
  } else {
    // 1) Chặn sát thương lên người chơi.
    if (api.hooks.onCalculateDamage) {
      api.hooks.onCalculateDamage(function (attacker, defender, damage) {
        try {
          if (ENABLED && defender && defender.entityType === 'Player') return 0;
        } catch (e) {}
        return damage;
      });
    }

    // 2) Lưới an toàn: hồi đầy HP ở các mốc của vòng đấu.
    if (api.hooks.onCombatRoundStart) api.hooks.onCombatRoundStart(healPlayer);
    // Hai hook theo bước nhận (step, ctx) nên phải bọc lại.
    if (api.hooks.onCombatBeforeStep) api.hooks.onCombatBeforeStep(function (step, ctx) { return healPlayer(ctx); });
    if (api.hooks.onCombatAfterStep) api.hooks.onCombatAfterStep(function (step, ctx) { return healPlayer(ctx); });
    if (api.hooks.onCombatRoundEnd) api.hooks.onCombatRoundEnd(healPlayer);

    log('đã nạp: bất tử trong chiến đấu BẬT.');
  }

  return {
    getMetadata: function () {
      return {
        name: 'god-mode',
        version: '1.0.0',
        author: { name: 'Meo Con' },
        description: 'Bất tử trong chiến đấu: chặn mọi sát thương lên người chơi và giữ HP đầy.',
        gameVersion: '0.7.22-8d9c30e',
      };
    },
  };
});
