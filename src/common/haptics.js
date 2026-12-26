import vibrator from "@system.vibrator"

const CAM_HAPTIC_TYPES = ["speed", "red", "dist", "police"]
const CAM_CLEAR_RESET_MS = 5000
const CAM_DISTANCE_RESET_M = 120
const CAM_TIER1_MAX_M = 500
const CAM_TIER1_COOLDOWN_MS = 12000
const CAM_TIER2_MAX_M = 150
const OVERSPEED_TRIGGER_MARGIN = 5
const OVERSPEED_RESET_MARGIN = 2
const OVERSPEED_REPEAT_MS = 15000
const TURN_COOLDOWN_MS = 1500

function distanceMeters(value) {
  const text = String(value || "").toLowerCase()
  const match = text.match(/(\d+[.,]?\d*)\s*(km|m)/)
  if (!match) return -1
  const number = Number(match[1].replace(",", "."))
  if (isNaN(number)) return -1
  return match[2] === "km" ? Math.round(number * 1000) : Math.round(number)
}

function smartHapticBucket(meters) {
  if (meters <= 0) return ""
  if (meters <= 70) return "close"
  if (meters <= 150) return "near"
  if (meters <= 300) return "mid"
  return "far"
}

function resolveVibrationPattern(patternSetting, meters) {
  if (patternSetting === "off") return "none"
  if (patternSetting !== "smart") return patternSetting
  if (meters >= 0) return "smart"
  return "none"
}

function resolveSmartApproachProfile(intensity, meters) {
  if (meters < 0 || meters <= 5) {
    return { mode: "short", repeat: 0, delay: 0 }
  }
  if (meters <= 70) {
    return {
      mode: "long",
      repeat: intensity === "light" ? 2 : 3,
      delay: 220
    }
  }
  if (meters <= 150) {
    return {
      mode: "short",
      repeat: 2,
      delay: 220
    }
  }
  if (meters <= 300) {
    return {
      mode: "short",
      repeat: intensity === "strong" ? 2 : 1,
      delay: 240
    }
  }
  return { mode: "short", repeat: 1, delay: 0 }
}

function resolveHapticProfile(pattern, intensity, meters) {
  if (pattern === "none") {
    return { mode: "short", repeat: 0, delay: 0 }
  }
  if (pattern === "smart") {
    return resolveSmartApproachProfile(intensity, meters)
  }

  const base = {
    strong: { mode: "long", repeat: 3, delay: 260 },
    medium: { mode: "long", repeat: 1, delay: 0 },
    light: { mode: "short", repeat: 1, delay: 0 }
  }[intensity] || { mode: "long", repeat: 1, delay: 0 }

  if (pattern === "double") {
    base.repeat = Math.max(base.repeat, intensity === "strong" ? 3 : 2)
    base.delay = 260
  }
  if (pattern === "long") {
    base.mode = "long"
    base.repeat = Math.max(base.repeat, intensity === "strong" ? 3 : 1)
    base.delay = base.repeat > 1 ? 260 : 0
  }
  return base
}

