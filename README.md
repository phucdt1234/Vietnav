# VietNav Quick App (RPK)

[English](#english) | [Tiếng Việt](#tieng-viet)

Turn-by-turn navigation, speed gauge, and road hazard Quick App (v1.3.0) for Xiaomi Vela wearables, supporting Waze ([Waze Mod](https://wazemod.io.vn/)) and Google Maps via [VietNav Companion](https://github.com/phucdt1234/Vietnav-companion-app) (v1.1.0).

---

<a id="english"></a>
## English

### Supported Wearables

| Device | Display & Layout | Package Artifact | Status |
| --- | --- | --- | --- |
| Xiaomi Smart Band 10 | 212x520 OLED (`designWidth: 106`) | `dist/VietNav-Band10-1.3.0.rpk` | Stable |
| Xiaomi Watch S4 (Beta) | 466x466 circular OLED (`designWidth: 466`) | `dist/VietNav-WatchS4-Beta-1.3.0.rpk` | Beta: verified on the 466x466 Xiaomi Vela emulator (`xiaomi_watch`, `vela-miwear-watch-5.0`); pending physical Watch S4 hardware verification |

### Key Features (RPK v1.3.0 + Companion v1.1.0)

- **Xiaomi Smart Band 10 layout**: Direction arrows, street name, segmented speed gauge and speed limit sign, camera and hazard pins, ETA with remaining trip distance (`rem`), and compact average speed zone readout (`avg`) when active.
- **Xiaomi Watch S4 Beta circular cockpit**: Single-screen round layout kept inside the circular bezel safe area, adding a secondary turn badge (`then`), up to 5 lane guidance pills, an average speed zone banner, combined speed gauge / speed limit / alert pin telemetry, ETA with remaining distance, minimal high-contrast mode, and a circular settings list.
- **BLE Protocol v4 capability negotiation**: Sends handshake (`__hs__`, `version: 4`, `dev: "band10"` or `"watchs4"`) so VietNav Companion v1.1.0 tailors payloads per wearable and keeps bidirectional settings (`__cfg__`) synchronized.
- **Smart haptics**:
  - Turn approach haptics (smart, long, double, or off).
  - Two-tier camera and police alert haptics (`camVib`): single short pulse on entry at 500 m or closer, strong double pulse at 150 m or closer.
  - Overspeed alert haptics (`overVib`): triggers when speed exceeds the limit by more than 5 km/h, with cooldown and hysteresis reset.
- **Paired with VietNav Companion v1.1.0**: Jetpack Compose Material 3 phone UI (3 tabs, Dynamic Color Light/Dark, wearable device picker, Live Payload Preview, Raw Notification Inspector with one-tap Copy log), direct Waze Mod Binder API (lanes, `then_turn`, remaining km, average speed zones, free-roam alerts), and Google Maps notification + bitmap turn-arrow fallback.

### Installation & Usage

1. Install the `.rpk` matching your wearable (`VietNav-Band10-1.3.0.rpk` or `VietNav-WatchS4-Beta-1.3.0.rpk`) using **Notify for Xiaomi** or **AstroBox**.
2. Install [VietNav Companion](https://github.com/phucdt1234/Vietnav-companion-app) (v1.1.0) on your Android phone.
3. Sync your wearable with **Mi Fitness** first, then open VietNav Companion. Keep both Mi Fitness and VietNav Companion running in the background.
4. Select your navigation source inside VietNav Companion:
   - **Waze Mod**: Open Waze Mod first, select **Auto** or **Waze Mod**, and accept the consent dialog inside Waze Mod.
   - **Google Maps**: Grant Notification Access to VietNav Companion when prompted on the Dashboard (or via Android Notification Access settings), then choose **Auto** or **Google Maps**.
5. On the wearable, double-tap the navigation screen to open Settings (`/pages/detail`) and swipe right to exit.

### Build Instructions

#### Requirements

- Node.js 20
- Install dependencies with `npm ci`

#### Signing Certificates

The `sign/` directory is gitignored and holds the QuickApp signing keypairs:

- Debug builds: `sign/debug/certificate.pem` and `sign/debug/private.pem`
- Release builds: `sign/release/certificate.pem` and `sign/release/private.pem`

For local debug builds, generate an ephemeral self-signed RSA 2048 certificate if `sign/debug/` is empty:

```bash
mkdir -p sign/debug
openssl req -newkey rsa:2048 -nodes \
  -keyout sign/debug/private.pem \
  -x509 -days 365 \
  -out sign/debug/certificate.pem \
  -subj "/CN=VietNav Debug/O=VietNav/C=VN"
```

#### Build Commands

| Command | Output |
| --- | --- |
| `npm run build:band10` | `dist/VietNav-Band10-1.3.0.debug.rpk` |
| `npm run release:band10` | `dist/VietNav-Band10-1.3.0.rpk` |
| `npm run build:watchs4` | `dist/VietNav-WatchS4-Beta-1.3.0.debug.rpk` |
| `npm run release:watchs4` | `dist/VietNav-WatchS4-Beta-1.3.0.rpk` |
| `npm run build:all` | Debug RPKs for both Band 10 and Watch S4 Beta |
| `npm run release:all` | Release RPKs for both Band 10 and Watch S4 Beta |

### License & Third-Party Notices

- VietNav Quick App source code is licensed under the [MIT License](LICENSE).
- Xiaomi Vela QuickApp / `aiot-toolkit` notices, road/hazard iconography attribution, and trademark non-affiliation disclaimers are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<a id="tieng-viet"></a>
## Tiếng Việt

Ứng dụng dẫn đường, đồng hồ tốc độ và cảnh báo giao thông Quick App (v1.3.0) cho thiết bị đeo chạy Xiaomi Vela, hỗ trợ Waze ([Waze Mod](https://wazemod.io.vn/)) và Google Maps thông qua [VietNav Companion](https://github.com/phucdt1234/Vietnav-companion-app) (v1.1.0).

### Thiết bị hỗ trợ

| Thiết bị | Màn hình & bố cục | Tệp gói RPK | Trạng thái |
| --- | --- | --- | --- |
| Xiaomi Smart Band 10 | 212x520 OLED (`designWidth: 106`) | `dist/VietNav-Band10-1.3.0.rpk` | Ổn định |
| Xiaomi Watch S4 (Beta) | 466x466 OLED tròn (`designWidth: 466`) | `dist/VietNav-WatchS4-Beta-1.3.0.rpk` | Beta: đã kiểm thử trên trình giả lập Xiaomi Vela 466x466 (`xiaomi_watch`, `vela-miwear-watch-5.0`); đang chờ xác minh trên phần cứng Watch S4 thực tế |

### Tính năng chính (RPK v1.3.0 + Companion v1.1.0)

- **Bố cục Xiaomi Smart Band 10**: Mũi tên rẽ, tên đường, đồng hồ tốc độ phân đoạn kèm biển giới hạn tốc độ, biểu tượng camera/nguy hiểm, ETA kèm quãng đường còn lại (`rem`) và thông tin vùng tốc độ trung bình (`avg`).
- **Khoang lái tròn Xiaomi Watch S4 Beta**: Thiết kế màn hình tròn nằm gọn trong vùng an toàn tránh cắt viền, bổ sung hướng rẽ tiếp theo (`then`), tối đa 5 làn đường dẫn hướng, thanh cảnh báo vùng tốc độ trung bình, cụm đo tốc độ / giới hạn / cảnh báo, ETA kèm quãng đường còn lại, chế độ tương phản tối giản và trang cài đặt tối ưu cho mặt tròn.
- **Thương lượng BLE Protocol v4**: Thiết bị đeo gửi gói bắt tay (`__hs__`, `version: 4`, `dev: "band10"` hoặc `"watchs4"`) để VietNav Companion v1.1.0 gửi đúng trường dữ liệu theo thiết bị và đồng bộ cài đặt hai chiều (`__cfg__`).
- **Rung cảnh báo thông minh**:
  - Rung nhắc trước điểm rẽ (thông minh, dài, kép hoặc tắt).
  - Rung cảnh báo camera và CSGT hai mức (`camVib`): rung ngắn 1 lần khi vào phạm vi từ 500 m trở xuống, rung kép mạnh khi còn từ 150 m trở xuống.
  - Rung quá tốc độ (`overVib`): kích hoạt khi tốc độ vượt quá giới hạn hơn 5 km/h, có thời gian nghỉ và ngưỡng đặt lại để tránh rung liên tục.
- **Hoạt động cùng VietNav Companion v1.1.0**: Giao diện điện thoại Jetpack Compose Material 3 (3 tab, Sáng/Tối Dynamic Color, bộ chọn thiết bị đeo, Xem trước trực tiếp, Trình soi thông báo gốc Google Maps kèm nút Copy log), Waze Mod Binder API (làn đường, `then_turn`, km còn lại, vùng tốc độ trung bình, cảnh báo free-roam) và dự phòng phân loại mũi tên bitmap cho Google Maps.

### Hướng dẫn cài đặt và sử dụng

1. Dùng **Notify for Xiaomi** hoặc **AstroBox** để cài tệp `.rpk` đúng với thiết bị (`VietNav-Band10-1.3.0.rpk` hoặc `VietNav-WatchS4-Beta-1.3.0.rpk`).
2. Cài đặt [VietNav Companion](https://github.com/phucdt1234/Vietnav-companion-app) (v1.1.0) trên điện thoại Android.
3. Đồng bộ thiết bị đeo với **Mi Fitness** trước, sau đó mở VietNav Companion. Giữ cả Mi Fitness và VietNav Companion chạy nền.
4. Chọn nguồn dẫn đường trong VietNav Companion:
   - **Waze Mod**: Mở Waze Mod trước, chọn nguồn **Auto** hoặc **Waze Mod**, sau đó xác nhận cấp quyền khi Waze Mod hỏi.
   - **Google Maps**: Cấp quyền Truy cập thông báo cho VietNav Companion khi được nhắc trên tab Điều khiển (hoặc trong Cài đặt Android), rồi chọn **Auto** hoặc **Google Maps**.
5. Trên thiết bị đeo, chạm đúp vào màn hình dẫn đường để mở Cài đặt (`/pages/detail`), vuốt sang phải để thoát.

### Hướng dẫn biên dịch (Build)

#### Yêu cầu môi trường

- Node.js 20
- Cài thư viện bằng lệnh `npm ci`

#### Chứng chỉ ký RPK

Thư mục `sign/` được bỏ qua trong Git và chứa cặp khóa ký QuickApp:

- Bản debug: `sign/debug/certificate.pem` và `sign/debug/private.pem`
- Bản release: `sign/release/certificate.pem` và `sign/release/private.pem`

Để biên dịch bản debug cục bộ khi chưa có khóa trong `sign/debug/`, có thể tạo chứng chỉ tự ký RSA 2048 tạm bằng lệnh `openssl` ở mục tiếng Anh phía trên.

#### Các lệnh biên dịch

```bash
npm run build:band10     # Bản debug cho Xiaomi Smart Band 10
npm run release:band10   # Bản release cho Xiaomi Smart Band 10
npm run build:watchs4    # Bản debug cho Xiaomi Watch S4 Beta
npm run release:watchs4  # Bản release cho Xiaomi Watch S4 Beta
npm run build:all        # Bản debug cho cả 2 thiết bị
npm run release:all      # Bản release cho cả 2 thiết bị
```

### Giấy phép và thông báo bên thứ ba

- Mã nguồn VietNav Quick App được phát hành theo [Giấy phép MIT](LICENSE).
- Thông tin về Xiaomi Vela QuickApp / `aiot-toolkit`, biểu tượng cảnh báo giao thông và tuyên bố không liên kết thương hiệu nằm trong [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
