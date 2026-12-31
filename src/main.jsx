import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownToLine, ArrowRight, BarChart3, CalendarDays, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Clipboard, Clock3, Droplets, Footprints, Gauge,
  Heart, LayoutDashboard, LogOut, MapPin, Moon, Route, Search, ShieldCheck, Sparkles, Timer,
  Settings as SettingsIcon, UserRound, Weight, X,
} from 'lucide-react';
import './styles.css';

const today = () => new Date().toISOString().slice(0, 10);
const ago = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString().slice(0, 10); };
const P = (name, label = name, kind = 'text', value = '', where = '') => ({ name, label, kind, value, where });

const groups = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'daily', label: 'Daily stats', icon: BarChart3 },
  { id: 'heart', label: 'Heart & recovery', icon: Heart },
  { id: 'sleep', label: 'Sleep', icon: Moon },
  { id: 'body', label: 'Body & goals', icon: Weight },
  { id: 'nutrition', label: 'Nutrition', icon: Droplets },
  { id: 'women', label: "Women's health", icon: Sparkles },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

const endpoints = [
  { group: 'activity', title: 'Search activities', method: 'GET', path: '/activitylist-service/activities/search/activities', desc: 'Browse and filter your recorded workouts.', params: [P('start', 'Page offset', 'number', '0'), P('limit', 'Results per page', 'number', '25'), P('sortOrder', 'Sort order', 'text', 'DESC'), P('startDate', 'From date', 'date', ago(30)), P('endDate', 'To date', 'date', today())] },
  { group: 'profile', title: 'Activity types', method: 'GET', path: '/activity-service/activity/activityTypes/simple', desc: 'List the activity types Garmin supports.' },
  { group: 'activity', title: 'Activity details', method: 'GET', path: '/activity-service/activity/{activityId}', desc: 'Full summary, measurements, and splits for one activity.', params: [P('activityId', 'Activity ID', 'number')] },
  { group: 'activity', title: 'Activity workouts', method: 'GET', path: '/activity-service/activity/{activityId}/workouts', desc: 'Workouts recorded within an activity.', params: [P('activityId', 'Activity ID', 'number')] },
  { group: 'activity', title: 'Activity file', method: 'GET', path: '/download-service/files/activity/{activityId}', desc: 'Download the original activity file.', params: [P('activityId', 'Activity ID', 'number')] },
  { group: 'daily', title: 'Wellness activities', method: 'GET', path: '/wellnessactivity-service/activity/summary/range/{fromDate}/{untilDate}', desc: 'Movement and wellness activity summaries.', params: [P('fromDate', 'From date', 'date', ago(7)), P('untilDate', 'To date', 'date', today())] },
  { group: 'daily', title: 'Daily summary', method: 'GET', path: '/usersummary-service/usersummary/daily', desc: 'Steps, calories, stress, Body Battery, and more.', params: [P('calendarDate', 'Date', 'date', today(), 'query')] },
  { group: 'daily', title: 'Daily summaries', method: 'GET', path: '/usersummary-service/v2/dailysummaries', desc: 'Daily summary history, up to one year.', params: [P('startDate', 'From date', 'date', ago(13), 'query'), P('endDate', 'To date', 'date', today(), 'query')] },
  { group: 'daily', title: 'Steps', method: 'GET', path: '/usersummary-service/stats/steps/daily/{startDate}/{endDate}', desc: 'Daily steps and step goals, up to 28 days.', params: [P('startDate', 'From date', 'date', ago(6)), P('endDate', 'To date', 'date', today())] },
  { group: 'daily', title: 'Stress', method: 'GET', path: '/usersummary-service/stats/stress/daily/{startDate}/{endDate}', desc: 'Daily stress readings, up to 28 days.', params: [P('startDate', 'From date', 'date', ago(6)), P('endDate', 'To date', 'date', today())] },
  { group: 'daily', title: 'Hydration', method: 'GET', path: '/usersummary-service/stats/hydration/daily/{startDate}/{endDate}', desc: 'Daily water intake and hydration goals, up to 31 days.', params: [P('startDate', 'From date', 'date', ago(6)), P('endDate', 'To date', 'date', today())] },
  { group: 'heart', title: 'Heart rate', method: 'GET', path: '/wellness-service/wellness/dailyHeartRate', desc: 'Daily resting, high, and low heart rate.', params: [P('date', 'Date', 'date', today(), 'query')] },
  { group: 'heart', title: 'Heart rate zones', method: 'GET', path: '/biometric-service/heartRateZones/v2', desc: 'Your configured training zones.', params: [P('generateDefaults', 'Generate defaults', 'boolean', 'false', 'query')] },
  { group: 'heart', title: 'HRV daily history', method: 'GET', path: '/hrv-service/hrv/daily/{fromDate}/{toDate}', desc: 'Daily heart rate variability summaries.', params: [P('fromDate', 'From date', 'date', ago(13)), P('toDate', 'To date', 'date', today())] },
  { group: 'heart', title: 'HRV details', method: 'GET', path: '/hrv-service/hrv/{calendarDate}', desc: 'HRV chart and readings for a date.', params: [P('calendarDate', 'Date', 'date', today())] },
  { group: 'heart', title: 'VO₂ max', method: 'GET', path: '/metrics-service/metrics/maxmet/daily/{startDate}/{endDate}', desc: 'Daily aerobic fitness estimates.', params: [P('startDate', 'From date', 'date', ago(30)), P('endDate', 'To date', 'date', today()), P('sport', 'Sport (optional)', 'text', '', 'query')] },
  { group: 'heart', title: 'Fitness age', method: 'GET', path: '/fitnessage-service/fitnessage/v2/{calendarDate}', desc: 'Latest fitness age and contributing components.', params: [P('calendarDate', 'Date', 'date', today()), P('fullHistoryScan', 'Full history scan', 'boolean', 'false', 'query')] },
  { group: 'heart', title: 'Body Battery', method: 'GET', path: '/wellness-service/wellness/bodyBattery/reports/daily', desc: 'Daily charge, drain, and readings (up to 31 days).', params: [P('startDate', 'From date', 'date', ago(6), 'query'), P('endDate', 'To date', 'date', today(), 'query'), P('chunks', 'Chunks (optional)', 'number', '', 'query')] },
  { group: 'heart', title: 'Blood oxygen', method: 'GET', path: '/wellness-service/wellness/daily/spo2acclimation/{calendarDate}', desc: 'Daily SpO₂ and acclimation readings.', params: [P('calendarDate', 'Date', 'date', today())] },
  { group: 'sleep', title: 'Sleep details', method: 'GET', path: '/sleep-service/sleep/dailySleep', desc: 'Sleep stages and measurements for a date.', params: [P('date', 'Date', 'date', today(), 'query')] },
  { group: 'sleep', title: 'Sleep history', method: 'GET', path: '/sleep-service/sleep/dailySleepSummariesByDate', desc: 'Sleep summaries for up to 31 days.', params: [P('startDate', 'From date', 'date', ago(6), 'query'), P('endDate', 'To date', 'date', today(), 'query')] },
  { group: 'body', title: 'Weight entries', method: 'GET', path: '/weight-service/weight/all/{startDate}/{endDate}', desc: 'Weight and body composition measurements.', params: [P('startDate', 'From date', 'date', ago(30)), P('endDate', 'To date', 'date', today())] },
  { group: 'body', title: 'Weight range', method: 'GET', path: '/weight-service/weight/range/{startDate}/{endDate}', desc: 'Daily weights and range averages.', params: [P('startDate', 'From date', 'date', ago(30)), P('endDate', 'To date', 'date', today()), P('includeAll', 'Include all', 'boolean', 'true', 'query')] },
  { group: 'body', title: 'Weight goals', method: 'GET', path: '/goal-service/goal/user/effective/weightgoal/{startDate}/{endDate}', desc: 'Effective weight goals and goal ranges.', params: [P('startDate', 'From date', 'date', ago(30)), P('endDate', 'To date', 'date', today())] },
  { group: 'nutrition', title: 'Food log', method: 'GET', path: '/nutrition-service/food/logs/{date}', desc: 'Nutrition totals, goals, and meal details.', params: [P('date', 'Date', 'date', today()), P('includeGoals', 'Include goals', 'boolean', 'true', 'query'), P('includeNutrition', 'Include nutrition', 'boolean', 'true', 'query'), P('includeMedia', 'Include media', 'boolean', 'false', 'query')] },
  { group: 'women', title: 'Cycle summary', method: 'GET', path: '/periodichealth-service/menstrualcycle/summary/{calendarDate}', desc: 'Cycle phase and predicted dates, when available.', params: [P('calendarDate', 'Date', 'date', today())] },
  { group: 'women', title: 'Cycle day view', method: 'GET', path: '/periodichealth-service/menstrualcycle/dayview/{calendarDate}', desc: 'Daily cycle log and summary.', params: [P('calendarDate', 'Date', 'date', today()), P('todayDate', 'Today date', 'date', today(), 'query'), P('reducedResponse', 'Reduced response', 'boolean', 'false', 'query'), P('skipbm', 'Skip biometrics', 'boolean', 'false', 'query'), P('includeAnalysis', 'Include analysis', 'boolean', 'true', 'query')] },
  { group: 'profile', title: 'Profile settings', method: 'GET', path: '/userprofile-service/userprofile/settings', desc: 'Display preferences, units, and time zone.' },
];

