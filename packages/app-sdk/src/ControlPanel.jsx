import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { handleDeveloperAppRefresh, isDeveloperWorkspaceMessage } from '../../../src/platform/developer-workspace.js';
import { version as sdkVersion, name as sdkPackage } from '../package.json';

function AccountLink({ app, onLinked }) {
  const { client, profile } = app;
  const key = `cloudgate-app-link:${client.config.apiUrl}:${client.auth.tenancyName}:${profile.id}`;
  const [link, setLink] = useState(null), [pending, setPending] = useState(null), [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const popup = useRef(null);
  const remember = value => {
    try { value ? sessionStorage.setItem(key, JSON.stringify(value)) : sessionStorage.removeItem(key); } catch { /* Popup completion remains available. */ }
    setPending(value);
  };
  useEffect(() => {
    const controller = new AbortController();
    client.accountLink.get({ signal: controller.signal }).then(value => {
      if (controller.signal.aborted) return;
      setLink(value); onLinked(value.linked === true && value.available !== false);
      try { const saved = JSON.parse(sessionStorage.getItem(key)); if (!value.linked && saved?.code && Date.parse(saved.expiresAt) > Date.now()) setPending(saved); else sessionStorage.removeItem(key); } catch { /* No continuation. */ }
    }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [client, key]);
  useEffect(() => {
    if (!pending) return undefined;
    const controller = new AbortController(); let timer;
    const poll = async () => {
      try {
        if (Date.parse(pending.expiresAt) <= Date.now()) throw new Error('Link request expired. Please start again.');
        const result = await client.accountLink.complete({ code: pending.code }, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (result.pending) { timer = setTimeout(poll, 1500); return; }
        setLink(result); remember(null); onLinked(result.linked === true && result.available !== false); popup.current?.close();
      } catch (e) {
        if (controller.signal.aborted) return;
        try {
          const result = await client.accountLink.get({ signal: controller.signal });
          if (controller.signal.aborted) return;
          if (result.linked) { setLink(result); remember(null); onLinked(result.available !== false); return; }
        } catch { /* Keep the original error. */ }
        if (controller.signal.aborted) return;
        setError(e.message);
        if (e.code === 'network' || e.code === 'timeout') timer = setTimeout(poll, 5000); else remember(null);
      }
    };
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [client, pending]);
  const start = async () => {
    popup.current = window.open('about:blank', '_blank', 'popup,width=560,height=760');
    if (popup.current) popup.current.opener = null;
    setBusy(true); setError('');
    try {
      const returnUrl = new URL(window.location.href); returnUrl.hash = '';
      const ticket = await client.accountLink.start({ returnUrl: returnUrl.href });
      const url = new URL(ticket.authorizationUrl);
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Cloudgate returned an invalid linking URL.');
      remember(ticket);
      if (popup.current) { const hash = new URLSearchParams(url.hash.slice(1)); hash.set('popup', '1'); url.hash = hash.toString(); popup.current.location.replace(url.href); }
      else window.location.assign(url.href);
    } catch (e) { popup.current?.close(); setError(e.message); }
    finally { setBusy(false); }
  };
  return <section className="cg-app-link">
    {error && <p role="alert">{error}</p>}
    {link?.linked && link.available !== false ? <p>Connected as {link.displayName || link.email || 'your Cloudgate account'}.</p>
      : pending ? <p role="status">Approve the account link in Cloudgate. You can return here afterward.</p>
        : <><p>Connect your Cloudgate account to build and use your agents.</p><button type="button" onClick={start} disabled={busy}>{busy ? 'Opening…' : 'Connect Cloudgate'}</button></>}
  </section>;
}

function Agents({ client }) {
  const [overview, setOverview] = useState(null), [selected, setSelected] = useState(null), [messages, setMessages] = useState([]), [streams, setStreams] = useState([]);
  const [error, setError] = useState(''), [text, setText] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    client.agents.overview({ signal: controller.signal }).then(value => { if (!controller.signal.aborted) setOverview(value); }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [client]);
  useEffect(() => {
    setMessages([]); setStreams([]); setError('');
    if (!selected?.chatConversationId) return undefined;
    const controller = new AbortController(); let timer;
    const poll = async () => {
      try {
        const value = await client.agents.chatMessages({ conversationId: selected.chatConversationId, take: 50 }, { signal: controller.signal });
        if (!controller.signal.aborted) { setMessages(value.items || []); setStreams(value.streams || []); }
      } catch (e) { if (!controller.signal.aborted) setError(e.message); }
      finally { if (!controller.signal.aborted) timer = setTimeout(poll, 4000); }
    };
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [client, selected?.chatConversationId]);
  const send = async event => {
    event.preventDefault(); if (!text.trim() || busy) return;
    setBusy(true); setError('');
    try { const message = await client.agents.chatSend({ conversationId: selected.chatConversationId, content: text.trim() }); setMessages(items => [...items.filter(item => item.id !== message.id), message]); setText(''); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <section className="cg-app-agents" aria-label="Agents">
    {error && <p role="alert">{error}</p>}
    {!overview ? !error && <p role="status">Loading agents…</p> : <>
      <div className="cg-app-agent-list">{overview.agents.map(agent => <button type="button" key={agent.id} aria-pressed={selected?.id === agent.id} onClick={() => setSelected(agent)}>{agent.name}</button>)}</div>
      {!overview.agents.length && <p>No agents are connected to this account yet. Manage agents in Cloudgate, then reopen this panel.</p>}
      {selected && <><h3>{selected.name}</h3><p>{selected.description}</p>
        {!selected.chatConversationId ? <p>Chat is not available for this agent and account.</p> : <>
          <div className="cg-app-messages" role="log" aria-label="Agent conversation" aria-live="polite">{messages.filter(message => !message.isDeleted).map(message => <article key={message.id}><strong>{message.senderPersonId === 0 ? selected.name : message.senderName || 'Member'}</strong><p>{message.content}</p></article>)}{streams.map((stream, index) => <p key={index}>{stream.text}</p>)}</div>
          {overview.canChat && <form onSubmit={send}><label htmlFor="cg-app-agent-message">Message</label><textarea id="cg-app-agent-message" value={text} onChange={e => setText(e.target.value)} maxLength={16000} required /><button type="submit" disabled={busy || !text.trim()}>{busy ? 'Sending…' : 'Send'}</button></form>}
        </>}
      </>}
    </>}
  </section>;
}

export default function ControlPanel({ app, developer, agents, onClose }) {
  const dialog = useRef(null), frame = useRef(null);
  const [linked, setLinked] = useState(false), [tab, setTab] = useState(developer ? 'build' : 'agents');
  const [launch, setLaunch] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  const abort = useRef(null), closing = useRef(null);
  const close = () => {
    abort.current?.abort();
    if (launch && frame.current?.contentWindow) {
      frame.current.contentWindow.postMessage({ source: 'cloudgate-app', type: 'end' }, launch.frameOrigin);
      setBusy(true); closing.current = setTimeout(onClose, 1500);
    } else onClose();
  };
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => { abort.current?.abort(); clearTimeout(closing.current); previous?.focus?.(); };
  }, []);
  useEffect(() => {
    if (!launch) return undefined;
    const listener = event => {
      if (!isDeveloperWorkspaceMessage(event, frame.current?.contentWindow, launch.frameOrigin)) return;
      if (handleDeveloperAppRefresh(event, frame.current?.contentWindow, launch.frameOrigin)) return;
      if (event.data.type === 'ready') setReady(true);
      if (event.data.type === 'ended') { clearTimeout(closing.current); onClose(); }
      if (event.data.type === 'expired' || event.data.type === 'error') { setLaunch(null); setError('The builder session ended. Open it again to continue.'); }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [launch, onClose]);
  const openBuilder = async () => {
    abort.current?.abort(); abort.current = new AbortController(); const controller = abort.current;
    setBusy(true); setError(''); setReady(false);
    try {
      const value = await app.client.developerWorkspace.open({ returnUrl: window.location.href, sdkPackage, sdkVersion,
        sdkSource: import.meta.env?.VITE_CLOUDGATE_SDK_SOURCE === 'local' ? 'local' : 'npm' }, { signal: controller.signal });
      if (!controller.signal.aborted) setLaunch(value);
    } catch (e) { if (!controller.signal.aborted) setError(e.message); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  };
  return createPortal(<dialog ref={dialog} className={`cg-app-panel ${launch ? 'cg-app-panel-builder' : ''}`} aria-labelledby="cg-app-tools-title" onCancel={event => { event.preventDefault(); close(); }}>
    <header><h2 id="cg-app-tools-title">{launch ? 'Cloudgate Builder' : 'Your Cloudgate tools'}</h2><button type="button" onClick={close} aria-label="Close tools">Close</button></header>
    {error && <p role="alert">{error}</p>}
    {launch ? <>{!ready && <p role="status">Connecting to your workspace…</p>}<iframe ref={frame} src={launch.frameUrl} title="Cloudgate developer workspace" allow="clipboard-read; clipboard-write" /></>
      : <><AccountLink app={app} onLinked={setLinked} />
        {linked && <><nav aria-label="Cloudgate tools">{developer && <button type="button" aria-pressed={tab === 'build'} onClick={() => setTab('build')}>Build with AI</button>}{agents && <button type="button" aria-pressed={tab === 'agents'} onClick={() => setTab('agents')}>Agents</button>}</nav>
          {tab === 'build' && developer ? <section><h3>Make this app your own</h3><p>Open the builder to work with AI, edit pages and connect your Cloudgate services.</p><button type="button" disabled={busy} onClick={openBuilder}>{busy ? 'Opening…' : 'Open builder'}</button></section> : agents && <Agents client={app.client} />}
        </>}
      </>}
  </dialog>, document.body);
}
