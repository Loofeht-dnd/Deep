import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, AudioLines, Check, CircleHelp, Crown, Eye, Flame, Heart, Plus, RotateCcw, SkipForward, Sparkles, Users, Volume2, VolumeX, X } from 'lucide-react'
import { questions, type Question } from './questions'

type Mode = 'group' | 'solo'
type Screen = 'home' | 'game' | 'complete'
const STORAGE_KEY = 'deep-settings'
const TOTAL = questions.length
const CHAPTERS = new Set(questions.map(q => q.category)).size

function shuffled<T,>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function App() {
  const saved = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as { names?: string[]; mode?: Mode; sound?: boolean } }
    catch { return {} }
  }, [])
  const [mode, setMode] = useState<Mode>(saved.mode || 'group')
  const [names, setNames] = useState<string[]>(saved.names?.length ? saved.names : ['', ''])
  const [screen, setScreen] = useState<Screen>('home')
  const [deck, setDeck] = useState<Question[]>([])
  const [position, setPosition] = useState(0)
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null)
  const [sound, setSound] = useState(saved.sound ?? false)
  const [showRules, setShowRules] = useState(false)
  const [error, setError] = useState('')
  const [sessionId, setSessionId] = useState(0)

  const current = deck[position]
  const progress = deck.length ? ((position + 1) / deck.length) * 100 : 0

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ names, mode, sound }))
  }, [names, mode, sound])

  function playTone(frequency = 440, duration = 0.16) {
    if (!sound) return
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.045, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + duration)
      oscillator.onended = () => void context.close()
    } catch { /* Audio is an optional enhancement. */ }
  }

  function choosePlayer(pool: string[], previous: string | null) {
    const eligible = pool.length > 1 ? pool.filter(name => name !== previous) : pool
    return eligible[Math.floor(Math.random() * eligible.length)] || null
  }

  function startGame() {
    const cleaned = names.map(n => n.trim()).filter(Boolean)
    if (mode === 'group') {
      if (cleaned.length < 2) { setError('Add at least two player names to start.'); return }
      if (cleaned.length > 10) { setError('The group can have up to 10 players.'); return }
      if (new Set(cleaned.map(n => n.toLowerCase())).size !== cleaned.length) { setError('Each player needs a unique name.'); return }
    }
    setError('')
    const pool = shuffled(questions)
    setDeck(pool)
    setPosition(0)
    setCurrentPlayer(mode === 'group' ? choosePlayer(cleaned, null) : null)
    setSessionId(v => v + 1)
    setScreen('game')
    playTone(520, 0.22)
  }

  function nextQuestion() {
    if (position >= deck.length - 1) { setScreen('complete'); playTone(660, 0.4); return }
    const cleaned = names.map(n => n.trim()).filter(Boolean)
    const nextPlayer = mode === 'group' ? choosePlayer(cleaned, currentPlayer) : null
    setCurrentPlayer(nextPlayer)
    setPosition(v => v + 1)
    playTone(430, 0.18)
  }

  function updateName(index: number, value: string) {
    setNames(old => old.map((name, i) => i === index ? value : name))
  }

  function addPlayer() {
    if (names.length < 10) setNames(old => [...old, ''])
  }

  function resetHome() {
    setScreen('home')
    setError('')
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="brand" onClick={resetHome} aria-label="Return to home">
          <span className="brand-mark"><Sparkles size={17} /></span>
          <span><b>DEEP</b><small>A JOURNEY BEYOND WORDS</small></span>
        </button>
        <div className="top-actions">
          <button className="icon-button" onClick={() => setSound(v => !v)} aria-label={sound ? 'Mute sound' : 'Enable sound'}>{sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>
          <button className="icon-button" onClick={() => setShowRules(true)} aria-label="How to play"><CircleHelp size={17}/></button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {screen === 'home' && <motion.section key="home" className="home-layout" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
          <section className="hero-card">
            <div className="hero-stars" />
            <div className="orb-wrap"><div className="orb-ring ring-a"/><div className="orb-ring ring-b"/><div className="hero-orb"><span /></div></div>
            <div className="eyebrow"><Sparkles size={12}/> {TOTAL.toLocaleString('en-US')} QUESTIONS. NO SURFACE-LEVEL ANSWERS.</div>
            <h1>How deep<br/><em>can you go?</em></h1>
            <p>Explore the thoughts you keep hidden. Confront the questions you rarely ask. Discover what lives beneath the surface.</p>
            <div className="hero-foot"><span><Heart size={13}/> HONESTY</span><span><Eye size={13}/> REFLECTION</span><span><Flame size={13}/> CONNECTION</span></div>
          </section>

          <section className="setup-card">
            <div className="section-heading"><span className="step">01</span><div><h2>Choose your experience</h2><p>Decide how you want to enter the conversation.</p></div></div>
            <div className="mode-grid">
              <button className={`mode-card ${mode === 'group' ? 'selected' : ''}`} onClick={() => setMode('group')}>
                <Users size={21}/><b>Group mode</b><span>2–10 players</span>{mode === 'group' && <Check className="mode-check" size={16}/>}
              </button>
              <button className={`mode-card ${mode === 'solo' ? 'selected' : ''}`} onClick={() => setMode('solo')}>
                <Sparkles size={21}/><b>Free-for-all</b><span>Questions only</span>{mode === 'solo' && <Check className="mode-check" size={16}/>}
              </button>
            </div>
            {mode === 'group' && <div className="players-section">
              <div className="players-heading"><div><span className="step">02</span><b>Meet the players</b></div><span className="count-pill">{names.length} / 10</span></div>
              <div className="name-list">
                {names.map((name, index) => <label className="name-field" key={index}><span>{String(index + 1).padStart(2, '0')}</span><input value={name} maxLength={24} placeholder={`Player ${index + 1}`} onChange={e => updateName(index, e.target.value)} /></label>)}
              </div>
              <button className="add-player" onClick={addPlayer} disabled={names.length >= 10}><Plus size={15}/> Add another player</button>
              <p className="microcopy">Players are selected randomly. The same person won't be selected twice in a row.</p>
            </div>}
            {error && <p className="error-message">{error}</p>}
            <button className="start-button" onClick={startGame}>ENTER THE DEEP <ArrowRight size={17}/></button>
            <div className="archive-strip"><div><b>{TOTAL.toLocaleString('en-US')}</b><span>ORIGINAL QUESTIONS</span></div><div><b>{CHAPTERS}</b><span>THEMATIC CHAPTERS</span></div><div><b>∞</b><span>WAYS TO CONNECT</span></div></div>
          </section>
        </motion.section>}

        {screen === 'game' && current && <motion.section key={`game-${sessionId}`} className="game-layout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="game-heading">
            <div><span className="eyebrow">THE JOURNEY</span><h2>Question <i>{String(position + 1).padStart(4, '0')}</i><span> / {deck.length.toLocaleString('en-US')}</span></h2></div>
            <button className="exit-button" onClick={() => { if (window.confirm('Leave this session? Your current progress will be lost.')) resetHome() }}><X size={15}/> Exit</button>
          </div>
          <div className="progress-track"><motion.div className="progress-fill" animate={{ width: `${progress}%` }} /></div>
          <div className="progress-meta"><span>{(deck.length - position).toLocaleString('en-US')} questions in this session</span><span>{mode === 'group' ? 'GROUP MODE' : 'FREE-FOR-ALL'}</span></div>
          <AnimatePresence mode="wait">
            <motion.article key={current.id} className="question-card" initial={{ opacity: 0, y: 24, scale: .97, filter: 'blur(5px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .48, ease: 'easeOut' }}>
              <div className="question-glow"/>
              <span className="category-tag">{current.category}</span>
              <div className="question-decoration">“</div>
              <h1>{current.text}</h1>
              <span className="question-number">QUESTION {String(current.id).padStart(4, '0')}</span>
            </motion.article>
          </AnimatePresence>
          {mode === 'group' && <motion.div key={currentPlayer} className="spotlight-card" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }}>
            <span className="eyebrow"><Crown size={12}/> THE PERSON IN THE SPOTLIGHT</span>
            <h2>{currentPlayer}</h2>
            <p>You've been randomly chosen to answer.</p>
          </motion.div>}
          <div className="answer-note"><AudioLines size={17}/><div><b>Take your time.</b><span>There is no timer and no perfect answer. You can always skip.</span></div></div>
          <div className="game-controls"><button className="skip-button" onClick={nextQuestion}><SkipForward size={16}/> Skip</button><button className="next-button" onClick={nextQuestion}>{position === deck.length - 1 ? 'Complete journey' : 'Next question'} <ArrowRight size={16}/></button></div>
          <p className="game-mantra">LISTEN WITHOUT JUDGING. ANSWER WITHOUT PRETENDING.</p>
        </motion.section>}

        {screen === 'complete' && <motion.section key="complete" className="complete-screen" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="complete-orb"><Sparkles size={30}/></div><span className="eyebrow">THE END OF THIS CHAPTER</span>
          <h1>A THOUSAND<br/><em>QUESTIONS DEEP.</em></h1>
          <p>You reached the end of the collection. The questions may stop here, but the conversations don't have to.</p>
          <div className="complete-stat"><b>{deck.length.toLocaleString('en-US')}</b><span>QUESTIONS EXPERIENCED</span></div>
          <button className="start-button" onClick={startGame}><RotateCcw size={16}/> BEGIN ANOTHER JOURNEY</button>
          <button className="text-button" onClick={resetHome}><ArrowLeft size={15}/> Return to home</button>
        </motion.section>}
      </AnimatePresence>

      <footer className="footer"><span>DEEP</span><span>THINK DEEPLY · SPEAK HONESTLY · LISTEN FULLY</span><span>© {new Date().getFullYear()}</span></footer>

      <AnimatePresence>
        {showRules && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRules(false)}>
          <motion.div className="rules-modal" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowRules(false)}><X size={17}/></button><span className="eyebrow">A MOMENT BEFORE YOU BEGIN</span><h2>How to play</h2>
            <ol><li><b>Choose a mode.</b><span>Group mode supports 2–10 named players. Free-for-all needs no names.</span></li><li><b>Draw a question.</b><span>The game shuffles all {TOTAL.toLocaleString('en-US')} questions and reveals them without repeats.</span></li><li><b>Find your voice.</b><span>In group mode, one player is randomly selected to answer each question.</span></li><li><b>Respect the room.</b><span>Anyone can skip. No one should be pressured to share something personal.</span></li></ol>
            <button className="start-button" onClick={() => setShowRules(false)}>GOT IT <Check size={16}/></button>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </main>
  )
}

export default App