async function api(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try { const body = await response.json(); message = body.error || message; } catch { /* use status */ }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  const type = response.headers.get('content-type') || '';
  if (type.includes('json')) return response.json();
  return response.arrayBuffer();
}

function makeRequest(endpoint, values) {
  let path = endpoint.path;
  const query = new URLSearchParams();
  for (const param of endpoint.params || []) {
    const value = values[param.name];
    if (value === undefined || value === '') continue;
    if (path.includes(`{${param.name}}`)) path = path.replace(`{${param.name}}`, encodeURIComponent(value));
    else query.set(param.name, value);
  }
  return `/api/garmin?path=${encodeURIComponent(path)}${query.size ? `&${query.toString()}` : ''}`;
}

function App() {
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState('overview');
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [coachStatus, setCoachStatus] = useState({ state: 'checking' });

  useEffect(() => {
    api('/api/status').then((x) => setConnected(x.connected)).catch(() => {}).finally(() => setChecking(false));
    api('/api/coach/status').then(setCoachStatus).catch(() => setCoachStatus({ state: 'unavailable', message: 'Could not reach the local AI settings service.' }));
  }, []);
  async function connect(event) {
    event.preventDefault(); setBusy(true); setLoginError('');
    try { await api('/api/connect', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ apiKey }) }); setApiKey(''); setConnected(true); }
    catch (error) { setLoginError(error.message); }
    finally { setBusy(false); }
  }
  async function disconnect() { await fetch('/api/disconnect', { method: 'POST' }); setConnected(false); setSection('overview'); }

  if (checking) return <div className="boot"><div className="brand-mark">f.</div><span>Starting your workspace…</span></div>;
  if (!connected) return <Login apiKey={apiKey} setApiKey={setApiKey} connect={connect} busy={busy} error={loginError} />;
  const selectedGroup = groups.find((g) => g.id === section);
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">f.</div><div><b>fieldnotes</b><span>HEALTH STUDIO</span></div></div>
      <div className="side-label">YOUR DATA</div>
      <nav>{groups.map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)}><Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>{section === item.id && <span className="active-dot" />}</button>; })}</nav>
      <div className="sidebar-bottom"><div className="secure-card"><span className="secure-icon"><ShieldCheck size={17} /></span><div><b>Private by design</b><p>Your key stays on this device.</p></div></div><button className="nav-item logout" onClick={disconnect}><LogOut size={17} /><span>Disconnect Garmin</span></button><div className="version">PERSONAL GARMIN CONNECT API</div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{selectedGroup?.label}</b></div><div className="top-actions"><CoachHeaderAlert status={coachStatus} onClick={() => setSection('settings')}/><span className="connected-pill"><i /> Connected</span><span className="avatar">F</span></div></header>
      <div className="content-wrap">
        {section === 'overview' ? <Overview onNotice={setNotice} /> : section === 'activity' ? <ActivitySection onNotice={setNotice} /> : section === 'settings' ? <SettingsPage status={coachStatus} setStatus={setCoachStatus} /> : <EndpointSection group={selectedGroup} onNotice={setNotice} search={search} setSearch={setSearch} />}
      </div>
    </main>
    {notice && <div className="toast" role="status"><Check size={16} />{notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}
  </div>;
}

function CoachHeaderAlert({ status, onClick }) {
  if (!status || status.state === 'checking') return null;
  if (status.state === 'valid' && status.model) return <span className="coach-header-ready"><i/> AI coach ready</span>;
  const label = status.state === 'valid'
    ? 'Choose an available model in Settings'
    : status.state === 'invalid'
    ? 'OpenAI key invalid · Update in Settings'
    : status.state === 'unavailable'
      ? 'Could not validate AI key · Check Settings'
      : 'AI coach off · Add an OpenAI key in Settings';
  return <button className={`coach-header-alert ${status.state === 'invalid' ? 'invalid' : ''}`} onClick={onClick}><CircleHelp size={13}/><span>{label}</span></button>;
}

