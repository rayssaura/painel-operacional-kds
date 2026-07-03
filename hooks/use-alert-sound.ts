"use client"

import { useCallback, useEffect, useRef } from "react"

// Hook que gera um som de alerta (bipe duplo) via Web Audio API.
// Não requer arquivo de áudio externo.
export function useAlertSound() {
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    return () => {
      audioContextRef.current?.close()
    }
  }, [])

  const getContext = useCallback(() => {
    if (typeof window === "undefined") return null
    if (!audioContextRef.current) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext
      if (!Ctx) return null
      audioContextRef.current = new Ctx()
    }
    return audioContextRef.current
  }, [])

  const playAlert = useCallback(() => {
    const ctx = getContext()
    if (!ctx) return

    // Alguns navegadores suspendem o contexto até uma interação do usuário.
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {})
    }

    const playBeep = (startTime: number, frequency: number) => {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()

      oscillator.type = "square"
      oscillator.frequency.setValueAtTime(frequency, startTime)

      // Envelope para evitar clique e deixar o som mais agradável
      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(0.25, startTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22)

      oscillator.connect(gain)
      gain.connect(ctx.destination)

      oscillator.start(startTime)
      oscillator.stop(startTime + 0.25)
    }

    const now = ctx.currentTime
    playBeep(now, 880)
    playBeep(now + 0.28, 1046)
  }, [getContext])

  return { playAlert }
}
