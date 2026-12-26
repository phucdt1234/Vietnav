const ICONS = {
  LEFT: "/common/arrows/turn_left.png",
  RIGHT: "/common/arrows/turn_right.png",
  SLIGHT_LEFT: "/common/arrows/turn_slight_left.png",
  SLIGHT_RIGHT: "/common/arrows/turn_slight_right.png",
  SHARP_LEFT: "/common/arrows/turn_sharp_left_v2.png",
  SHARP_RIGHT: "/common/arrows/turn_sharp_right_v2.png",
  KEEP_LEFT: "/common/arrows/keep_left.png",
  KEEP_RIGHT: "/common/arrows/keep_right.png",
  STRAIGHT: "/common/arrows/straight.png",
  UTURN: "/common/arrows/u_turn_left.png",
  UTURN_LEFT: "/common/arrows/u_turn_left.png",
  UTURN_RIGHT: "/common/arrows/u_turn_right.png",
  MERGE: "/common/arrows/merge_right.png",
  MERGE_LEFT: "/common/arrows/merge_left.png",
  MERGE_RIGHT: "/common/arrows/merge_right.png",
  RAMP_LEFT: "/common/arrows/turn_slight_left.png",
  RAMP_RIGHT: "/common/arrows/turn_slight_right.png",
  FORK_LEFT: "/common/arrows/fork_left.png",
  FORK_RIGHT: "/common/arrows/fork_right.png",
  ROUNDABOUT_LEFT: "/common/arrows/roundabout_1.png",
  ROUNDABOUT_RIGHT: "/common/arrows/roundabout_3.png",
  ROUNDABOUT_EXIT_1: "/common/arrows/roundabout_1.png",
  ROUNDABOUT_EXIT_2: "/common/arrows/roundabout_2.png",
  ROUNDABOUT_EXIT_3: "/common/arrows/roundabout_3.png",
  ROUNDABOUT: "/common/arrows/roundabout_2.png",
  CONTINUE: "/common/arrows/straight.png",
  ARRIVE: "/common/arrows/straight.png",
  UNKNOWN: "/common/arrows/straight.png"
}

const ALERT_TYPES = [
  "speed",
  "red",
  "dist",
  "police",
  "work",
  "hole",
  "crash",
  "close",
  "jam",
  "stop",
  "lane",
  "obj",
  "flood",
  "slip",
  "rain",
  "rail",
  "toll",
  "bump",
  "school",
  "curve",
  "anim",
  "haz"
]

const LANE_BIT_ICONS = [
  [1, "/common/arrows/straight.png"],
  [2, "/common/arrows/turn_slight_left.png"],
  [4, "/common/arrows/turn_left.png"],
  [8, "/common/arrows/turn_sharp_left_v2.png"],
  [16, "/common/arrows/turn_slight_right.png"],
  [32, "/common/arrows/turn_right.png"],
  [64, "/common/arrows/turn_sharp_right_v2.png"],
  [128, "/common/arrows/u_turn_left.png"]
]

export function iconForDirection(direction) {
  const key = String(direction || "UNKNOWN").toUpperCase()
  return ICONS[key] || ICONS.UNKNOWN
}

export function iconForLaneMask(mask) {
  const bits = Number(mask) | 0
  if (bits > 0) {
    for (let i = 0; i < LANE_BIT_ICONS.length; i++) {
      if ((bits & LANE_BIT_ICONS[i][0]) !== 0) {
        return LANE_BIT_ICONS[i][1]
      }
    }
  }
  return "/common/arrows/straight.png"
}

export function formatMeters(meters) {
  const m = Math.round(Number(meters))
  if (isNaN(m) || m < 0) return "--"
  if (m < 1000) return m + "m"
  const tenths = Math.round(m / 100)
  if (tenths >= 100 || tenths % 10 === 0) {
    return Math.round(tenths / 10) + "km"
  }
  return (tenths / 10).toFixed(1) + "km"
}

export function pinForAlert(type) {
  const key = ALERT_TYPES.indexOf(type) >= 0 ? type : "haz"
  return "/common/pins/" + key + ".png"
}

export function parseNavigationPayload(raw) {
  if (raw === null || raw === undefined) return null

  if (raw instanceof ArrayBuffer) {
    raw = arrayBufferToString(raw)
  }

  if (raw && raw.buffer instanceof ArrayBuffer) {
    raw = arrayBufferToString(raw.buffer)
  }

  if (typeof raw === "object") {
    return normalizeObject(raw)
  }

  const text = String(raw).trim()
  if (!text) return null

  if (text.charAt(0) === "{") {
    try {
      return normalizeObject(JSON.parse(text))
    } catch (e) {
      console.log("json parse fail " + e.message)
      return null
    }
  }

  const parts = text.split("|")
  return normalizeObject({
    direction: parts[0],
    distance: parts[1],
    street: parts[2],
    eta: parts[3],
    speed: parts[4]
  })
}