function SettingsPage({ status, setStatus }) {
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingModel, setSavingModel] = useState(false);
  const [error, setError] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  async function saveKey(keyToSave) {
    setSaving(true); setError('');
    try { setStatus(await api('/api/coach/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ apiKey: keyToSave }) })); setApiKey(''); setModelSearch(''); setModelPickerOpen(false); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  async function save(event) { event.preventDefault(); await saveKey(apiKey); }
  async function chooseModel(model) {
    setSavingModel(true); setError('');
    try { setStatus(await api('/api/coach/model', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model }) })); setModelSearch(''); setModelPickerOpen(false); }
    catch (e) { setError(e.message); }
    finally { setSavingModel(false); }
  }
  const filteredModels = (status.models || []).filter((model) => model.toLowerCase().includes(modelSearch.trim().toLowerCase()));
  const stateText = status.state === 'valid' && status.model ? 'Your OpenAI API key is valid. The AI coach is ready.'
    : status.state === 'valid' ? 'Your OpenAI API key is valid. Choose a model to enable coaching.'
    : status.state === 'invalid' ? status.message || 'OpenAI rejected this API key. Enter a valid key.'
      : status.state === 'unavailable' ? status.message || 'The key could not be checked. Try again.'
        : status.state === 'checking' || status.state === 'unvalidated' ? 'Checking the OpenAI API key…'
          : 'No OpenAI API key is saved. The AI coach is off.';
  return <>
    <div className="page-heading settings-heading"><div><div className="eyebrow">PREFERENCES / AI COACH</div><h1>Settings</h1><p>Configure the API key used to analyze your running activities.</p></div></div>
    <div className="settings-layout"><section className="panel settings-card"><div className="settings-card-head"><div><div className="panel-kicker">OPENAI CONNECTION</div><h2>AI running coach</h2></div><span className={`settings-state-chip ${status.state}`}>{status.state === 'valid' ? <><Check size={13}/> Valid</> : status.state === 'invalid' ? <><X size={13}/> Invalid</> : status.state === 'unavailable' ? <><CircleHelp size={13}/> Check failed</> : <><CircleHelp size={13}/> Not configured</>}</span></div>
      <p className="settings-description">Enter an OpenAI API key to receive coaching feedback when you open a running activity. The app validates it before enabling analysis.</p>
      <form className="settings-form" onSubmit={save}><label htmlFor="openai-key">OpenAI API key</label><div className="settings-key-input"><ShieldCheck size={16}/><input id="openai-key" type="password" autoComplete="new-password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your OpenAI API key"/><span>HIDDEN</span></div><div className="settings-key-hint">Keys are never shown again after saving. Enter a new key to replace the current one.</div>{error && <div className="error-box settings-error">{error}</div>}<div className="settings-buttons"><button className="primary-button" disabled={saving || !apiKey.trim()}>{saving ? <><span className="spinner"/> Validating…</> : <>Save &amp; validate <ArrowRight size={15}/></>}</button>{status.state !== 'missing' && <button className="remove-key-button" type="button" disabled={saving} onClick={() => saveKey('')}>Remove key</button>}</div></form>
      <div className={`settings-result ${status.state}`}><span className="settings-result-icon">{status.state === 'valid' ? <Check size={15}/> : status.state === 'invalid' ? <X size={15}/> : <CircleHelp size={15}/>}</span><span>{stateText}</span></div>
      {status.state === 'valid' && <div className="model-picker"><label htmlFor="openai-model-search">Available models for this key</label><div className="model-combobox"><Search size={15}/><input id="openai-model-search" role="combobox" aria-expanded={modelPickerOpen} aria-controls="openai-model-options" aria-autocomplete="list" value={modelSearch} disabled={savingModel} placeholder={status.model ? `Selected: ${status.model}` : 'Search available models'} onFocus={() => setModelPickerOpen(true)} onBlur={() => setTimeout(() => setModelPickerOpen(false), 120)} onChange={(event) => { setModelSearch(event.target.value); setModelPickerOpen(true); }} onKeyDown={(event) => { if (event.key === 'Escape') setModelPickerOpen(false); if (event.key === 'Enter' && filteredModels.length) { event.preventDefault(); chooseModel(filteredModels[0]); } }}/><ChevronDown size={14} className={modelPickerOpen ? 'model-chevron open' : 'model-chevron'}/></div>{modelPickerOpen && <div id="openai-model-options" className="model-options" role="listbox">{filteredModels.length ? filteredModels.slice(0, 100).map((model) => <button type="button" role="option" aria-selected={status.model === model} className={status.model === model ? 'model-option selected' : 'model-option'} key={model} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseModel(model)}><span>{model}</span>{model === status.defaultModel && <small>DEFAULT</small>}{status.model === model && <Check size={14}/>}</button>) : <div className="model-no-results">No models match “{modelSearch}”.</div>}</div>}<small>{status.defaultModel ? `${status.defaultModel} is selected by default when available.` : 'The default model is not available to this key; choose one from the list.'}</small>{savingModel && <span className="model-saving"><span className="spinner dark"/> Saving model…</span>}</div>}
      {error && status.state === 'valid' && <div className="error-box settings-error">{error}</div>}
    </section><aside className="panel settings-info"><div className="settings-info-icon"><ShieldCheck size={18}/></div><div className="panel-kicker">KEY HANDLING</div><h2>Kept on this device.</h2><p>The API key is sent to the local Node server for validation and kept in server memory. It is not stored in browser storage or written to disk. Restarting the server clears it.</p>{status.state === 'valid' && status.model && <><div className="settings-info-rule"/><p className="settings-model">SELECTED MODEL<b>{status.model}</b></p></>}<p className="settings-small">OpenAI API usage may be billed separately from ChatGPT.</p></aside></div>
  </>;
}

