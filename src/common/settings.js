import storage from "@system.storage"
import brightness from "@system.brightness"

export const APP_VERSION = "1.3.0"

export const DEFAULT_SETTINGS = {
  highContrast: false,
  keepScreenOn: false,
  screenMode: "system",
  brightnessPercent: 70,
  vibrationIntensity: "medium",
  vibrationPattern: "smart",
  refreshMode: "realtime",
  navSource: "auto",
  speedSource: "waze",
  speedMode: "distance",
  gpsProfile: "balanced",
  speedProvider: "fused",
  autoExitMinutes: 10,
  speedo: true,
  speedoStyle: "smooth",
  showLimit: true,
  camLayout: "side",
  camAlert: true,
  camVib: true,
  overVib: true,
  lang: "en"
}

export const STR = {
  en: {
    settings: "Settings",
    back: "Back",
    groupDisplay: "DISPLAY",
    groupHaptic: "HAPTIC",
    groupSync: "SYNC",
    groupLang: "LANGUAGE",
    minimal: "Minimal mode",
    speedo: "Show speedo",
    style: "Speedo style",
    limit: "Show limit",
    camlay: "Alert layout",
    camera: "Road alerts",
    screen: "Screen",
    bright: "Brightness",
    strength: "Strength",
    pattern: "Pattern",
    camVib: "Camera haptic",
    overVib: "Overspeed haptic",
    testhaptic: "Test haptic",
    avgZone: "AVG",
    thenLabel: "THEN",
    remLabel: "REM",
    betaTag: "Watch S4 Beta",
    navSource: "Nav source",
    navAuto: "Auto",
    navWaze: "Waze",
    navGmaps: "Maps",
    freeDrive: "Free drive",
    speedSource: "Speed source",
    refresh: "Refresh",
    speed: "Speed",
    gpsfilter: "GPS filter",
    gpsprov: "GPS provider",
    autoexit: "Auto exit",
    lang: "Language",
    navigating: "Navigating",
    continueStreet: "Continue",
    camSpeed: "Speed camera",
    camRed: "Red light",
    camDist: "Distance cam",
    camPolice: "Police",
    camWork: "Roadwork",
    camHole: "Pothole",
    camCrash: "Accident",
    camClose: "Road closed",
    camJam: "Traffic jam",
    camStop: "Stopped car",
    camLane: "Blocked lane",
    camObj: "Object",
    camFlood: "Flooding",
    camSlip: "Slippery",
    camRain: "Bad weather",
    camRail: "Railroad",
    camToll: "Toll booth",
    camBump: "Speed bump",
    camSchool: "School zone",
    camCurve: "Sharp curve",
    camAnim: "Animal",
    camHaz: "Hazard",
    minimalHint: "Double tap nav screen to exit minimal"
  },
  vi: {
    settings: "Cài đặt",
    back: "Quay lại",
    groupDisplay: "HIỂN THỊ",
    groupHaptic: "RUNG",
    groupSync: "ĐỒNG BỘ",
    groupLang: "NGÔN NGỮ",
    minimal: "Chế độ tối giản",
    speedo: "Hiện tốc độ kế",
    style: "Kiểu tốc độ kế",
    limit: "Hiện giới hạn",
    camlay: "Bố cục cảnh báo",
    camera: "Cảnh báo đường",
    screen: "Màn hình",
    bright: "Độ sáng",
    strength: "Cường độ",
    pattern: "Kiểu rung",
    camVib: "Rung cảnh báo",
    overVib: "Rung quá tốc độ",
    testhaptic: "Thử rung",
    avgZone: "TB",
    thenLabel: "SAU ĐÓ",
    remLabel: "CÒN",
    betaTag: "Watch S4 Beta",
    navSource: "Nguồn dẫn đường",
    navAuto: "Tự động",
    navWaze: "Waze",
    navGmaps: "Maps",
    freeDrive: "Lái tự do",
    speedSource: "Nguồn tốc độ",
    refresh: "Làm mới",
    speed: "Tốc độ",
    gpsfilter: "Lọc GPS",
    gpsprov: "Nguồn GPS",
    autoexit: "Tự thoát",
    lang: "Ngôn ngữ",
    navigating: "Đang dẫn đường",
    continueStreet: "Đi tiếp",
    camSpeed: "Camera tốc độ",
    camRed: "Camera đèn đỏ",
    camDist: "Camera cự ly",
    camPolice: "Cảnh sát",
    camWork: "Đường sửa chữa",
    camHole: "Ổ gà",
    camCrash: "Tai nạn",
    camClose: "Đường đóng",
    camJam: "Ùn tắc",
    camStop: "Xe dừng",
    camLane: "Làn bị chặn",
    camObj: "Vật cản",
    camFlood: "Ngập nước",
    camSlip: "Đường trơn",
    camRain: "Thời tiết xấu",
    camRail: "Đường sắt",
    camToll: "Trạm thu phí",
    camBump: "Gờ giảm tốc",
    camSchool: "Trường học",
    camCurve: "Đoạn cua gấp",
    camAnim: "Động vật",
    camHaz: "Nguy hiểm",
    minimalHint: "Chạm nhanh 2 lần màn hình để thoát chế độ tối giản"
  }
}

