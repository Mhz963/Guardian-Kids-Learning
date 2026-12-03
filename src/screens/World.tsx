import { useNavigate } from 'react-router-dom'
import { sayBi } from '../audio'
import { WORLD } from '../data'
import { useStore } from '../store'
import { Page, Tile } from '../ui/kit'

export default function World() {
  const nav = useNavigate()
  const { settings } = useStore()
  return (
    <Page title="My World" titleUr="میری دنیا" bg="forest" back="/home">
      <div className="grid big">
        {WORLD.map(c => (
          <Tile key={c.id} art={c.items.find(i => i.art)?.art} en={c.en} ur={c.ur} color={c.color} artSize={110}
            onClick={() => { sayBi(c, settings.lang); nav(`/world/${c.id}`) }} />
        ))}
      </div>
    </Page>
  )
}