function Login({ apiKey, setApiKey, connect, busy, error }) {
  return <div className="login-page"><div className="login-art"><div className="login-orbit orbit-one"/><div className="login-orbit orbit-two"/><div className="login-art-inner"><div className="brand-mark large">f.</div><div className="art-copy"><span className="eyebrow">A clearer picture of you</span><h2>Your health,<br/>in your own words.</h2><p>Bring your Garmin data together and see the patterns that matter.</p></div><div className="art-signature"><span>FIELDNOTES / 01</span><span>PERSONAL HEALTH STUDIO</span></div></div></div><div className="login-panel"><div className="login-panel-head"><div className="brand compact"><div className="brand-mark">f.</div><div><b>fieldnotes</b><span>HEALTH STUDIO</span></div></div><span className="private-label"><ShieldCheck size={14}/> PRIVATE CONNECTION</span></div><div className="login-form-wrap"><div className="form-kicker">YOUR GARMIN CONNECT</div><h1>Connect your<br/>personal API.</h1><p className="form-intro">Paste your Garmin Personal API key to securely load your health and activity data.</p><form onSubmit={connect}><label htmlFor="api-key">Personal API key</label><div className="input-wrap"><ShieldCheck size={17}/><input id="api-key" type="password" autoComplete="off" placeholder="Paste your API key" value={apiKey} onChange={(e) => setApiKey(e.target.value)} required /></div>{error && <div className="error-box">{error}</div>}<button className="primary-button connect-button" disabled={busy || !apiKey.trim()}>{busy ? <><span className="spinner"/> Connecting…</> : <>Connect Garmin <ArrowRight size={17}/></>}</button></form><div className="how-note"><CircleHelp size={17}/><p>Find or create your key in <b>Garmin Connect → Settings → Personal API Token</b>. Your key is exchanged for a temporary access token and kept in memory by this local app.</p></div><div className="login-foot"><span>READ-ONLY ACCESS</span><span>YOUR DATA STAYS YOURS</span></div></div></div></div>;
}

