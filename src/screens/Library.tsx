import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sfx } from '../audio'
import { deleteItem, listItems, type LibraryItem } from '../library'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import { BiLabel, Page } from '../ui/kit'

/* My Library: everything the child has saved on this device, newest first. Tap a picture to carry on with it. */
export default function Library() {
  const nav = useNavigate()
  const { profile } = useStore()
  const [items, setItems] = useState<LibraryItem[] | null>(null)
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [ask, setAsk] = useState<LibraryItem | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    listItems(profile?.id ?? null).then(setItems).catch(() => { setItems([]); setFailed(true) })
  }, [profile?.id])
  // small pictures for the shelf; freed again when the page closes
  useEffect(() => {
    if (!items) return
    const u = Object.fromEntries(items.map(i => [i.id, URL.createObjectURL(i.picture)]))
    setUrls(u)
    return () => Object.values(u).forEach(URL.revokeObjectURL)
  }, [items])

  const saveToDevice = (it: LibraryItem) => {
    sfx('pop')
    const a = document.createElement('a')
    a.href = urls[it.id]
    a.download = `my-colouring-${it.page}-${new Date(it.updated).toISOString().slice(0, 10)}.png`
    a.click()
  }
  const remove = async (it: LibraryItem) => {
    await deleteItem(it.id)
    sfx('whoosh')
    setAsk(null)
    setItems(v => v?.filter(x => x.id !== it.id) ?? null)
  }
  const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <Page title="My Library" titleUr="میری لائبریری" bg="candy" back="/home">
      <p className="center" style={{ margin: '0 0 12px', fontWeight: 700, opacity: .75, textAlign: 'center' }}>
        Your saved pictures live on this device. Tap one to carry on colouring
      </p>
      {failed && <div className="card center">This device does not allow saving pictures here</div>}
      {items && items.length === 0 && !failed && (
        <div className="card center" style={{ gap: 10 }}>
          <BiLabel en="Nothing saved yet" ur="ابھی کچھ محفوظ نہیں" size={22} />
          <span style={{ opacity: .75 }}>Colour a picture and press Save</span>
          <button className="btn" onClick={() => { sfx('pop'); nav('/colouring') }}><Icon.pencil /> Start colouring</button>
        </div>
      )}
      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill, minmax(min(210px, 100%), 1fr))' }}>
        {items?.map(it => (
          <div key={it.id} className="card pop-in" style={{ padding: 8, display: 'grid', gap: 6 }}>
            <button onClick={() => { sfx('pop'); nav(`/colouring/edit/${it.id}`) }} aria-label="Open to keep colouring"
              style={{ border: 0, padding: 0, background: '#fff', borderRadius: 12, cursor: 'pointer', aspectRatio: '1', overflow: 'hidden' }}>
              {urls[it.id] && <img src={urls[it.id]} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />}
            </button>
            <span style={{ fontSize: 13, fontWeight: 700, opacity: .65, textAlign: 'center' }}>{when(it.updated)}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn mint" style={{ flex: 1, padding: '6px 8px', fontSize: 14, justifyContent: 'center' }} onClick={() => { sfx('pop'); nav(`/colouring/edit/${it.id}`) }}><Icon.pencil /> Edit</button>
              <button className="btn white" style={{ padding: '6px 8px', fontSize: 14 }} onClick={() => saveToDevice(it)} aria-label="Save a copy to this device" title="Save a copy to this device">Copy</button>
              <button className="btn white" style={{ padding: '6px 8px' }} onClick={() => { sfx('tap'); setAsk(it) }} aria-label="Delete" title="Delete"><Icon.eraser /></button>
            </div>
          </div>
        ))}
      </div>

      {ask && (
        <div className="overlay" onClick={() => setAsk(null)}>
          <div className="card center pop-in" style={{ gap: 10, maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            {urls[ask.id] && <img src={urls[ask.id]} alt="" style={{ width: 140, height: 140, objectFit: 'contain', borderRadius: 12, background: '#fff' }} />}
            <BiLabel en="Delete this picture?" ur="یہ تصویر مٹا دیں؟" size={22} />
            <span style={{ opacity: .75, textAlign: 'center' }}>It cannot be brought back</span>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn white" onClick={() => setAsk(null)}>Keep it</button>
              <button className="btn" style={{ background: '#FF8A80' }} onClick={() => remove(ask)}><Icon.eraser /> Delete</button>
            </div>
          </div>
        </div>
      )}
    </Page>
  )
}