export function shortDeviceName(info) {
  if (!info) return "Mi Band 10"
  const type = info.deviceType || info.type || "band"
  const model = info.model || info.productModel || "Mi Band 10"
  return String(type) + " " + String(model)
}

function normalizeObject(input) {
  const direction = normalizeDirection(
    input.direction || input.dir || input.turn || input.action
  )
  const rawThen = input.then !== undefined && input.then !== null ? input.then : input.thenTurn
  const normalizedThen = rawThen ? normalizeDirection(rawThen) : ""
  const thenTurn = normalizedThen && normalizedThen !== "UNKNOWN" ? normalizedThen : ""
  const rawSpeed = input.speed !== undefined && input.speed !== null && input.speed !== ""
    ? input.speed
    : input.speedKmh !== undefined && input.speedKmh !== null && input.speedKmh !== ""
      ? input.speedKmh
      : input.kmh
  return {
    direction,
    distance: trimText(input.distance || input.dist || input.meters || "--", 10),
    street: trimText(input.street || input.road || input.name || input.title || "", 28),
    source: trimText(input.source || input.app || "Navigating", 18),
    eta: trimText(input.eta || input.arrival || input.arrive || "--:--", 12),
    rem: trimText(input.rem || input.remaining || "", 10),
    thenTurn,
    lanes: normalizeLanes(input.lanes),
    avg: normalizeAvg(input.avg),
    speed: trimText(rawSpeed !== undefined && rawSpeed !== null && rawSpeed !== "" ? rawSpeed : "--", 8),
    limit: normalizeLimit(input.limit || input.speedLimit),
    over: input.over === "1" || input.over === 1 || input.over === true,
    cam: normalizeCam(input.cam)
  }
}

export function normalizeLanes(value) {
  if (!value) return []
  const out = []
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length && out.length < 5; i++) {
      const item = value[i]
      if (!item || typeof item !== "object") continue
      const dir = Math.round(Number(item.dir !== undefined ? item.dir : item.directions))
      const recRaw = Math.round(Number(item.rec !== undefined ? item.rec : item.recommended))
      if (!isNaN(dir) && dir > 0) {
        out.push({ dir, rec: !isNaN(recRaw) && recRaw > 0 ? recRaw : 0 })
      }
    }
    return out
  }
  const entries = String(value).trim().split(",")
  for (let i = 0; i < entries.length && out.length < 5; i++) {
    const token = entries[i].trim()
    if (!token) continue
    const parts = token.split(":")
    const dir = Math.round(Number(parts[0]))
    const recRaw = parts.length > 1 ? Math.round(Number(parts[1])) : 0
    if (!isNaN(dir) && dir > 0) {
      out.push({ dir, rec: !isNaN(recRaw) && recRaw > 0 ? recRaw : 0 })
    }
  }
  return out
}

export function normalizeAvg(value) {
  if (!value) return null
  if (typeof value === "object") {
    const speed = Math.round(Number(value.speed))
    const meters = Math.round(Number(value.meters))
    const pctRaw = value.pct !== undefined ? Math.round(Number(value.pct)) : 0
    if (isNaN(speed) || isNaN(meters) || isNaN(pctRaw)) return null
    if (speed < 0 || meters < 0 || (speed === 0 && meters === 0)) return null
    const pct = pctRaw < 0 ? 0 : pctRaw > 100 ? 100 : pctRaw
    return { speed, meters, pct }
  }
  const parts = String(value).trim().split(":")
  if (parts.length < 2) return null
  const speed = Math.round(Number(parts[0]))
  const meters = Math.round(Number(parts[1]))
  const pctRaw = parts.length > 2 && parts[2] !== "" ? Math.round(Number(parts[2])) : 0
  if (isNaN(speed) || isNaN(meters) || isNaN(pctRaw)) return null
  if (speed < 0 || meters < 0 || (speed === 0 && meters === 0)) return null
  const pct = pctRaw < 0 ? 0 : pctRaw > 100 ? 100 : pctRaw
  return { speed, meters, pct }
}

export function normalizeLimit(value) {
  const number = Number(String(value === undefined || value === null ? "" : value).replace(",", "."))
  if (isNaN(number) || number < 5 || number > 200) return -1
  return Math.round(number)
}

export function normalizeCam(value) {
  const parts = String(value || "").split(":")
  if (parts.length < 2) return null
  const type = ALERT_TYPES.indexOf(parts[0]) >= 0 ? parts[0] : null
  const meters = Number(parts[1])
  if (!type || isNaN(meters) || meters < 0) return null
  return { type, meters: Math.round(meters) }
}