function Overview({ onNotice }) {
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({});
  const start = ago(days - 1), end = today();
  async function load() {
    setLoading(true); setError('');
    const jobs = [
      ['summary', `/api/garmin?path=${encodeURIComponent('/usersummary-service/v2/dailysummaries')}&startDate=${start}&endDate=${end}`],
      ['sleep', `/api/garmin?path=${encodeURIComponent('/sleep-service/sleep/dailySleepSummariesByDate')}&startDate=${start}&endDate=${end}`],
      ['hrv', `/api/garmin?path=${encodeURIComponent(`/hrv-service/hrv/daily/${start}/${end}`)}`],
      ['battery', `/api/garmin?path=${encodeURIComponent('/wellness-service/wellness/bodyBattery/reports/daily')}&startDate=${start}&endDate=${end}`],
      ['activity', `/api/garmin?path=${encodeURIComponent('/activitylist-service/activities/search/activities')}&start=0&limit=100&startDate=${start}&endDate=${end}&sortOrder=DESC`],
      ['weight', `/api/garmin?path=${encodeURIComponent(`/weight-service/weight/all/${start}/${end}`)}`],
    ];
    const results = await Promise.allSettled(jobs.map(async ([key, url]) => [key, await api(url)]));
    const next = {};
    results.forEach((result) => { if (result.status === 'fulfilled') next[result.value[0]] = result.value[1]; });
    const failed = results.filter((x) => x.status === 'rejected');
    setData(next);
    if (failed.length === results.length) setError(failed[0].reason.message);
    else if (failed.length) setError(`${failed.length} data groups could not be loaded. Some endpoints may not have data for this period.`);
    setLoading(false);
  }
  useEffect(() => { load(); }, [days]);
  const summaries = asArray(data.summary?.data ?? data.summary);
  const latest = summaries.at(-1) || {};
  const activities = asArray(data.activity);
  const sleeps = asArray(data.sleep);
  const avg = (arr, getter) => { const vals = arr.map(getter).filter((x) => Number.isFinite(Number(x))); return vals.length ? vals.reduce((a,b) => a + Number(b), 0) / vals.length : null; };
  const stepsAvg = avg(summaries, (x) => x.totalSteps);
  const sleepAvg = avg(sleeps, (x) => x.sleepTimeSeconds) ? avg(sleeps, (x) => x.sleepTimeSeconds) / 3600 : null;
  const stepSeries = summaries.map((x) => Number(x.totalSteps || 0));
  const recentActivities = activities.slice(0, 4);
  return <>
    <div className="page-heading overview-heading"><div><div className="eyebrow">YOUR PERSONAL HEALTH PICTURE</div><h1>Good to see you.</h1><p>A thoughtful view of your movement, recovery, and everyday rhythms.</p></div><div className="heading-controls"><div className="range-select"><CalendarDays size={15}/><select value={days} onChange={(e) => setDays(Number(e.target.value))}><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="28">Last 28 days</option></select><ChevronDown size={14}/></div><button className="icon-button" onClick={load} title="Refresh data"><span className={loading ? 'refresh-glyph spin' : 'refresh-glyph'}>↻</span></button></div></div>
    {error && <div className="inline-alert"><CircleHelp size={17}/><span>{error}</span><button onClick={() => onNotice('Overview refresh requested')}>Details</button></div>}
    <div className="metrics-grid">
      <MetricCard title="DAILY STEPS" value={loading ? '—' : stepsAvg != null ? Math.round(stepsAvg).toLocaleString() : '—'} unit="steps / day" icon={Footprints} tone="sage" foot={latest.dailyStepGoal ? `Goal · ${Number(latest.dailyStepGoal).toLocaleString()}` : 'Your recent daily average'} data={stepSeries}/>
      <MetricCard title="SLEEP" value={loading ? '—' : sleepAvg != null ? sleepAvg.toFixed(1) : '—'} unit="hours / night" icon={Moon} tone="lilac" foot={`${sleeps.length || 0} nights in range`} data={sleeps.map((x) => Number(x.sleepTimeSeconds || 0) / 3600)}/>
      <MetricCard title="ACTIVITIES" value={loading ? '—' : activities.length.toString()} unit="sessions" icon={Activity} tone="peach" foot="Recorded workouts" data={activities.slice(0, 8).map((x) => Number(x.duration || 1) / 60)}/>
      <MetricCard title="RESTING HEART RATE" value={latest.restingHeartRate ?? '—'} unit="bpm · latest day" icon={Heart} tone="blue" foot="From your daily summary" data={summaries.map((x) => Number(x.restingHeartRate || 0))}/>
    </div>
    <div className="overview-columns"><section className="panel trend-panel"><div className="panel-head"><div><div className="panel-kicker">AT A GLANCE</div><h2>Everyday movement</h2></div><span className="panel-unit">STEPS / DAY</span></div><div className="chart-area">{stepSeries.length ? <MiniChart values={stepSeries} /> : <EmptyState loading={loading} label="Daily movement will appear here"/>}</div><div className="chart-footer"><span>{start}</span><span className="chart-legend"><i/> Steps</span><span>{end}</span></div></section><section className="panel recovery-panel"><div className="panel-head"><div><div className="panel-kicker">RECOVERY</div><h2>Body Battery</h2></div><span className="tiny-icon"><Heart size={16}/></span></div><div className="battery-content">{loading ? <div className="skeleton-bar"/> : <BatteryGraphic items={asArray(data.battery)}/>}<p>Your daily energy balance, showing charge and drain across the selected period.</p><span className="subtle-caption">GARMIN WELLNESS DATA</span></div></section></div>
    <section className="panel activity-panel"><div className="panel-head"><div><div className="panel-kicker">RECENT MOVEMENT</div><h2>Latest activities</h2></div><span className="count-pill">{activities.length} in range</span></div>{recentActivities.length ? <div className="activity-list">{recentActivities.map((a, i) => <div className="activity-row" key={a.activityId || i}><div className="activity-type-icon"><Activity size={17}/></div><div className="activity-info"><b>{a.activityName || a.activityType?.typeKey || 'Activity'}</b><span>{a.startTimeLocal ? new Date(a.startTimeLocal).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Date unavailable'}</span></div><div className="activity-stat"><b>{a.distance != null ? `${(a.distance / 1000).toFixed(1)} km` : a.duration != null ? `${Math.round(a.duration / 60)} min` : '—'}</b><span>{a.distance != null ? `${Math.round((a.duration || 0) / 60)} min` : 'duration'}</span></div><span className="activity-arrow">↗</span></div>)}</div> : <EmptyState loading={loading} label="Your recent activities will appear here"/>}</section>
    <div className="overview-footnote"><ShieldCheck size={15}/> Overview combines your Garmin daily summaries, sleep, HRV, Body Battery, weight, and activity history.</div>
  </>;
}

function MetricCard({ title, value, unit, icon: Icon, tone, foot, data }) { return <article className={`metric-card tone-${tone}`}><div className="metric-top"><span>{title}</span><span className="metric-icon"><Icon size={16}/></span></div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-bottom"><span>{foot}</span><Sparkline values={data}/></div></article>; }
function Sparkline({ values = [] }) { const vals = values.filter(Number.isFinite).slice(-12); if (vals.length < 2) return <span className="sparkline empty-spark"/>; const max = Math.max(...vals, 1), min = Math.min(...vals); const pts = vals.map((v, i) => `${i * 100 / (vals.length - 1)},${24 - ((v - min) / (max - min || 1)) * 20}`).join(' '); return <svg className="sparkline" viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points={pts}/></svg>; }
function MiniChart({ values }) { const vals = values.slice(-28); const max = Math.max(...vals, 1); return <div className="bar-chart">{vals.map((v, i) => <div className="bar-column" key={i}><div className="bar-value">{v ? Math.round(v / 100) / 10 + 'k' : '0'}</div><div className="bar-track"><div className="bar" style={{ height: `${Math.max(3, v / max * 100)}%` }}/></div><span>{ago(vals.length - i - 1).slice(5)}</span></div>)}</div>; }
function BatteryGraphic({ items }) { const latest = items.at(-1); const value = latest?.bodyBatteryValuesArray?.at(-1)?.[1] ?? latest?.charged ?? null; const charged = latest?.charged; const drained = latest?.drained; return <><div className="battery-ring"><div><b>{value != null ? Math.round(value) : '—'}</b><span>ENERGY</span></div></div><div className="battery-stats"><div><i className="charge-dot"/><span>Charged</span><b>{charged ?? '—'}</b></div><div><i className="drain-dot"/><span>Drained</span><b>{drained ?? '—'}</b></div></div></>; }
function EmptyState({ loading, label }) { return <div className="empty-state">{loading ? <><span className="spinner dark"/> Loading your data…</> : <><span className="empty-mark">—</span>{label}</>}</div>; }

function ActivitySection({ onNotice }) {
  const [offset, setOffset] = useState(0);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const pageSize = 20;

  async function loadPage(nextOffset = offset) {
    setLoading(true); setError('');
    try {
      const path = '/activitylist-service/activities/search/activities';
      const rows = await api(`/api/garmin?path=${encodeURIComponent(path)}&start=${nextOffset}&limit=${pageSize}&sortOrder=DESC&excludeChildren=true`);
      setActivities(asArray(rows));
      setOffset(nextOffset);
    } catch (e) { setError(e.message); setActivities([]); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadPage(0); }, []);

  if (selected) return <ActivityDetail activity={selected} onBack={() => setSelected(null)} onNotice={onNotice}/>;
  const first = activities.length ? offset + 1 : 0;
  const last = offset + activities.length;
  return <>
    <div className="page-heading activity-page-heading"><div><div className="eyebrow">YOUR TRAINING HISTORY</div><h1>Activities</h1><p>Every recorded workout, in the order you did it.</p></div><button className="icon-button activity-refresh" onClick={() => loadPage(offset)} title="Refresh activities"><span className={loading ? 'refresh-glyph spin' : 'refresh-glyph'}>↻</span></button></div>
    <section className="activity-table-panel panel">
      <div className="activity-table-head"><div><div className="panel-kicker">ALL ACTIVITIES</div><h2>Activity log</h2></div><span className="activity-page-count">{loading ? 'Loading…' : activities.length ? `${first}–${last} shown` : error ? 'Could not load' : 'No activities'}</span></div>
      {error && <div className="inline-alert activity-alert"><CircleHelp size={17}/><span>{error}</span><button onClick={() => loadPage(offset)}>Retry</button></div>}
      <div className="activity-list-head"><span>ACTIVITY</span><span>DATE</span><span>DISTANCE</span><span>DURATION</span><span>AVG HR</span><span/></div>
      <div className="activity-records">{loading ? <EmptyState loading label="Loading activities"/> : activities.length ? activities.map((item, index) => <button className="activity-record" key={item.activityId || `${item.startTimeLocal}-${index}`} onClick={() => setSelected(item)}>
        <span className="activity-record-name"><span className="activity-record-icon"><Activity size={17}/></span><span><b>{item.activityName || pretty(item.activityType?.typeKey || item.activityType?.type || 'Activity')}</b><small>{pretty(item.activityType?.typeKey || item.activityType?.type || item.eventType?.typeKey || 'Workout')}</small></span></span>
        <span className="activity-cell-date">{formatActivityDate(item.startTimeLocal || item.startTimeGMT)}</span>
        <span>{formatDistance(item.distance)}</span><span>{formatDuration(item.duration)}</span><span>{item.averageHR ? `${Math.round(item.averageHR)} bpm` : '—'}</span><span className="activity-row-chevron"><ArrowRight size={15}/></span>
      </button>) : !error ? <div className="activity-empty"><div className="activity-empty-mark"><Activity size={19}/></div><b>No activities in this account yet</b><span>Once Garmin has workout data, it will appear here.</span></div> : null}</div>
      <div className="pagination"><span>Page {Math.floor(offset / pageSize) + 1}</span><div><button disabled={offset === 0 || loading} onClick={() => loadPage(Math.max(0, offset - pageSize))}><ChevronLeft size={15}/> Previous</button><button disabled={loading || activities.length < pageSize} onClick={() => loadPage(offset + pageSize)}>Next <ChevronRight size={15}/></button></div></div>
    </section>
    <div className="overview-footnote"><ShieldCheck size={15}/> Activity records are loaded from your Garmin account in pages of {pageSize}.</div>
  </>;
}

function ActivityDetail({ activity, onBack, onNotice }) {
  const [detail, setDetail] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [coach, setCoach] = useState({ status: 'idle' });
  const activityId = activity.activityId;
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(''); setDetail(null); setWorkouts([]); setCoach({ status: 'idle' });
      const detailPath = `/activity-service/activity/${encodeURIComponent(activityId)}`;
      const workoutsPath = `/activity-service/activity/${encodeURIComponent(activityId)}/workouts`;
      const [d, w] = await Promise.allSettled([
        api(`/api/garmin?path=${encodeURIComponent(detailPath)}`),
        api(`/api/garmin?path=${encodeURIComponent(workoutsPath)}`),
      ]);
      if (!active) return;
      if (d.status === 'fulfilled') setDetail(d.value); else setError(d.reason.message);
      const workoutRows = w.status === 'fulfilled' ? asArray(w.value) : [];
      setWorkouts(workoutRows);
      setLoading(false);
      if (d.status === 'fulfilled' && isRunningActivity(activity, d.value)) {
        setCoach({ status: 'loading' });
        try {
          const result = await api('/api/coach', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ activity: { activityListSummary: activity, detail: d.value, workouts: workoutRows } }),
          });
          if (active) setCoach({ status: 'ready', analysis: result.analysis, model: result.model });
        } catch (e) {
          if (active) setCoach({ status: 'error', error: e.message });
        }
      }
    }
    load(); return () => { active = false; };
  }, [activityId]);

  const typeKey = activity.activityType?.typeKey || activity.activityType?.type || detail?.activityTypeDTO?.typeKey || '';
  const title = detail?.activityName || activity.activityName || 'Activity details';
  const isRun = isRunningActivity(activity, detail) || /run|running|trail_run/i.test(`${typeKey} ${title}`);
  const summary = detail?.summaryDTO || {};
  const distance = summary.distance ?? activity.distance;
  const duration = summary.duration ?? activity.duration;
  const splits = Array.isArray(detail?.splitSummaries) ? detail.splitSummaries : [];
  const chartSpecs = [
    { title: 'Pace by split', field: ['averageSpeed', 'avgSpeed'], color: '#728d6a', format: (v) => `${(v > 0 ? 1000 / v : 0).toFixed(0)} min/km`, transform: (v) => v > 0 ? 1000 / v : 0, unit: 'min/km' },
    { title: 'Heart rate by split', field: ['averageHR', 'avgHeartRate', 'averageHeartRate'], color: '#c27b68', format: (v) => `${Math.round(v)} bpm`, transform: (v) => v, unit: 'bpm' },
    { title: 'Elevation by split', field: ['elevationGain', 'elevation'], color: '#829a75', format: (v) => `${Math.round(v)} m`, transform: (v) => v, unit: 'm' },
  ].map((spec) => ({ ...spec, values: splits.map((split) => pickNumber(split, spec.field)).filter((v) => v != null) }));
  const availableCharts = chartSpecs.filter((chart) => chart.values.length > 1);

  async function downloadFile() {
    setDownloading(true);
    try {
      const path = `/download-service/files/activity/${encodeURIComponent(activityId)}`;
      const file = await api(`/api/garmin?path=${encodeURIComponent(path)}`);
      const blob = new Blob([file], { type: 'application/zip' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; link.download = `garmin-activity-${activityId}.zip`; link.click(); URL.revokeObjectURL(url);
      onNotice('Original activity file downloaded');
    } catch (e) { setError(e.message); }
    finally { setDownloading(false); }
  }

  const headlineStats = [
    { label: 'DISTANCE', value: formatDistance(distance), icon: Route },
    { label: 'DURATION', value: formatDuration(duration), icon: Timer },
    { label: 'AVG PACE', value: distance && duration ? formatPace(duration, distance) : '—', icon: Gauge },
    { label: 'AVG HEART RATE', value: summary.averageHR || activity.averageHR ? `${Math.round(summary.averageHR || activity.averageHR)} bpm` : '—', icon: Heart },
    { label: 'CALORIES', value: summaryCalories(summary) ?? activity.calories ?? '—', icon: Sparkles },
    { label: 'ELEVATION GAIN', value: (summary.elevationGain ?? activity.elevationGain) != null ? `${Math.round(summary.elevationGain ?? activity.elevationGain)} m` : '—', icon: MapPin },
  ];
  const data = detail ? { ...detail, ...summary } : {};
  return <>
    <button className="back-link" onClick={onBack}><ChevronLeft size={15}/> All activities</button>
    <div className="page-heading activity-detail-heading"><div><div className="eyebrow">ACTIVITY / {pretty(typeKey || 'WORKOUT').toUpperCase()}</div><h1>{title}</h1><p>{formatActivityDate(detail?.startTimeLocal || activity.startTimeLocal)}{detail?.locationName ? ` · ${detail.locationName}` : ''}</p></div><button className="secondary-button" onClick={downloadFile} disabled={downloading}>{downloading ? <span className="spinner dark"/> : <ArrowDownToLine size={15}/>} Download original</button></div>
    {error && <div className="inline-alert"><CircleHelp size={17}/><span>{error}</span><button onClick={() => setError('')}>Dismiss</button></div>}
    {loading ? <section className="panel detail-loading"><span className="spinner dark"/> Loading the activity summary…</section> : detail && <>
      <div className="run-hero"><div className="run-hero-icon"><Activity size={22}/></div><div className="run-hero-main"><span className="panel-kicker">{isRun ? 'RUN SUMMARY' : 'ACTIVITY SUMMARY'}</span><h2>{isRun ? 'Your run, in detail.' : 'Your activity, in detail.'}</h2><p>{detail.description || `${pretty(typeKey || 'Activity')} recorded with Garmin Connect.`}</p></div><div className="run-hero-date">{formatActivityDate(detail.startTimeLocal || activity.startTimeLocal)}</div></div>
      <div className="run-stats-grid">{headlineStats.map((stat) => <div className="run-stat-card" key={stat.label}><div><span>{stat.label}</span><i><stat.icon size={15}/></i></div><b>{stat.value}</b></div>)}</div>
      {isRun && <CoachCard coach={coach}/>}
      {isRun && <section className="panel run-charts-panel"><div className="panel-head"><div><div className="panel-kicker">SPLIT ANALYSIS</div><h2>How your run unfolded</h2></div><span className="count-pill">{splits.length ? `${splits.length} splits` : 'No split data'}</span></div>{availableCharts.length ? <div className="run-charts-grid">{availableCharts.map((chart) => <SplitChart key={chart.title} {...chart}/>)}</div> : <div className="chart-empty"><Gauge size={18}/><span>Garmin did not return split measurements for this run. The available activity summary is shown below, and the original activity file can include more recorded samples.</span></div>}</section>}
      {splits.length > 0 && <section className="panel splits-panel"><div className="panel-head"><div><div className="panel-kicker">LAP BREAKDOWN</div><h2>Splits</h2></div><span className="count-pill">{splits.length} laps</span></div><DataTable rows={splits}/></section>}
      {workouts.length > 0 && <section className="panel splits-panel"><div className="panel-head"><div><div className="panel-kicker">STRUCTURED SESSION</div><h2>Workouts</h2></div></div><DataTable rows={workouts}/></section>}
      <section className="panel all-metrics-panel"><div className="panel-head"><div><div className="panel-kicker">GARMIN RESPONSE</div><h2>All available metrics</h2></div><span className="count-pill">{Object.keys(data).length} fields</span></div><KeyValue result={data}/></section>
      <details className="raw-response"><summary>View complete Garmin response</summary><pre className="json-result">{JSON.stringify({ activity: detail, workouts }, null, 2)}</pre></details>
    </>}
  </>;
}

function isRunningActivity(activity, detail) {
  const activityType = activity?.activityType?.typeKey || activity?.activityType?.type || detail?.activityTypeDTO?.typeKey || '';
  const title = detail?.activityName || activity?.activityName || '';
  return /run|running|trail_run/i.test(`${activityType} ${title}`);
}

function CoachCard({ coach }) {
  return <section className="coach-card">
    <div className="coach-card-heading"><div className="coach-emblem"><Sparkles size={17}/></div><div><div className="panel-kicker">PERSONALIZED TRAINING FEEDBACK</div><h2>Coach’s read</h2></div>{coach.status === 'loading' && <span className="coach-status"><span className="spinner dark"/> Reviewing run</span>}{coach.status === 'ready' && <span className="coach-status coach-ready"><Check size={13}/> Analysis ready</span>}</div>
    <div className="coach-privacy"><ShieldCheck size={14}/><span>Opening a run sends its list summary, activity details, splits, and workout details to OpenAI. Response storage is disabled for this request; OpenAI platform abuse-monitoring rules still apply.</span></div>
    {coach.status === 'loading' && <div className="coach-loading"><span className="coach-pulse"/><span>Looking at your pacing, effort, and split pattern…</span></div>}
    {coach.status === 'error' && <div className="coach-error"><CircleHelp size={15}/><span>{coach.error}</span></div>}
    {coach.status === 'ready' && <><div className="coach-analysis">{coach.analysis}</div><div className="coach-footer">Generated with {coach.model} · Training feedback from this activity’s available data</div></>}
  </section>;
}

function SplitChart({ title, field, values, color, format, transform }) {
  const chartValues = values.map(transform);
  const low = Math.min(...chartValues), high = Math.max(...chartValues);
  const points = chartValues.map((value, index) => `${24 + index * 352 / Math.max(chartValues.length - 1, 1)},${138 - ((value - low) / (high - low || 1)) * 104}`).join(' ');
  return <div className="split-chart-card"><div className="split-chart-title"><div><b>{title}</b><span>{field[0].replace(/[A-Z]/g, ' $&').toLowerCase()}</span></div><span style={{ color }}>{format(values.at(-1))}</span></div><svg className="split-chart" viewBox="0 0 400 155" role="img" aria-label={`${title} chart`}><line x1="20" y1="138" x2="380" y2="138"/><line x1="20" y1="86" x2="380" y2="86"/><line x1="20" y1="34" x2="380" y2="34"/><polyline points={points} style={{ stroke: color }}/>{chartValues.map((value, index) => <circle key={index} cx={24 + index * 352 / Math.max(chartValues.length - 1, 1)} cy={138 - ((value - low) / (high - low || 1)) * 104} r="3" style={{ fill: color }}/>)}</svg><div className="split-chart-labels"><span>Split 1</span><span>Split {values.length}</span></div></div>;
}

function pickNumber(object, candidates) { for (const key of candidates) { const value = Number(object?.[key]); if (object?.[key] != null && Number.isFinite(value)) return value; } return null; }
function formatActivityDate(value) { if (!value) return 'Date unavailable'; const date = new Date(value); return Number.isNaN(date.valueOf()) ? String(value) : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); }
function formatDistance(meters) { const value = Number(meters); return Number.isFinite(value) && value > 0 ? `${(value / 1000).toFixed(2)} km` : '—'; }
function formatDuration(seconds) { const total = Number(seconds); if (!Number.isFinite(total) || total <= 0) return '—'; const hours = Math.floor(total / 3600); const mins = Math.floor((total % 3600) / 60); const secs = Math.floor(total % 60); return hours ? `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}` : `${mins}:${String(secs).padStart(2, '0')}`; }
function formatPace(seconds, meters) { const pace = Number(seconds) / (Number(meters) / 1000); return Number.isFinite(pace) ? `${Math.floor(pace / 60)}:${String(Math.round(pace % 60)).padStart(2, '0')} /km` : '—'; }
function summaryCalories(summary) { const value = summary.calories ?? summary.activeKilocalories ?? summary.totalKilocalories; return value == null ? null : `${Math.round(value)} kcal`; }

