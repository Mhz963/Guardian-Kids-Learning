import { lazy, Suspense, useEffect, useMemo } from 'react'
import ScreenGuard from './ui/ScreenGuard'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ART_IDS } from './art'
import { playMusic, stopMusic, unlockAudio } from './audio'
import Noor from './noor/Noor'
import { StoreProvider, useStore } from './store'
import { CelebrationLayer } from './ui/kit'
import RestScreen from './screens/RestScreen'
import Welcome from './screens/Welcome'
import Home from './screens/Home'

const Songs = lazy(() => import('./screens/Songs'))
const Privacy = lazy(() => import('./screens/Privacy'))
const SongPlayer = lazy(() => import('./screens/SongPlayer'))
const Phonics = lazy(() => import('./screens/Phonics'))
const Letter = lazy(() => import('./screens/Letter'))
const Qaida = lazy(() => import('./screens/Qaida'))
const QaidaLetter = lazy(() => import('./screens/QaidaLetter'))
const Trace = lazy(() => import('./screens/Trace'))
const Numbers = lazy(() => import('./screens/Numbers'))
const World = lazy(() => import('./screens/World'))
const Category = lazy(() => import('./screens/Category'))
const ColoursShapes = lazy(() => import('./screens/ColoursShapes'))
const Games = lazy(() => import('./screens/Games'))
const Game = lazy(() => import('./games/GameRouter'))
const Colouring = lazy(() => import('./screens/Colouring'))
const Library = lazy(() => import('./screens/Library'))
const Music = lazy(() => import('./screens/Music'))
const Stories = lazy(() => import('./screens/Stories'))
const StoryReader = lazy(() => import('./screens/StoryReader'))
const Poems = lazy(() => import('./screens/Poems'))
const PoemPlayer = lazy(() => import('./screens/PoemPlayer'))
const Arabic = lazy(() => import('./screens/Arabic'))
const SurahReader = lazy(() => import('./screens/Arabic').then(m => ({ default: m.SurahReader })))
const Everyday = () => import('./screens/Everyday')
const TimeScreen = lazy(() => Everyday().then(m => ({ default: m.TimeScreen })))
const WeatherScreen = lazy(() => Everyday().then(m => ({ default: m.WeatherScreen })))
const OppositesScreen = lazy(() => Everyday().then(m => ({ default: m.OppositesScreen })))
const MathsScreen = lazy(() => Everyday().then(m => ({ default: m.MathsScreen })))
const MoneyScreen = lazy(() => Everyday().then(m => ({ default: m.MoneyScreen })))
const UrduReading = lazy(() => import('./screens/UrduReading'))
const Computers = lazy(() => import('./screens/Computers'))
const Habits = lazy(() => import('./screens/Habits'))
const LifeSkills = lazy(() => import('./screens/LifeSkills'))
const Islamic = lazy(() => import('./screens/Islamic'))
const Stickers = lazy(() => import('./screens/Stickers'))
const Certificate = lazy(() => import('./screens/Stickers').then(m => ({ default: m.Certificate })))
const Parents = lazy(() => import('./screens/Parents'))
const NoorLab = lazy(() => import('./screens/NoorLab'))

function Loading() {
  return (
    <div className="center" style={{ minHeight: '100dvh', background: '#FFF8EC' }}>
      <Noor mood="fly" size={140} />
    </div>
  )
}

/** Picks background music by area: songs and stories manage their own audio. */
function MusicDirector() {
  const loc = useLocation()
  useEffect(() => {
    const p = loc.pathname
    if (p.startsWith('/songs/') || p.startsWith('/music')) return
    if (p.startsWith('/poems/')) { stopMusic(); return } // the rhyme video has its own sound
    playMusic(p.startsWith('/stories') || p.startsWith('/poems') ? 'story-loop' : 'theme-loop')
  }, [loc.pathname])
  return null
}

function Guarded() {
  const { profile, overLimit } = useStore()
  const loc = useLocation()
  // the privacy policy is always reachable, with or without a child chosen and after screen time is up
  const open = loc.pathname.startsWith('/parents') || loc.pathname === '/privacy'
  if (!profile && loc.pathname !== '/' && !open) return <Navigate to="/" replace />
  if (overLimit && !open) return <RestScreen />
  return (
    <ScreenGuard place={loc.pathname}>
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/home" element={<Home />} />
        <Route path="/songs" element={<Songs />} />
        <Route path="/songs/:id" element={<SongPlayer />} />
        <Route path="/abc" element={<Phonics />} />
        <Route path="/abc/:letter" element={<Letter />} />
        <Route path="/qaida" element={<Qaida />} />
        <Route path="/qaida/:idx" element={<QaidaLetter />} />
        <Route path="/trace/:script/:idx" element={<Trace />} />
        <Route path="/numbers" element={<Numbers />} />
        <Route path="/world" element={<World />} />
        <Route path="/world/:cat" element={<Category />} />
        <Route path="/colours-shapes" element={<ColoursShapes />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/:game" element={<Game />} />
        <Route path="/colouring" element={<Colouring />} />
        <Route path="/colouring/edit/:itemId" element={<Colouring />} />
        <Route path="/library" element={<Library />} />
        <Route path="/music" element={<Music />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories/:id" element={<StoryReader />} />
        <Route path="/poems" element={<Poems />} />
        <Route path="/poems/:id" element={<PoemPlayer />} />
        <Route path="/arabic" element={<Arabic />} />
        <Route path="/quran/:n" element={<SurahReader />} />
        <Route path="/time" element={<TimeScreen />} />
        <Route path="/weather" element={<WeatherScreen />} />
        <Route path="/opposites" element={<OppositesScreen />} />
        <Route path="/maths" element={<MathsScreen />} />
        <Route path="/money" element={<MoneyScreen />} />
        <Route path="/urdu-reading" element={<UrduReading />} />
        <Route path="/computers" element={<Computers />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/life-skills" element={<LifeSkills />} />
        <Route path="/life-skills/:id" element={<LifeSkills />} />
        <Route path="/islamic" element={<Islamic />} />
        <Route path="/stickers" element={<Stickers />} />
        <Route path="/certificate/:id" element={<Certificate />} />
        <Route path="/parents" element={<Parents />} />
        <Route path="/privacy" element={<Privacy />} />
        {import.meta.env.DEV && <Route path="/noor-lab" element={<NoorLab />} />}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Suspense>
    </ScreenGuard>
  )
}

export default function App() {
  const pool = useMemo(() => ART_IDS, [])
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock)
    return () => window.removeEventListener('pointerdown', unlock)
  }, [])
  return (
    <StoreProvider stickerPool={pool}>
      <HashRouter>
        <MusicDirector />
        <div className="app">
          <Guarded />
          <CelebrationLayer />
        </div>
      </HashRouter>
    </StoreProvider>
  )
}
