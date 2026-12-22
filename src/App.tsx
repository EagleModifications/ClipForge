import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, AudioLines, Bell, Check, ChevronDown, CircleHelp,
  Clapperboard, Clock3, Command, Cpu, FolderOpen, Gamepad2, HardDrive,
  LayoutDashboard, Library, Monitor, MoreHorizontal, Play, Plus, RefreshCw,
  Settings as SettingsIcon, ShieldCheck, SlidersHorizontal, Sparkles, Video,
  Volume2, X, Zap, Minus, Square
} from "lucide-react";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { defaultSettings, initialClips } from "./data";
import type { AppSettings, Clip, Page } from "./types";

type UpdateState = "idle" | "checking" | "available" | "installing" | "up-to-date" | "error";

const pageIcons = {
  Home: LayoutDashboard,
  Clips: Library,
  Recording: Video,
  Settings: SettingsIcon
};

function App() {
  const [page, setPage] = useState<Page>("Home");
  const [clips, setClips] = useState<Clip[]>(() => {
    try { return JSON.parse(localStorage.getItem("clipforge-clips") || "null") || initialClips; }
    catch { return initialClips; }
  });
  const [settings, setSettings] = useState<AppSettings>(() => {
    try { return { ...defaultSettings, ...JSON.parse(localStorage.getItem("clipforge-settings") || "{}") }; }
    catch { return defaultSettings; }
  });
  const [isRecording, setIsRecording] = useState(false);
  const [updateState, setUpdateState] = useState<UpdateState>("idle");
  const [updateVersion, setUpdateVersion] = useState("");
  const [updateNotes, setUpdateNotes] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [showUpdate, setShowUpdate] = useState(false);
  const [toast, setToast] = useState("");
  const [showSetup, setShowSetup] = useState(() => localStorage.getItem("clipforge-setup-complete") !== "true");

  useEffect(() => localStorage.setItem("clipforge-settings", JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem("clipforge-clips", JSON.stringify(clips)), [clips]);
  useEffect(() => {
    const timer = window.setTimeout(() => { void checkForUpdates(true); }, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  const updateSetting = <K extends keyof AppSettings,>(key: K, value: AppSettings[K]) =>
    setSettings(current => ({ ...current, [key]: value }));

  async function checkForUpdates(silent = false) {
    if (updateState === "checking" || updateState === "installing") return;
    setUpdateState("checking");
    setUpdateError("");
    try {
      const update = await check();
      if (update) {
        setUpdateVersion(update.version);
        setUpdateNotes(typeof update.body === "string" ? update.body : "A new version of ClipForge is available.");
        setUpdateState("available");
        setShowUpdate(true);
      } else {
        setUpdateState("up-to-date");
        if (!silent) notify("You're running the latest version.");
      }
    } catch (error) {
      setUpdateState("error");
      setUpdateError(String(error));
      if (!silent) notify(`Update check failed: ${String(error)}`);
    }
  }

  async function installUpdate() {
    setUpdateState("installing");
    try {
      const update = await check();
      if (!update) {
        setUpdateState("up-to-date");
        setShowUpdate(false);
        notify("You're already up to date.");
        return;
      }
      await update.downloadAndInstall();
      await relaunch();
    } catch (error) {
      setUpdateState("error");
      setUpdateError(String(error));
    }
  }

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function saveDemoClip() {
    const newClip: Clip = {
      id: Date.now(), title: "New gameplay clip", game: "Desktop capture (demo)",
      duration: `00:${String(settings.replayLength).padStart(2, "0")}`,
      date: "Just now", size: "—", color: "purple"
    };
    setClips(current => [newClip, ...current]);
    notify("Demo clip added to your library.");
  }

  const totalStorage = useMemo(() => clips.reduce((sum, clip) => sum + (Number.parseInt(clip.size) || 0), 0), [clips]);
  const PageIcon = pageIcons[page];

  return (
    <div className="app-shell">
      <div className="custom-titlebar" data-tauri-drag-region onDoubleClick={() => void getCurrentWindow().toggleMaximize()}>
        <div className="titlebar-brand" data-tauri-drag-region><div className="titlebar-mark"><Clapperboard size={13}/></div><span data-tauri-drag-region>ClipForge</span></div>
        <div className="titlebar-controls">
          <button className="titlebar-control" aria-label="Minimize" onClick={() => void getCurrentWindow().minimize()}><Minus size={14}/></button>
          <button className="titlebar-control" aria-label="Maximize" onClick={() => void getCurrentWindow().toggleMaximize()}><Square size={11}/></button>
          <button className="titlebar-control close" aria-label="Close" onClick={() => void getCurrentWindow().close()}><X size={15}/></button>
        </div>
      </div>
      <div className="app-workspace">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Clapperboard size={19} /></div>
          <div><div className="brand-name">clipforge<span>.</span></div><div className="brand-caption">GAME CAPTURE</div></div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {(["Home", "Clips", "Recording"] as Page[]).map(item => {
            const Icon = pageIcons[item];
            return <button key={item} className={`nav-item ${page === item ? "active" : ""}`} onClick={() => setPage(item)}>
              <Icon size={17} /><span>{item}</span>{item === "Clips" && <span className="nav-count">{clips.length}</span>}
            </button>;
          })}
        </nav>
        <div className="nav-label settings-label">PREFERENCES</div>
        <nav className="nav-list">
          <button className={`nav-item ${page === "Settings" ? "active" : ""}`} onClick={() => setPage("Settings")}><SettingsIcon size={17} /><span>Settings</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-top"><HardDrive size={15}/><span>LOCAL STORAGE</span><span className="storage-dot"/></div>
            <div className="storage-value">{(totalStorage / 1024).toFixed(2)} GB <span>used by clips</span></div>
            <div className="storage-track"><div style={{ width: `${Math.min(100, Math.max(5, totalStorage / 30))}%` }}/></div>
            <div className="storage-path">{settings.savePath}</div>
          </div>
          <div className="profile-row"><div className="avatar">CF</div><div className="profile-text"><strong>Local profile</strong><span>No account connected</span></div><MoreHorizontal size={18} className="muted-icon"/></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb"><span>CLIPFORGE</span><span className="crumb-slash">/</span><strong>{page.toUpperCase()}</strong></div>
          <div className="top-actions">
            <div className="version-pill"><span/> v0.1.2</div>
            <button className="icon-button" title="Check for updates" onClick={() => void checkForUpdates(false)}><RefreshCw size={16} className={updateState === "checking" ? "spin" : ""}/></button>
            <button className="icon-button" title="Notifications" onClick={() => notify("You're all caught up.")}><Bell size={16}/></button>
          </div>
        </header>

        <div className="page-content">
          {page === "Home" && <HomePage isRecording={isRecording} clips={clips} settings={settings} onRecord={() => { setIsRecording(!isRecording); notify(isRecording ? "Recording paused (demo)." : "Capture preview started (demo)."); }} onSave={saveDemoClip} onNavigate={setPage}/>}
          {page === "Clips" && <ClipsPage clips={clips} onDelete={id => setClips(current => current.filter(c => c.id !== id))} onAdd={saveDemoClip} />}
          {page === "Recording" && <RecordingPage settings={settings} updateSetting={updateSetting} isRecording={isRecording} onRecord={() => setIsRecording(!isRecording)} />}
          {page === "Settings" && <SettingsPage settings={settings} updateSetting={updateSetting} onCheck={() => void checkForUpdates(false)} updateState={updateState} updateError={updateError} />}
        </div>
        <footer className="statusbar"><div><span className="status-led"/>{isRecording ? "CAPTURE PREVIEW ACTIVE" : "READY"}<span className="status-separator"/>LOCAL MODE</div><div><ShieldCheck size={13}/> Your clips stay on this device</div></footer>
      </main>
      </div>

      {showSetup && <SetupWizard settings={settings} updateSetting={updateSetting} onComplete={() => { localStorage.setItem("clipforge-setup-complete", "true"); setShowSetup(false); notify("ClipForge is ready to go."); }} />}
      {showUpdate && <div className="modal-backdrop"><div className="update-modal">
        <button className="modal-close" onClick={() => setShowUpdate(false)}><X size={17}/></button>
        <div className="update-icon"><ArrowDownToLine size={22}/></div>
        <div className="eyebrow">SOFTWARE UPDATE</div>
        <h2>{updateState === "installing" ? "Installing update" : "A fresh version is ready."}</h2>
        <p>ClipForge {updateVersion} is available. Your clips and settings will stay right where they are.</p>
        {updateNotes && <div className="release-notes">{updateNotes}</div>}
        {updateError && <div className="error-text">{updateError}</div>}
        <div className="modal-actions"><button className="button secondary" onClick={() => setShowUpdate(false)}>Later</button><button className="button primary" disabled={updateState === "installing"} onClick={() => void installUpdate()}>{updateState === "installing" ? "Installing…" : "Update & restart"}<ArrowDownToLine size={15}/></button></div>
      </div></div>}
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    </div>
  );
}


function SetupWizard({ settings, updateSetting, onComplete }: {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onComplete: () => void;
}) {
  const [step, setStep] = useState(0);
  const steps = ["Welcome", "Quality", "Storage", "Audio", "Shortcut"];
  const next = () => step === steps.length - 1 ? onComplete() : setStep(value => value + 1);
  const back = () => setStep(value => Math.max(0, value - 1));

  return <div className="setup-backdrop">
    <section className="setup-window" role="dialog" aria-modal="true" aria-labelledby="setup-title">
      <div className="setup-topline"><div className="setup-brand"><span className="setup-logo"><Clapperboard size={18}/></span><span>clipforge<span className="brand-period">.</span></span></div><span className="setup-step-label">QUICK SETUP · {step + 1} OF {steps.length}</span></div>
      <div className="setup-progress">{steps.map((item, index) => <span key={item} className={index <= step ? "complete" : ""}/>)}</div>
      {step === 0 && <div className="setup-content"><div className="setup-illustration"><div className="setup-orbit orbit-a"/><div className="setup-orbit orbit-b"/><div className="setup-icon"><Clapperboard size={36}/></div><span className="setup-chip">LOCAL · PRIVATE · READY</span></div><div className="setup-kicker">WELCOME TO CLIPFORGE</div><h1 id="setup-title">Keep the moments<br/><span>worth remembering.</span></h1><p>Let's get your capture preferences set up. You can change everything later in Settings.</p></div>}
      {step === 1 && <div className="setup-content"><div className="setup-kicker">01 / CAPTURE QUALITY</div><h1 id="setup-title">Choose your<br/><span>recording quality.</span></h1><p>Start with a quality preset. You can fine-tune resolution and frame rate later.</p><div className="setup-options quality-options">{["720p","1080p","1440p","2160p","Native"].map((quality, index) => <button key={quality} className={`setup-option ${settings.quality === quality ? "selected" : ""}`} onClick={() => updateSetting("quality", quality)}><span className="option-radio"/><strong>{quality}</strong><small>{["Performance", "Balanced", "High detail", "4K Ultra", "Display resolution"][index]}</small></button>)}</div><div className="setup-field"><label>Frame rate</label><div className="setup-choice-row">{[30,60,90,120].map(fps => <button key={fps} className={settings.frameRate === fps ? "selected" : ""} onClick={() => updateSetting("frameRate", fps)}>{fps} FPS</button>)}</div></div></div>}
      {step === 2 && <div className="setup-content"><div className="setup-kicker">02 / CLIP STORAGE</div><h1 id="setup-title">Your clips stay<br/><span>on your PC.</span></h1><p>Choose where ClipForge should save your gameplay clips. Nothing is uploaded to the cloud.</p><div className="setup-storage-card"><div className="setup-storage-icon"><HardDrive size={20}/></div><div className="setup-storage-copy"><strong>Clip save location</strong><span>Local folder on this computer</span></div><span className="setup-local-pill"><span/> LOCAL</span></div><input className="setup-path-input" value={settings.savePath} onChange={event => updateSetting("savePath", event.target.value)} aria-label="Clip save location"/><div className="setup-hint"><ShieldCheck size={15}/> You can change this location at any time in Settings.</div></div>}
      {step === 3 && <div className="setup-content"><div className="setup-kicker">03 / AUDIO SOURCES</div><h1 id="setup-title">Bring the sound<br/><span>with the moment.</span></h1><p>Choose which audio sources you want included in your clips.</p><div className="setup-audio-options"><button className={`setup-audio-option ${settings.gameAudio ? "selected" : ""}`} onClick={() => updateSetting("gameAudio", !settings.gameAudio)}><span className="setup-audio-icon"><Volume2 size={19}/></span><span><strong>Game audio</strong><small>Capture sound from your game.</small></span><span className="setup-check"><Check size={14}/></span></button><button className={`setup-audio-option ${settings.microphone ? "selected" : ""}`} onClick={() => updateSetting("microphone", !settings.microphone)}><span className="setup-audio-icon"><AudioLines size={19}/></span><span><strong>Microphone</strong><small>Include your microphone input.</small></span><span className="setup-check"><Check size={14}/></span></button></div><div className="setup-hint"><CircleHelp size={15}/> Audio device selection will be available with native capture integration.</div></div>}
      {step === 4 && <div className="setup-content"><div className="setup-kicker">04 / SAVE CLIP SHORTCUT</div><h1 id="setup-title">Save a moment<br/><span>in one keypress.</span></h1><p>Choose the shortcut you want to use to save your replay buffer.</p><div className="setup-hotkey"><Command size={19}/><input value={settings.hotkey} onChange={event => updateSetting("hotkey", event.target.value.toUpperCase())} aria-label="Save replay hotkey"/><span>HOTKEY</span></div><div className="setup-hint"><Zap size={15}/> The shortcut is saved as a preference. Global hotkey support requires the native capture integration.</div></div>}
      <div className="setup-footer"><button className="setup-skip" onClick={onComplete}>Skip setup</button><div className="setup-footer-actions">{step > 0 && <button className="button secondary" onClick={back}>Back</button>}<button className="button primary" onClick={next}>{step === steps.length - 1 ? "Finish setup" : step === 0 ? "Get started" : "Continue"}<span>→</span></button></div></div>
    </section>
  </div>;
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function HomePage({ isRecording, clips, settings, onRecord, onSave, onNavigate }: {
  isRecording: boolean; clips: Clip[]; settings: AppSettings; onRecord: () => void; onSave: () => void; onNavigate: (p: Page) => void;
}) {
  return <>
    <PageHeading eyebrow="YOUR SPACE" title="Good afternoon." description="Your gameplay, captured and kept local." action={<button className="button secondary" onClick={() => onNavigate("Settings")}><SlidersHorizontal size={15}/> Preferences</button>}/>
    <section className="hero-card">
      <div className="hero-glow"/>
      <div className="hero-copy"><div className="live-label"><span className={isRecording ? "pulse-dot" : "idle-dot"}/>{isRecording ? "CAPTURE PREVIEW ACTIVE" : "READY WHEN YOU ARE"}</div>
        <h2>Make the moment<br/><span>worth keeping.</span></h2>
        <p>Save your best gameplay moments. No uploads, no accounts, just your clips on your PC.</p>
        <div className="hero-actions"><button className="button primary" onClick={onRecord}>{isRecording ? <X size={16}/> : <Play size={16} />}{isRecording ? "Stop preview" : "Start capture preview"}</button><button className="button ghost" onClick={onSave}><Zap size={16}/> Save test clip</button></div>
      </div>
      <div className="hero-visual"><div className="visual-ring ring-one"/><div className="visual-ring ring-two"/><div className="visual-core"><Clapperboard size={42}/></div><div className="visual-tag"><span/> LOCAL RECORDING</div></div>
    </section>
    <div className="section-heading"><div><h3>Overview</h3><p>A quick look at your capture setup.</p></div></div>
    <div className="stats-grid">
      <StatCard icon={<Library size={17}/>} label="SAVED CLIPS" value={String(clips.length).padStart(2, "0")} note="Stored on this device" />
      <StatCard icon={<Clock3 size={17}/>} label="REPLAY BUFFER" value={`${settings.replayLength}s`} note="Configured clip length" />
      <StatCard icon={<Monitor size={17}/>} label="CAPTURE QUALITY" value={settings.quality} note={`${settings.frameRate} frames per second`} />
      <StatCard icon={<HardDrive size={17}/>} label="STORAGE MODE" value="LOCAL" note="No cloud uploads" />
    </div>
    <div className="section-heading recent-heading"><div><h3>Recent clips</h3><p>Your latest saved moments.</p></div><button className="text-button" onClick={() => onNavigate("Clips")}>View library <span>→</span></button></div>
    <div className="recent-list">{clips.slice(0, 3).map(clip => <ClipRow key={clip.id} clip={clip}/>)}</div>
  </>;
}

function StatCard({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return <div className="stat-card"><div className="stat-top">{icon}<span>{label}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}

function ClipRow({ clip }: { clip: Clip }) {
  return <div className="clip-row"><div className={`clip-thumb ${clip.color}`}><Play size={17} fill="currentColor"/></div><div className="clip-info"><strong>{clip.title}</strong><span>{clip.game}</span></div><div className="clip-meta">{clip.date}</div><div className="clip-duration">{clip.duration}</div><div className="clip-size">{clip.size}</div><button className="row-more" title="More options"><MoreHorizontal size={18}/></button></div>;
}

function ClipsPage({ clips, onDelete, onAdd }: { clips: Clip[]; onDelete: (id: number) => void; onAdd: () => void }) {
  const [query, setQuery] = useState("");
  const filtered = clips.filter(c => `${c.title} ${c.game}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeading eyebrow="YOUR LIBRARY" title="Clips" description="All your saved moments, stored locally." action={<button className="button primary" onClick={onAdd}><Plus size={16}/> Add demo clip</button>}/>
    <div className="library-toolbar"><div className="search-box"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your clips..."/></div><div className="filter-chip"><SlidersHorizontal size={14}/> All clips <ChevronDown size={13}/></div></div>
    {filtered.length ? <div className="clip-grid">{filtered.map(clip => <div className="clip-card" key={clip.id}><div className={`clip-art ${clip.color}`}><div className="art-grid"/><div className="art-play"><Play size={20} fill="currentColor"/></div><span className="art-duration">{clip.duration}</span></div><div className="clip-card-body"><div><strong>{clip.title}</strong><span>{clip.game}</span></div><button className="row-more" title="Delete clip" onClick={() => onDelete(clip.id)}><X size={16}/></button></div><div className="clip-card-footer"><span>{clip.date}</span><span>{clip.size}</span></div></div>)}</div> : <div className="empty-state"><Library size={28}/><h3>No clips found</h3><p>Try another search or save a demo clip from the dashboard.</p></div>}
    <div className="local-note"><ShieldCheck size={16}/><span><strong>Private by default.</strong> Your clip library is stored on this PC. ClipForge does not upload your footage.</span></div>
  </>;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <div className="field"><div className="field-label"><label>{label}</label>{hint && <span>{hint}</span>}</div>{children}</div>;
}
function SelectField({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return <div className="select-wrap"><select value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select><ChevronDown size={14}/></div>;
}
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return <button className={`toggle ${checked ? "on" : ""}`} onClick={() => onChange(!checked)} aria-pressed={checked}><span/></button>;
}
function RecordingPage({ settings, updateSetting, isRecording, onRecord }: { settings: AppSettings; updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void; isRecording: boolean; onRecord: () => void }) {
  return <>
    <PageHeading eyebrow="CAPTURE CONFIGURATION" title="Recording" description="Tune how ClipForge will capture your gameplay." action={<button className={`button ${isRecording ? "secondary" : "primary"}`} onClick={onRecord}>{isRecording ? "Stop preview" : "Start preview"}</button>}/>
    <div className="settings-layout"><div className="settings-main">
      <div className="settings-card"><div className="card-title"><Video size={17}/><div><h3>Replay buffer</h3><p>How much recent gameplay to keep ready.</p></div></div>
        <Field label="Replay duration" hint="Seconds saved when you clip"><SelectField value={String(settings.replayLength)} onChange={v => updateSetting("replayLength", Number(v))} options={["15","30","60","90","120","180","300"]}/></Field>
        <Field label="Capture quality"><SelectField value={settings.quality} onChange={v => updateSetting("quality", v)} options={["720p","1080p","1440p","2160p","Native"]}/></Field>
        <Field label="Frame rate"><SelectField value={String(settings.frameRate)} onChange={v => updateSetting("frameRate", Number(v))} options={["30","60","90","120"]}/></Field>
      </div>
      <div className="settings-card"><div className="card-title"><AudioLines size={17}/><div><h3>Audio sources</h3><p>Choose which audio to include in clips.</p></div></div>
        <div className="toggle-row"><div className="toggle-icon"><Volume2 size={16}/></div><div className="toggle-copy"><strong>Game audio</strong><span>Capture sound from your game.</span></div><Toggle checked={settings.gameAudio} onChange={v => updateSetting("gameAudio", v)}/></div>
        <div className="toggle-row"><div className="toggle-icon"><AudioLines size={16}/></div><div className="toggle-copy"><strong>Microphone</strong><span>Include your microphone input.</span></div><Toggle checked={settings.microphone} onChange={v => updateSetting("microphone", v)}/></div>
      </div>
    </div><aside className="settings-aside"><div className="info-card"><div className="info-icon"><Zap size={18}/></div><h3>Built for your hardware</h3><p>Hardware-accelerated encoding will be available when the native capture engine is connected.</p><div className="info-line"><Cpu size={14}/> GPU encoder <span>Coming soon</span></div></div></aside></div>
  </>;
}
function SettingsPage({ settings, updateSetting, onCheck, updateState, updateError }: { settings: AppSettings; updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void; onCheck: () => void; updateState: UpdateState; updateError: string }) {
  return <>
    <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="Manage your storage, shortcuts and application preferences."/>
    <div className="settings-layout"><div className="settings-main">
      <div className="settings-card"><div className="card-title"><FolderOpen size={17}/><div><h3>Storage</h3><p>Your recordings never leave your device.</p></div></div>
        <Field label="Clip save location" hint="Local folder on your PC"><input className="text-input" value={settings.savePath} onChange={e => updateSetting("savePath", e.target.value)}/></Field>
        <div className="path-hint"><ShieldCheck size={14}/> Files are saved locally. Cloud sync is not enabled.</div>
      </div>
      <div className="settings-card"><div className="card-title"><Command size={17}/><div><h3>Keyboard shortcuts</h3><p>Save a clip without leaving your game.</p></div></div>
        <Field label="Save replay hotkey"><input className="text-input short-input" value={settings.hotkey} onChange={e => updateSetting("hotkey", e.target.value.toUpperCase())}/></Field>
        <p className="field-footnote">Hotkey configuration is saved as a preference. Global shortcut registration is part of the upcoming native capture integration.</p>
      </div>
      <div className="settings-card"><div className="card-title"><SettingsIcon size={17}/><div><h3>Application</h3><p>Control how ClipForge behaves on your PC.</p></div></div>
        <div className="toggle-row"><div className="toggle-icon"><Zap size={16}/></div><div className="toggle-copy"><strong>Launch on startup</strong><span>Open ClipForge when Windows starts.</span></div><Toggle checked={settings.startWithWindows} onChange={v => updateSetting("startWithWindows", v)}/></div>
      </div>
      <div className="settings-card"><div className="card-title"><RefreshCw size={17}/><div><h3>Updates</h3><p>Keep ClipForge up to date automatically.</p></div></div>
        <div className="update-row"><div><strong>ClipForge v0.1.2</strong><span>{updateState === "checking" ? "Checking for updates…" : updateState === "error" ? updateError || "Update check failed" : updateState === "up-to-date" ? "You are running the latest version" : "Automatic update checks enabled"}</span></div><button className="button secondary small" onClick={onCheck}><RefreshCw size={14}/> Check now</button></div>
      </div>
    </div><aside className="settings-aside"><div className="info-card"><div className="info-icon"><ShieldCheck size={18}/></div><h3>Your privacy matters</h3><p>ClipForge is designed around local-first recording. Your videos and settings remain on your computer.</p><div className="privacy-list"><span><Check size={14}/> Local clip storage</span><span><Check size={14}/> No account required</span><span><Check size={14}/> No automatic uploads</span></div></div></aside></div>
  </>;
}

export default App;