function EndpointSection({ group, onNotice, search, setSearch }) {
  const [active, setActive] = useState(null);
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const list = useMemo(() => endpoints.filter((e) => e.group === group?.id && `${e.title} ${e.desc} ${e.path}`.toLowerCase().includes(search.toLowerCase())), [group, search]);
  useEffect(() => { setActive(null); setResult(null); setError(''); }, [group?.id]);
  function choose(endpoint) { setActive(endpoint); setValues(Object.fromEntries((endpoint.params || []).map((p) => [p.name, p.value]))); setResult(null); setError(''); }
  async function run(event) {
    event.preventDefault(); setLoading(true); setError('');
    try {
      const payload = await api(makeRequest(active, values));
      if (active.path.startsWith('/download-service/')) {
        const blob = new Blob([payload]); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `garmin-activity-${values.activityId}.zip`; a.click(); URL.revokeObjectURL(a.href); onNotice('Activity file downloaded'); setResult({ downloaded: true });
      } else setResult(payload);
    } catch (e) { setError(e.message); setResult(null); }
    finally { setLoading(false); }
  }
  return <><div className="page-heading section-heading"><div><div className="eyebrow">GARMIN PERSONAL API / {group?.label.toUpperCase()}</div><h1>{group?.label}</h1><p>Explore your Garmin data with organized, read-only endpoint views.</p></div><div className="endpoint-count"><span>{endpoints.filter((e) => e.group === group?.id).length.toString().padStart(2, '0')}</span><small>AVAILABLE<br/>ENDPOINTS</small></div></div>
    <div className="explorer-layout"><section className="endpoint-browser"><div className="browser-toolbar"><div className="search-box"><Search size={16}/><input placeholder="Find an endpoint…" value={search} onChange={(e) => setSearch(e.target.value)}/>{search && <button onClick={() => setSearch('')}><X size={13}/></button>}</div><span className="browser-total">{list.length} ENDPOINT{list.length === 1 ? '' : 'S'}</span></div><div className="endpoint-list">{list.map((endpoint) => <button key={endpoint.path} className={`endpoint-item ${active?.path === endpoint.path ? 'selected' : ''}`} onClick={() => choose(endpoint)}><div className="endpoint-method">GET</div><div className="endpoint-copy"><b>{endpoint.title}</b><span>{endpoint.desc}</span><code>{endpoint.path}</code></div><ArrowRight size={16} className="endpoint-go"/></button>)}{!list.length && <EmptyState label="No endpoints match your search"/>}</div></section>
      <section className="endpoint-detail panel">{active ? <><div className="detail-top"><div><span className="method-badge">GET</span><div className="panel-kicker detail-kicker">GARMIN CONNECT PERSONAL API</div><h2>{active.title}</h2></div><span className="detail-icon">{React.createElement(group.icon, { size: 20 })}</span></div><p className="endpoint-desc">{active.desc}</p><code className="path-block">{active.path}</code><form className="params-form" onSubmit={run}>{active.params?.length ? <><div className="params-title">REQUEST PARAMETERS <span>{active.params.length} FIELDS</span></div><div className="params-grid">{active.params.map((p) => <label key={p.name}>{p.label}<input type={p.kind === 'boolean' ? 'text' : p.kind} inputMode={p.kind === 'number' ? 'numeric' : undefined} value={values[p.name] ?? ''} placeholder={p.kind === 'boolean' ? 'true / false' : `Enter ${p.label.toLowerCase()}`} onChange={(e) => setValues({ ...values, [p.name]: e.target.value })}/><small>{p.name} · {p.kind === 'date' ? 'YYYY-MM-DD' : p.where || (active.path.includes(`{${p.name}}`) ? 'path' : 'query')}</small></label>)}</div></> : <div className="no-params"><Check size={15}/> This endpoint does not require parameters.</div>}<button className="primary-button run-button" disabled={loading}>{loading ? <><span className="spinner"/> Loading data…</> : <>Load data <ArrowRight size={16}/></>}</button></form>{error && <div className="error-box result-error">{error}</div>}{result !== null && <ResultView result={result} onNotice={onNotice}/>}</> : <div className="detail-placeholder"><div className="placeholder-icon"><Activity size={22}/></div><div className="panel-kicker">ENDPOINT EXPLORER</div><h2>Choose a data view.</h2><p>Select one of the Garmin endpoints to configure its date range and load your data.</p><div className="placeholder-rule"/><span>READ-ONLY · PERSONAL API</span></div>}</section></div>
  </>;
}

