import { Navigate, useParams } from 'react-router-dom'
import BubbleGame from './BubbleGame'
import { ColoursGame, CountGame, FindGame, LettersGame, OddGame, QaidaGame, ShadowGame, ShapesGame, SoundsGame } from './ChoiceGames'
import MemoryGame from './MemoryGame'
import SortGame from './SortGame'

export const GAMES: Record<string, () => React.JSX.Element> = {
  find: FindGame,
  memory: MemoryGame,
  sounds: SoundsGame,
  count: CountGame,
  colours: ColoursGame,
  shapes: ShapesGame,
  odd: OddGame,
  shadow: ShadowGame,
  sort: SortGame,
  bubbles: BubbleGame,
  letters: LettersGame,
  qaida: QaidaGame,
}

export default function GameRouter() {
  const { game = '' } = useParams()
  const G = GAMES[game]
  return G ? <G key={game + location.hash} /> : <Navigate to="/games" replace />
}