export function t(lang, key) {
  const table = STR[lang] || STR.en
  return table[key] || STR.en[key] || key
}

const KEY = "BANDNAV_SETTINGS"

export function loadSettings(callback) {
  storage.get({
    key: KEY,
    success: (data) => {
      callback(normalizeSettings(data))
    },
    fail: () => {
      callback(copyDefaults())
    }
  })
}

export function saveSettings(settings, callback) {
  const next = normalizeSettings(settings)
  storage.set({
    key: KEY,
    value: JSON.stringify(next),
    success: () => {
      if (callback) callback(next)
    },
    fail: () => {
      if (callback) callback(next)
    }
  })
}

export function applyKeepScreenOn(mode, percent) {
  const screenMode = mode === true ? "on" : mode === "on" || mode === "auto" ? mode : "system"
  try {
    brightness.setKeepScreenOn({
      keepScreenOn: screenMode !== "system"
    })
  } catch (e) {
    console.log("keep screen unsupported " + e.message)
  }

  if (screenMode === "system") return

  try {
    brightness.setMode({
      mode: screenMode === "auto" ? 1 : 0,
      fail: (data, code) => {
        console.log("brightness mode fail " + code)
      }
    })
  } catch (e) {
    console.log("brightness mode unsupported " + e.message)
  }

  if (screenMode !== "on") return

  try {
    const brightnessPercent = normalizeBrightnessPercent(percent)
    brightness.setValue({
      value: Math.round(brightnessPercent * 255 / 100),
      fail: (data, code) => {
        console.log("brightness set fail " + code)
      }
    })
  } catch (e) {
    console.log("brightness value unsupported " + e.message)
  }
}

export function normalizeSettings(value) {
  let obj = value
  if (typeof value === "string" && value) {
    try {
      obj = JSON.parse(value)
    } catch (e) {
      obj = {}
    }
  }
  obj = obj || {}
  const autoExit = Number(obj.autoExitMinutes)
  const rawProv = obj.speedProvider === "location_manager" ? "location" : obj.speedProvider
  return {
    highContrast: obj.highContrast === true || obj.highContrast === "true",
    keepScreenOn: obj.keepScreenOn === true || obj.keepScreenOn === "true",
    screenMode: pick(obj.screenMode, ["system", "on", "auto"], obj.keepScreenOn === true || obj.keepScreenOn === "true" ? "on" : "system"),
    brightnessPercent: normalizeBrightnessPercent(obj.brightnessPercent),
    vibrationIntensity: pick(obj.vibrationIntensity, ["strong", "medium", "light"], "medium"),
    vibrationPattern: pick(obj.vibrationPattern, ["smart", "long", "double", "off"], "smart"),
    refreshMode: pick(obj.refreshMode, ["realtime", "changes"], "realtime"),
    navSource: pick(obj.navSource, ["auto", "waze", "gmaps"], "auto"),
    speedSource: pick(obj.speedSource, ["waze", "gps"], "waze"),
    speedMode: pick(obj.speedMode, ["distance", "gps"], "distance"),
    gpsProfile: pick(obj.gpsProfile, ["balanced", "smooth", "responsive", "realtime"], "balanced"),
    speedProvider: pick(rawProv, ["fused", "location"], "fused"),
    autoExitMinutes: [0, 5, 10, 20].indexOf(autoExit) >= 0 ? autoExit : 10,
    speedo: obj.speedo !== false && obj.speedo !== "false",
    speedoStyle: pick(obj.speedoStyle, ["smooth", "tick"], "smooth"),
    showLimit: obj.showLimit !== false && obj.showLimit !== "false",
    camLayout: pick(obj.camLayout, ["side", "top", "hint"], "side"),
    camAlert: obj.camAlert !== false && obj.camAlert !== "false",
    camVib: obj.camVib !== false && obj.camVib !== "false",
    overVib: obj.overVib !== false && obj.overVib !== "false",
    lang: pick(obj.lang, ["en", "vi"], "en")
  }
}

function pick(value, allowed, fallback) {
  const text = String(value || "")
  return allowed.indexOf(text) >= 0 ? text : fallback
}

function normalizeBrightnessPercent(value) {
  const number = Math.round(Number(value) / 10) * 10
  if (isNaN(number)) return 70
  if (number < 20) return 20
  if (number > 100) return 100
  return number
}

function copyDefaults() {
  return normalizeSettings(DEFAULT_SETTINGS)
}
