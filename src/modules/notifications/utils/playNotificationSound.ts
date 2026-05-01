/**
 * playNotificationSound — Web Audio API tone generator.
 *
 * Generates a soft two-tone notification chime entirely in code.
 * No audio file required — eliminates all file format / MIME / path issues.
 *
 * ─── Why Web Audio API instead of <Audio> ────────────────────────────────────
 *   • No file to load, no MIME type issues, no path resolution bugs
 *   • Works immediately after first user interaction unlocks the AudioContext
 *   • Sounds identical across all browsers
 *
 * ─── Autoplay policy ─────────────────────────────────────────────────────────
 *   AudioContext must be created (or resumed) inside a user gesture.
 *   We create it lazily on first call and resume() if suspended.
 *   The context stays alive for the session — no repeated creation.
 *
 * ─── Anti-spam ───────────────────────────────────────────────────────────────
 *   Minimum 2 seconds between plays.
 */

const THROTTLE_MS = 2_000
let lastPlayedAt = 0
let ctx: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  return ctx
}

/**
 * Play a soft two-tone chime: high note → slightly lower note.
 * Total duration ~0.4 seconds.
 */
function playChime(context: AudioContext): void {
  const now = context.currentTime

  const tones = [
    { freq: 880, start: 0, duration: 0.15 }, // A5
    { freq: 660, start: 0.18, duration: 0.2 } // E5
  ]

  tones.forEach(({ freq, start, duration }) => {
    const oscillator = context.createOscillator()
    const gainNode = context.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(context.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(freq, now + start)

    // Fade in quickly, fade out smoothly
    gainNode.gain.setValueAtTime(0, now + start)
    gainNode.gain.linearRampToValueAtTime(0.3, now + start + 0.02)
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + start + duration)

    oscillator.start(now + start)
    oscillator.stop(now + start + duration)
  })
}

export function playNotificationSound(): void {
  if (typeof window === 'undefined') return

  const now = Date.now()

  if (now - lastPlayedAt < THROTTLE_MS) {
    if (process.env.NODE_ENV === 'development') {
      console.log('[NotificationSound] ⏱ Throttled')
    }
    return
  }

  lastPlayedAt = now

  try {
    const context = getAudioContext()

    // Resume if browser suspended the context (autoplay policy)
    if (context.state === 'suspended') {
      context
        .resume()
        .then(() => {
          playChime(context)
          if (process.env.NODE_ENV === 'development') {
            console.log('[NotificationSound] ✅ Resumed and played')
          }
        })
        .catch(err => {
          if (process.env.NODE_ENV === 'development') {
            console.warn('[NotificationSound] ❌ resume() failed:', err.message)
          }
        })
    } else {
      playChime(context)
      if (process.env.NODE_ENV === 'development') {
        console.log('[NotificationSound] ✅ Played')
      }
    }
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[NotificationSound] ❌ Web Audio API error:', err)
    }
  }
}