export function createHapticController() {
  let pulseTimers = []
  let lastTurnHapticKey = ""
  let lastTurnVibratedAt = 0

  let activeCamType = ""
  let activeCamMinMeters = -1
  let camClearedAt = 0
  let camTier1Fired = false
  let camTier2Fired = false
  let lastCamTier1At = 0

  let overspeedActive = false
  let lastOverspeedAt = 0

  function cancel() {
    for (let i = 0; i < pulseTimers.length; i++) {
      clearTimeout(pulseTimers[i])
    }
    pulseTimers = []
  }

  function runPulse(mode, repeat, delay) {
    cancel()
    const count = Number(repeat) || 0
    const gap = Number(delay) || 0
    const vibMode = mode || "short"
    for (let i = 0; i < count; i++) {
      const id = setTimeout(() => {
        try {
          vibrator.vibrate({
            mode: vibMode,
            fail: (data, code) => {
              console.log("vibrate fail " + code)
            }
          })
        } catch (e) {
          console.log("vibrate exception " + e.message)
        }
      }, i * gap)
      pulseTimers.push(id)
    }
  }

  function resetActiveCam() {
    activeCamType = ""
    activeCamMinMeters = -1
    camClearedAt = 0
    camTier1Fired = false
    camTier2Fired = false
  }

  function maybeVibrateTurn(nav, settings) {
    if (!nav || !settings) return false
    const patternSetting = settings.vibrationPattern || "smart"
    const intensity = settings.vibrationIntensity || "medium"
    if (patternSetting === "off") return false

    const nowMs = Date.now()
    if (nowMs - lastTurnVibratedAt < TURN_COOLDOWN_MS) return false

    const meters = distanceMeters(nav.distance)
    const hapticBucket = smartHapticBucket(meters)
    const hapticKey = patternSetting === "smart" && hapticBucket
      ? String(nav.direction || "") + "|" + String(nav.street || "") + "|" + hapticBucket
      : String(nav.direction || "") + "|" + String(nav.street || "")
    if (hapticKey === lastTurnHapticKey) return false

    const pattern = resolveVibrationPattern(patternSetting, meters)
    const profile = resolveHapticProfile(pattern, intensity, meters)
    if (profile.repeat <= 0) return false

    lastTurnHapticKey = hapticKey
    lastTurnVibratedAt = nowMs
    runPulse(profile.mode, profile.repeat, profile.delay)
    return true
  }

  function evaluateCamAlert(cam, settings, nowMs) {
    const now = typeof nowMs === "number" && !isNaN(nowMs) ? nowMs : Date.now()
    if (!settings || settings.camAlert === false || settings.camVib === false) {
      return false
    }

    const validCam = cam &&
      CAM_HAPTIC_TYPES.indexOf(cam.type) >= 0 &&
      typeof cam.meters === "number" &&
      !isNaN(cam.meters) &&
      cam.meters >= 0

    if (!validCam) {
      if (activeCamType) {
        if (camClearedAt === 0) {
          camClearedAt = now
        } else if (now - camClearedAt > CAM_CLEAR_RESET_MS) {
          resetActiveCam()
        }
      }
      return false
    }

    const wasClearedLongEnough = camClearedAt > 0 && now - camClearedAt > CAM_CLEAR_RESET_MS
    camClearedAt = 0
    const isNewAlert = !activeCamType ||
      wasClearedLongEnough ||
      activeCamType !== cam.type ||
      (activeCamMinMeters >= 0 && cam.meters - activeCamMinMeters > CAM_DISTANCE_RESET_M)

    if (isNewAlert) {
      activeCamType = cam.type
      activeCamMinMeters = cam.meters
      camTier1Fired = false
      camTier2Fired = false
    } else if (cam.meters < activeCamMinMeters) {
      activeCamMinMeters = cam.meters
    }

    if (cam.meters <= CAM_TIER2_MAX_M) {
      if (!camTier2Fired) {
        camTier2Fired = true
        camTier1Fired = true
        runPulse("long", 2, 220)
        console.log("HAPTIC_CAM tier=2 type=" + cam.type + " m=" + cam.meters)
        return true
      }
      return false
    }

    if (cam.meters <= CAM_TIER1_MAX_M) {
      if (!camTier1Fired && (lastCamTier1At === 0 || now - lastCamTier1At >= CAM_TIER1_COOLDOWN_MS)) {
        camTier1Fired = true
        lastCamTier1At = now
        runPulse("short", 1, 0)
        console.log("HAPTIC_CAM tier=1 type=" + cam.type + " m=" + cam.meters)
        return true
      }
    }

    return false
  }

  function evaluateOverspeed(speedKmh, limitKmh, settings, nowMs) {
    const now = typeof nowMs === "number" && !isNaN(nowMs) ? nowMs : Date.now()
    const speed = Number(speedKmh)
    const limit = Number(limitKmh)

    if (!settings || settings.overVib === false || isNaN(limit) || limit <= 0 || isNaN(speed) || speed < 0) {
      overspeedActive = false
      return false
    }

    if (speed <= limit + OVERSPEED_RESET_MARGIN) {
      overspeedActive = false
      return false
    }

    if (speed > limit + OVERSPEED_TRIGGER_MARGIN) {
      if (!overspeedActive || now - lastOverspeedAt >= OVERSPEED_REPEAT_MS) {
        overspeedActive = true
        lastOverspeedAt = now
        runPulse("long", 1, 0)
        console.log("HAPTIC_OVER speed=" + speed + " limit=" + limit)
        return true
      }
    }

    return false
  }

  return {
    maybeVibrateTurn,
    evaluateCamAlert,
    evaluateOverspeed,
    runPulse,
    cancel
  }
}
