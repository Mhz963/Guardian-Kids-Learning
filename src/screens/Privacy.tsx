import { Page } from '../ui/kit'

/* The privacy policy inside the app. It shows public/privacy.html, the same page Google Play links to on the
 * website, so there is one policy to keep up to date. It ships inside the app, so it opens offline too. */
export default function Privacy() {
  return (
    <Page title="Privacy" titleUr="رازداری" bg="home" back={-1}>
      <div className="card" style={{ padding: 0, overflow: 'hidden', maxWidth: 820, margin: '0 auto' }}>
        <iframe src={`${import.meta.env.BASE_URL}privacy.html`} title="Privacy policy"
          style={{ display: 'block', width: '100%', height: 'calc(100dvh - 140px - var(--sat) - var(--sab))', border: 0, background: '#FFF8EC' }} />
      </div>
    </Page>
  )
}
