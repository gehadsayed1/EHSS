const THROTTLE_MS = 2_000
let lastPlayedAt = 0
let ctx: AudioContext | null = null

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
  for (let i = 0; i < 3; i++) {
    const offset = i * 0.5

    playTone(context, 440, offset, 0.25, 'square', 0.25)
    playTone(context, 880, offset + 0.25, 0.25, 'square', 0.25)
  }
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
    const player = SOUND_PROFILES[key] ?? playGeneralChime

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