function normalizeDirection(value) {
  const text = String(value || "UNKNOWN").trim().toUpperCase()
  const canonical = text.replace(/\s+/g, "_")
  if (canonical === "CONTINUE") return "STRAIGHT"
  if (ICONS[canonical]) return canonical
  if (text.indexOf("SLIGHT_LEFT") >= 0 || text.indexOf("SLIGHT LEFT") >= 0) return "SLIGHT_LEFT"
  if (text.indexOf("SLIGHT_RIGHT") >= 0 || text.indexOf("SLIGHT RIGHT") >= 0) return "SLIGHT_RIGHT"
  if (text.indexOf("SHARP_LEFT") >= 0 || text.indexOf("SHARP LEFT") >= 0) return "SHARP_LEFT"
  if (text.indexOf("SHARP_RIGHT") >= 0 || text.indexOf("SHARP RIGHT") >= 0) return "SHARP_RIGHT"
  if (text.indexOf("KEEP_LEFT") >= 0 || text.indexOf("KEEP LEFT") >= 0) return "KEEP_LEFT"
  if (text.indexOf("KEEP_RIGHT") >= 0 || text.indexOf("KEEP RIGHT") >= 0) return "KEEP_RIGHT"
  if (text.indexOf("MERGE_LEFT") >= 0 || text.indexOf("MERGE LEFT") >= 0) return "MERGE_LEFT"
  if (text.indexOf("MERGE_RIGHT") >= 0 || text.indexOf("MERGE RIGHT") >= 0) return "MERGE_RIGHT"
  if (text.indexOf("ROUNDABOUT_LEFT") >= 0) return "ROUNDABOUT_LEFT"
  if (text.indexOf("ROUNDABOUT_RIGHT") >= 0) return "ROUNDABOUT_RIGHT"
  if (text.indexOf("ROUNDABOUT_EXIT_1") >= 0) return "ROUNDABOUT_EXIT_1"
  if (text.indexOf("ROUNDABOUT_EXIT_2") >= 0) return "ROUNDABOUT_EXIT_2"
  if (text.indexOf("ROUNDABOUT_EXIT_3") >= 0) return "ROUNDABOUT_EXIT_3"
  if (text.indexOf("UTURN_RIGHT") >= 0 || text.indexOf("U_TURN_RIGHT") >= 0 || text.indexOf("U-TURN RIGHT") >= 0) return "UTURN_RIGHT"
  if (text.indexOf("UTURN_LEFT") >= 0 || text.indexOf("U_TURN_LEFT") >= 0 || text.indexOf("U-TURN LEFT") >= 0) return "UTURN_LEFT"
  if (text.indexOf("RAMP_LEFT") >= 0 || text.indexOf("RAMP LEFT") >= 0) return "RAMP_LEFT"
  if (text.indexOf("RAMP_RIGHT") >= 0 || text.indexOf("RAMP RIGHT") >= 0) return "RAMP_RIGHT"
  if (text.indexOf("FORK_LEFT") >= 0 || text.indexOf("FORK LEFT") >= 0) return "FORK_LEFT"
  if (text.indexOf("FORK_RIGHT") >= 0 || text.indexOf("FORK RIGHT") >= 0) return "FORK_RIGHT"
  if (text.indexOf("STRAIGHT") >= 0 || text.indexOf("THANG") >= 0 || text.indexOf("CONTINUE") >= 0) return "STRAIGHT"
  if (text.indexOf("MERGE") >= 0 || text.indexOf("NHAP") >= 0) return "MERGE"
  if (text.indexOf("LEFT") >= 0 || text.indexOf("TRAI") >= 0) return "LEFT"
  if (text.indexOf("RIGHT") >= 0 || text.indexOf("PHAI") >= 0) return "RIGHT"
  if (text.indexOf("UTURN") >= 0 || text.indexOf("QUAY") >= 0) return "UTURN"
  if (text.indexOf("ROUND") >= 0 || text.indexOf("VONG") >= 0) return "ROUNDABOUT"
  if (text.indexOf("ARRIVE") >= 0 || text.indexOf("DEN") >= 0) return "ARRIVE"
  return text || "UNKNOWN"
}

function trimText(value, maxLength) {
  const text = String(value === undefined || value === null ? "" : value).trim()
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - 1) + "."
}

function arrayBufferToString(buffer) {
  try {
    const bytes = new Uint8Array(buffer)
    let text = ""
    for (let i = 0; i < bytes.length; i++) {
      text += String.fromCharCode(bytes[i])
    }
    return decodeURIComponent(escape(text))
  } catch (e) {
    console.log("arrayBuffer decode fail " + e.message)
    return ""
  }
}
