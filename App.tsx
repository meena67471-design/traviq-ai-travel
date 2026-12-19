import { useState } from 'react';
import {
  TravelGuideIllustration, ExploreGuideIllustration, HotelIllustration, FoodieIllustration,
  CameraScanIllustration, HistoryIllustration, TranslatorIllustration, VoiceGuideIllustration,
  MapGuideIllustration, TripPlannerIllustration, EmptyStateIllustration, SuccessIllustration,
  useAsyncStatus,
} from './TRAVIQ_Illustrations';
import type { EmptyVariant, VoiceState } from './TRAVIQ_Illustrations';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const SHOWCASE = [
  { tag: 'Home', name: 'Travel companion', desc: 'Backpack, camera and map — gently waving hello.', art: <TravelGuideIllustration title="Traveller waving" /> },
  { tag: 'Explore', name: 'Local guide', desc: 'Points the way to nearby landmarks.', art: <ExploreGuideIllustration title="Local guide with a map" /> },
  { tag: 'Hotels', name: 'Welcome stay', desc: 'Luggage rolls up to a friendly hotel.', art: <HotelIllustration title="Traveller arriving at a hotel" /> },
  { tag: 'Food', name: 'Local flavours', desc: 'A chef stirring, with steam and floating ingredients.', art: <FoodieIllustration title="Chef cooking local food" /> },
  { tag: 'History', name: 'Storyteller', desc: 'Heritage landmarks and a book of stories.', art: <HistoryIllustration title="Heritage storytelling scene" /> },
  { tag: 'Maps', name: 'Map guide', desc: 'A guide points at a gently bouncing marker.', art: <MapGuideIllustration title="Guide pointing at a map marker" /> },
  { tag: 'Trips', name: 'Trip planner', desc: 'Route, destination pins and a packed suitcase.', art: <TripPlannerIllustration title="Traveller planning a route" /> },
];
const EMPTY: { v: EmptyVariant; label: string }[] = [
  { v: 'no-saved', label: 'No saved places' }, { v: 'no-trips', label: 'No trips yet' }, { v: 'no-results', label: 'No search results' },
  { v: 'offline', label: 'No internet' }, { v: 'no-images', label: 'No uploaded images' }, { v: 'no-chat', label: 'No messages' },
];

function ScanDemo() {
  const scan = useAsyncStatus();
  const state = scan.status === 'pending' ? 'scanning' : scan.status === 'success' ? 'found' : scan.status === 'error' ? 'error' : 'idle';
  return (
    <div className="card">
      <span className="tag">AI image recognition</span>
      <div className="art"><CameraScanIllustration state={state} /></div>
      <div className="row">
        <button disabled={scan.status === 'pending'} onClick={() => scan.run(() => sleep(2600))}>Upload a photo</button>
        <button className="ghost" onClick={() => scan.run(async () => { await sleep(1800); throw new Error('no match'); })}>Simulate failure</button>
        <button className="ghost" onClick={scan.reset}>Reset</button>
      </div>
      <div className="status" aria-live="polite">State: <b>{state}</b> — the "found" reaction only appears after the request resolves.</div>
    </div>
  );
}
function TranslateDemo() {
  const t = useAsyncStatus();
  const status = t.status === 'pending' ? 'translating' : t.status === 'success' ? 'done' : 'idle';
  return (
    <div className="card">
      <span className="tag">Language translator</span>
      <div className="art"><TranslatorIllustration status={status} /></div>
      <div className="row">
        <button disabled={t.status === 'pending'} onClick={() => t.run(() => sleep(1600))}>Translate</button>
        <button className="ghost" onClick={t.reset}>Reset</button>
      </div>
      <div className="status" aria-live="polite">State: <b>{status}</b></div>
    </div>
  );
}
function VoiceDemo() {
  const [s, setS] = useState<VoiceState>('idle');
  return (
    <div className="card">
      <span className="tag">AI voice guide</span>
      <div className="art"><VoiceGuideIllustration state={s} /></div>
      <div className="row">
        {(['idle', 'listening', 'speaking'] as const).map((x) => (
          <button key={x} className={s === x ? '' : 'ghost'} onClick={() => setS(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
        ))}
      </div>
    </div>
  );
}
function SuccessDemo() {
  const save = useAsyncStatus();
  const trip = useAsyncStatus();
  return (
    <div className="card">
      <span className="tag">Success states</span>
      <div className="art" style={{ minHeight: 120 }}>
        {save.status === 'success' ? <SuccessIllustration variant="saved" /> : trip.status === 'success' ? <SuccessIllustration variant="trip" /> : <EmptyStateIllustration variant="no-trips" title="Waiting for an action" />}
      </div>
      <div className="row">
        <button className="orange" disabled={save.status === 'pending'} onClick={() => { trip.reset(); save.run(() => sleep(900)); }}>{save.status === 'pending' ? 'Saving…' : 'Save destination'}</button>
        <button disabled={trip.status === 'pending'} onClick={() => { save.reset(); trip.run(() => sleep(1200)); }}>{trip.status === 'pending' ? 'Creating…' : 'Create trip'}</button>
      </div>
      <div className="status" aria-live="polite">Celebrations mount only after the (simulated) request succeeds.</div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <header className="top"><div className="wrap">
        <div className="logo"><svg width="26" height="26" viewBox="0 0 100 100" aria-hidden><rect width="100" height="100" rx="24" fill="#1F4E3D" /><path d="M50 18 L58 42 L82 50 L58 58 L50 82 L42 58 L18 50 L42 42Z" fill="#F2A25C" /></svg>TRAVIQ</div>
        <nav><a href="#demos">Live demos</a><a href="#library">Illustrations</a><a href="#states">Empty states</a></nav>
      </div></header>

      <main className="wrap">
        <div className="hero">
          <div>
            <span className="chip">AI Travel Companion</span>
            <h1>Your friendly guide to <span>every destination.</span></h1>
            <p className="lead">TRAVIQ helps travellers discover places, scan landmarks, hear their history, translate on the go and plan trips — with a guide that feels alive.</p>
            <div className="btns"><a className="btn" href="#demos">Try the live demos</a><a className="btn ghost" href="#library">See all illustrations</a></div>
          </div>
          <TravelGuideIllustration title="Traveller waving hello" />
        </div>

        <section id="demos">
          <h2>Live, state-driven demos</h2>
          <p className="sub">Each illustration reacts to application state. Requests here are simulated with short delays to show the real pattern.</p>
          <div className="demo"><ScanDemo /><TranslateDemo /><VoiceDemo /><SuccessDemo /></div>
          <div className="note">Prefer less motion? Turn on “Reduce motion” in your device settings — every illustration switches to a calm static pose.</div>
        </section>

        <section id="library">
          <h2>Illustration library</h2>
          <p className="sub">One consistent character family, original vector art, transparent backgrounds, a few KB each.</p>
          <div className="grid">
            {SHOWCASE.map((s) => (
              <div className="card" key={s.name}><span className="tag">{s.tag}</span><div className="art">{s.art}</div><h3>{s.name}</h3><p>{s.desc}</p></div>
            ))}
          </div>
        </section>

        <section id="states">
          <h2>Empty states</h2>
          <p className="sub">Friendly, never blank.</p>
          <div className="empty-grid">
            {EMPTY.map((e) => (<div className="card" key={e.v}><div className="art"><EmptyStateIllustration variant={e.v} /></div><h3>{e.label}</h3></div>))}
          </div>
        </section>
      </main>
      <footer><div className="wrap">TRAVIQ — AI-powered smart travel companion. Illustrations are original artwork.</div></footer>
    </>
  );
}
