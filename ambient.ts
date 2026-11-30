// Soft generative pad built with the Web Audio API (no audio files needed).
const CHORDS: number[][] = [
  [110, 164.81, 261.63, 392],
  [87.31, 130.81, 220, 329.63],
  [130.81, 196, 329.63, 493.88],
  [98, 146.83, 246.94, 369.99],
]

export class AmbientMusic {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private oscs: OscillatorNode[] = []
  private timer: number | null = null
  private closeTimer: number | null = null
  private step = 0

  start() {
    if (this.closeTimer !== null) { window.clearTimeout(this.closeTimer); this.closeTimer = null }
    if (!this.ctx) this.build()
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    void ctx.resume()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0.07, ctx.currentTime, 1.2)
    if (this.timer === null) this.timer = window.setInterval(() => this.nextChord(), 8000)
  }

  stop() {
    if (this.timer !== null) { window.clearInterval(this.timer); this.timer = null }
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.5)
    this.closeTimer = window.setTimeout(() => {
      void ctx.close()
      this.ctx = null
      this.master = null
      this.oscs = []
      this.closeTimer = null
    }, 2500)
  }

  private nextChord() {
    const ctx = this.ctx
    if (!ctx) return
    this.step = (this.step + 1) % CHORDS.length
    const chord = CHORDS[this.step]
    this.oscs.forEach((osc, index) => osc.frequency.setTargetAtTime(chord[Math.floor(index / 2)], ctx.currentTime, 1.8))
  }

  private build() {
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      const ctx = new AudioContextClass()
      const master = ctx.createGain()
      master.gain.value = 0

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 900
      filter.Q.value = 0.6

      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.07
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 420
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()

      const delay = ctx.createDelay(1.5)
      delay.delayTime.value = 0.62
      const feedback = ctx.createGain()
      feedback.gain.value = 0.45
      const wet = ctx.createGain()
      wet.gain.value = 0.5
      filter.connect(master)
      filter.connect(delay)
      delay.connect(feedback)
      feedback.connect(delay)
      delay.connect(wet)
      wet.connect(master)
      master.connect(ctx.destination)

      this.oscs = []
      CHORDS[0].forEach(freq => {
        for (const detune of [-6, 6]) {
          const osc = ctx.createOscillator()
          osc.type = 'sine'
          osc.frequency.value = freq
          osc.detune.value = detune
          const gain = ctx.createGain()
          gain.gain.value = 0.22
          osc.connect(gain)
          gain.connect(filter)
          osc.start()
          this.oscs.push(osc)
        }
      })
      this.ctx = ctx
      this.master = master
      this.step = 0
    } catch { /* Music is an optional enhancement. */ }
  }
}
