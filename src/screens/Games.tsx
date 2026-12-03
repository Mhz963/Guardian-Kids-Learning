import { useNavigate } from 'react-router-dom'
import { sayBi } from '../audio'
import { useStore } from '../store'
import { Page, Tile } from '../ui/kit'

const LIST = [
  { id: 'find', en: 'Find it', ur: 'تلاش کریں', art: 'elephant', color: '#FFD966' },
  { id: 'memory', en: 'Memory', ur: 'یادداشت', art: 'gift', color: '#C7B3F5' },
  { id: 'bubbles', en: 'Bubble pop', ur: 'بلبلے', art: 'balloon', color: '#7EC8F2' },
  { id: 'sounds', en: 'Who says that?', ur: 'کون بولتا ہے؟', art: 'cow', color: '#8FDCC2' },
  { id: 'count', en: 'Count', ur: 'گنیں', art: 'apple', color: '#FF8A80' },
  { id: 'sort', en: 'Sort it', ur: 'ترتیب دیں', art: 'box', color: '#FFC9A8' },
  { id: 'shadow', en: 'Shadows', ur: 'سایہ', art: 'giraffe', color: '#B5C7F5' },
  { id: 'odd', en: 'Odd one out', ur: 'مختلف کون؟', art: 'banana', color: '#7ED67A' },
  { id: 'colours', en: 'Colours', ur: 'رنگ', art: 'rainbow', color: '#FFE08A' },
  { id: 'shapes', en: 'Shapes', ur: 'شکلیں', art: 'star', color: '#F5B3D0' },
  { id: 'letters', en: 'Letter match', ur: 'انگریزی حروف', art: 'kite', color: '#A8E6F0' },
  { id: 'qaida', en: 'Haroof match', ur: 'اردو حروف', art: 'book', color: '#BFE8C8' },
]

export default function Games() {
  const nav = useNavigate()
  const { settings, profile } = useStore()
  const list = LIST.filter(g => !(settings.lang === 'en' && g.id === 'qaida') && !(settings.lang === 'ur' && ['letters', 'sounds'].includes(g.id)))
    .filter(g => !(profile?.band === 'little' && ['odd', 'letters', 'qaida'].includes(g.id)))
  return (
    <Page title="Games" titleUr="کھیل" bg="candy" back="/home">
      <div className="grid big">
        {list.map(g => (
          <Tile key={g.id} art={g.art} en={g.en} ur={g.ur} color={g.color} artSize={104}
            onClick={() => { sayBi(g, settings.lang); nav(`/games/${g.id}`) }} />
        ))}
      </div>
    </Page>
  )
}
