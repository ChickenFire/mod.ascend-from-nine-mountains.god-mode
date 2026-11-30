# God Mode — Ascend From Nine Mountains

**English** | [Tiếng Việt](#tiếng-việt)

Combat invincibility mod for *Ascend From Nine Mountains*, with an on/off toggle.
Tested on game 44.5.1 (afnm-types 0.7.22).

## Features
- Blocks **all damage dealt to you** in combat (`onCalculateDamage` returns 0 for the player).
- Safety net: if your in-combat HP is ever below max, it is set back to max at every combat step and round boundary.
- **On/off toggle**
  - Hotkey **F9** (rebind in *Settings → Controls → God Mode*). A toast shows `God Mode: ON/OFF`.
  - **Toggle button** in the mod's Options dialog (cog next to the mod in the *Mods* tab).
  - Your choice is remembered across sessions and saves (global flag `godMode_enabled`). Default: ON.
- Does **not** add items, change stats or modify your save file. Uses the official mod hooks only.

## Install
- **Steam Workshop:** subscribe, then restart the game.
- **Manual:** put `god-mode-1.1.0.zip` into the game's `mods/` folder and restart (mods are scanned at startup).

## Uninstall
Unsubscribe (or delete the zip from `mods/`), then restart the game.

## Notes
- While ON, combat logs no longer reflect a build's real strength. Turn it OFF (F9) when you want to test or tune a build.
- Only the player entity is protected; enemies and allies take damage normally.
- Self-inflicted damage to the player (e.g. HP-cost techniques) is also blocked.
- Plain hand-written JavaScript (UMD), no build step. The file `mod.js` is the whole mod.

## Changelog
- **1.1.0** — added on/off toggle (F9 hotkey + Options button, persisted).
- **1.0.0** — initial release.

---

## Tiếng Việt

Mod bất tử trong chiến đấu cho *Ascend From Nine Mountains*, có nút bật/tắt. Đã thử trên game 44.5.1.

### Tính năng
- Chặn **mọi sát thương lên bạn** trong chiến đấu.
- Lưới an toàn: nếu HP trong trận thấp hơn tối đa, mod đặt lại thành tối đa ở mỗi bước và mỗi vòng.
- **Bật/tắt**
  - Phím **F9** (đổi trong *Settings → Controls → God Mode*), có thông báo `God Mode: ON/OFF`.
  - **Nút bật/tắt** trong hộp thoại Options của mod (biểu tượng bánh răng ở tab *Mods*).
  - Lựa chọn được nhớ giữa các lần chạy và mọi save. Mặc định: BẬT.
- **Không** thêm vật phẩm, không đổi chỉ số, không sửa file save.

### Cài đặt
- **Steam Workshop:** đăng ký (subscribe) rồi khởi động lại game.
- **Thủ công:** chép `god-mode-1.1.0.zip` vào thư mục `mods/` của game rồi khởi động lại.

### Gỡ
Hủy đăng ký (hoặc xoá zip trong `mods/`) rồi khởi động lại game.

### Lưu ý
- Khi đang BẬT, log chiến đấu không phản ánh sức mạnh thật của build. Nhấn F9 để TẮT khi muốn thử hoặc chỉnh build.
- Chỉ bảo vệ người chơi; địch và đồng đội vẫn nhận sát thương bình thường.
- Sát thương tự gây ra cho người chơi (ví dụ kỹ năng trả HP) cũng bị chặn.
