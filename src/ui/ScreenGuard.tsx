import { Component, type ReactNode } from 'react'

/* If a screen fails to load (an old cached copy after an update, a dropped connection,
 * or a browser extension blocking a file), never leave a blank page:
 * reload once by itself, and if that does not help, say so with a button to try again. */
const KEY = 'gk-screen-retry'

type Props = { children: ReactNode; place: string }
type State = { failed: boolean }

export default class ScreenGuard extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State { return { failed: true } }

  componentDidCatch(err: unknown) {
    const loadFailed = /dynamically imported module|Importing a module script failed|error loading dynamically|Loading chunk/i.test(String((err as Error)?.message ?? err))
    // one automatic reload per screen, so a stale copy fixes itself without looping
    if (loadFailed && sessionStorage.getItem(KEY) !== this.props.place) {
      sessionStorage.setItem(KEY, this.props.place)
      window.location.reload()
    }
  }

  componentDidUpdate(prev: Props) {
    if (prev.place !== this.props.place && this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page center" style={{ gap: 14, padding: 24, textAlign: 'center' }}>
        <div className="card center" style={{ gap: 10, maxWidth: 440 }}>
          <span style={{ fontSize: 26, fontWeight: 800 }}>This page did not open</span>
          <span className="ur" style={{ fontSize: 22 }}>یہ صفحہ نہیں کھلا</span>
          <span style={{ opacity: .75 }}>Check the internet connection, or turn off any ad blocker for this app, then try again</span>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn" onClick={() => { sessionStorage.removeItem(KEY); window.location.reload() }}>Try again</button>
            <button className="btn white" onClick={() => { sessionStorage.removeItem(KEY); window.location.hash = '#/home'; window.location.reload() }}>Home</button>
          </div>
        </div>
      </div>
    )
  }
}
