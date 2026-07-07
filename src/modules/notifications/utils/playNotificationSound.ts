const THROTTLE_MS = 2_000
let lastPlayedAt = 0
let ctx: AudioContext | null = null
let evacuationOscillators: OscillatorNode[] = []
let evacuationGains: GainNode[] = []
let evacuationTimer: ReturnType<typeof setTimeout> | null = null

function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }

return ctx
}

function playTone(
  context: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.3
): void {
  const oscillator = context.createOscillator()
  const gainNode = context.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(context.destination)

  oscillator.type = type
  oscillator.frequency.setValueAtTime(freq, context.currentTime + start)

  gainNode.gain.setValueAtTime(0, context.currentTime + start)
  gainNode.gain.linearRampToValueAtTime(volume, context.currentTime + start + 0.02)
  gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + start + duration)

  oscillator.start(context.currentTime + start)
  oscillator.stop(context.currentTime + start + duration)
}

function playGeneralChime(context: AudioContext): void {
  playTone(context, 880, 0, 0.15, 'sine', 0.3)
  playTone(context, 660, 0.18, 0.2, 'sine', 0.3)
}

function playEvacuationAlarm(context: AudioContext): void {
  stopEvacuationSound()
  const DURATION = 25
  const CYCLE = 3
  const CYCLES = Math.ceil(DURATION / CYCLE)
  const LOW = 500
  const HIGH = 1200
  const HALF = CYCLE / 2
  const startTime = context.currentTime

  const masterGain = context.createGain()
  masterGain.gain.setValueAtTime(0, startTime)
  masterGain.gain.linearRampToValueAtTime(0.4, startTime + 0.5)
  masterGain.gain.setValueAtTime(0.4, startTime + DURATION - 1.5)
  masterGain.gain.linearRampToValueAtTime(0, startTime + DURATION)
  masterGain.connect(context.destination)

  const osc1 = context.createOscillator()
  const gain1 = context.createGain()
  osc1.type = 'sawtooth'
  osc1.connect(gain1)
  gain1.gain.value = 0.15
  gain1.connect(masterGain)

  const osc2 = context.createOscillator()
  const gain2 = context.createGain()
  osc2.type = 'sine'
  osc2.connect(gain2)
  gain2.gain.value = 0.2
  gain2.connect(masterGain)

  const osc3 = context.createOscillator()
  const gain3 = context.createGain()
  osc3.type = 'square'
  osc3.connect(gain3)
  gain3.gain.value = 0.06
  gain3.connect(masterGain)

  for (let i = 0; i < CYCLES; i++) {
    const t = startTime + i * CYCLE

    for (const osc of [osc1, osc3]) {
      osc.frequency.setValueAtTime(LOW, t)
      osc.frequency.linearRampToValueAtTime(HIGH, t + HALF)
      osc.frequency.setValueAtTime(HIGH, t + HALF)
      osc.frequency.linearRampToValueAtTime(LOW, t + CYCLE)
    }

    osc2.frequency.setValueAtTime(LOW * 0.5, t)
    osc2.frequency.linearRampToValueAtTime(HIGH * 0.5, t + HALF)
    osc2.frequency.setValueAtTime(HIGH * 0.5, t + HALF)
    osc2.frequency.linearRampToValueAtTime(LOW * 0.5, t + CYCLE)
  }

  osc1.start(startTime)
  osc1.stop(startTime + DURATION + 0.1)
  osc2.start(startTime)
  osc2.stop(startTime + DURATION + 0.1)
  osc3.start(startTime)
  osc3.stop(startTime + DURATION + 0.1)

  evacuationOscillators.push(osc1, osc2, osc3)
  evacuationGains.push(gain1, gain2, gain3, masterGain)
}

export function warmUpAudio(): void {
  if (typeof window === 'undefined') return
  try {
    const context = getAudioContext()
    if (context.state === 'suspended') {
      context.resume().catch(() => {})
    }
  } catch {}
}

export function stopEvacuationSound(): void {
  if (evacuationTimer) {
    clearTimeout(evacuationTimer)
    evacuationTimer = null
  }
  evacuationOscillators.forEach(osc => {
    try { osc.stop() } catch {}
  })
  evacuationOscillators = []
  evacuationGains = []
}

function playIncidentAlert(context: AudioContext): void {
  playTone(context, 660, 0, 0.1, 'sine', 0.35)
  playTone(context, 880, 0.12, 0.1, 'sine', 0.35)
}

function playFirstAidDescending(context: AudioContext): void {
  playTone(context, 660, 0, 0.15, 'sine', 0.3)
  playTone(context, 440, 0.17, 0.2, 'sine', 0.3)
}

const SOUND_PROFILES: Record<string, (context: AudioContext) => void> = {
  evacuation: playEvacuationAlarm,
  fire: playEvacuationAlarm,
  emergency: playEvacuationAlarm,
  incident: playIncidentAlert,
  accident: playIncidentAlert,
  firstaidexpired: playFirstAidDescending,
  firstaidexpirings: playFirstAidDescending,
  firstaidlowstock: playFirstAidDescending,
}

export function playNotificationSound(type?: string): void {
  if (typeof window === 'undefined') return

  const now = Date.now()

  if (now - lastPlayedAt < THROTTLE_MS) {
    if (process.env.NODE_ENV === 'development') {
      console.log('[NotificationSound] Throttled')
    }

return
  }

  lastPlayedAt = now

  try {
    const context = getAudioContext()
    const key = (type ?? '').toLowerCase().replace(/[^a-z]/g, '')
    const player =
      key.includes('evacuation') || key.includes('fire') || key.includes('emergency')
        ? playEvacuationAlarm
        : SOUND_PROFILES[key] ?? playGeneralChime

    if (context.state === 'suspended') {
      context.resume().then(() => {
        player(context)
      }).catch(err => {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[NotificationSound] resume() failed:', err.message)
        }
      })
    } else {
      player(context)
    }
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[NotificationSound] Web Audio API error:', err)
    }
  }
}

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  ;

(window as any).__triggerTestNotificationSound = (type: string) => {
    playNotificationSound(type)
    console.log(`[NotificationSound] Test sound played for type: ${type}`)
  }
}