function ResultView({ result, onNotice }) {
  const [view, setView] = useState('formatted');
  if (result?.downloaded) return <div className="download-success"><Check size={17}/> Download started.</div>;
  const entries = Array.isArray(result) ? result : result && typeof result === 'object' ? (Array.isArray(result.data) ? result.data : null) : null;
  const copy = async () => { await navigator.clipboard.writeText(JSON.stringify(result, null, 2)); onNotice('JSON copied to clipboard'); };
  return <div className="result-wrap"><div className="result-head"><div><span className="params-title">RESPONSE</span><span className="result-count">{entries ? `${entries.length} records` : 'JSON object'}</span></div><div className="result-actions"><button className={view === 'formatted' ? 'tab-active' : ''} onClick={() => setView('formatted')}>Data</button><button className={view === 'json' ? 'tab-active' : ''} onClick={() => setView('json')}>JSON</button><button title="Copy JSON" onClick={copy}><Clipboard size={14}/></button></div></div>{view === 'json' ? <pre className="json-result">{JSON.stringify(result, null, 2)}</pre> : entries ? <DataTable rows={entries}/> : <KeyValue result={result}/>}</div>;
}
function DataTable({ rows }) {
  if (!rows.length) return <div className="empty-state">No records in this response.</div>;
  const normalized = rows.slice(0, 50).map((row) => row && typeof row === 'object' ? row : { value: row });
  const keys = [...new Set(normalized.flatMap((row) => Object.keys(row)))].slice(0, 7);
  return <div className="table-scroll"><table><thead><tr>{keys.map((k) => <th key={k}>{pretty(k)}</th>)}</tr></thead><tbody>{normalized.map((row, i) => <tr key={i}>{keys.map((k) => <td key={k}>{display(row[k])}</td>)}</tr>)}</tbody></table>{rows.length > 50 && <div className="table-more">Showing first 50 of {rows.length} records. Switch to JSON for the full response.</div>}</div>;
}
function KeyValue({ result }) { if (result == null) return <div className="empty-state">No data returned for this date range.</div>; const obj = result && typeof result === 'object' ? result : { value: result }; return <div className="key-value-grid">{Object.entries(obj).map(([key, value]) => <div key={key}><span>{pretty(key)}</span><b>{display(value)}</b></div>)}</div>; }
const pretty = (key) => key.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/^./, (c) => c.toUpperCase());
function display(value) { if (value == null || value === '') return '—'; if (typeof value === 'object') return Array.isArray(value) ? `[${value.length} items]` : '{…}'; if (typeof value === 'number') return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(2); return String(value); }
function asArray(data) { if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; if (Array.isArray(data?.hrvSummaries)) return data.hrvSummaries; return []; }

createRoot(document.getElementById('root')).render(<App/>);
