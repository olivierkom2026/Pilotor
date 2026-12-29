"use client";
import { useEffect, useMemo, useState } from "react";
import { TEMPLATES, DEMO_BUSINESSES, demoState, uid } from "../lib/templates";

const fmt = (n) => n.toLocaleString("fr-FR") + " FCFA";
const KEY = "oli-whatsapp-saas-demo-v1";
const TABS = ["Tableau de bord", "Pipeline", "Conversations", "Devis", "Rendez-vous", "Documents", "Échéances", "Factures", "Menus Pilot"];

function downloadCsv(name, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replaceAll('"', '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Page() {
  const [biz, setBiz] = useState("cabinet");
  const [tab, setTab] = useState("Tableau de bord");
  const [state, setState] = useState(() => demoState());
  const [selContact, setSelContact] = useState(null);
  const [draft, setDraft] = useState("");
  const [form, setForm] = useState({ name: "", company: "", phone: "", source: "Facebook", need: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const tpl = TEMPLATES[biz];
  const contacts = useMemo(() => (state ? state.contacts.filter((c) => c.business === biz) : []), [state, biz]);
  const contactName = (id) => state?.contacts.find((c) => c.id === id)?.name || "—";
  const ofBiz = (arr) => (state ? arr.filter((x) => contacts.some((c) => c.id === x.contactId)) : []);
  const quotes = ofBiz(state?.quotes || []);
  const invoices = ofBiz(state?.invoices || []);
  const deadlines = ofBiz(state?.deadlines || []);
  const docs = ofBiz(state?.documents || []);
  const appts = ofBiz(state?.appointments || []);
  const unpaid = invoices.filter((i) => i.status !== "paye").reduce((s, i) => s + i.amount, 0);

  const patch = (fn) => setState((s) => fn(structuredClone(s)));
  const resetDemo = () => { setState(demoState()); setSelContact(null); };
  const clearDemo = () => patch((s) => {
    const demoIds = new Set(s.contacts.filter((c) => c.demo).map((c) => c.id));
    s.contacts = s.contacts.filter((c) => !c.demo);
    for (const k of ["messages", "quotes", "appointments", "documents", "deadlines", "invoices"])
      s[k] = s[k].filter((x) => !x.demo && !demoIds.has(x.contactId));
    return s;
  });

  const addContact = () => {
    if (!form.name.trim() || !form.phone.trim()) return alert("Nom et téléphone WhatsApp sont obligatoires.");
    patch((s) => { s.contacts.unshift({ id: uid(), business: biz, ...form, stage: tpl.stages[0], segment: tpl.offers[0], demo: false }); return s; });
    setForm({ name: "", company: "", phone: "", source: "Facebook", need: "" });
  };

  const sendSimulated = () => {
    if (!selContact || !draft.trim()) return;
    patch((s) => { s.messages.push({ id: uid(), contactId: selContact, dir: "out", body: draft.trim(), demo: false }); return s; });
    setDraft("");
  };
  const simulateReply = () => {
    if (!selContact) return;
    const replies = ["Merci, je regarde et je reviens vers vous.", "D'accord, c'est possible pour moi. On continue ?", "Je vous envoie ça ce soir sans faute.", "Le prix me convient, comment je paie par Mobile Money ?"];
    patch((s) => { s.messages.push({ id: uid(), contactId: selContact, dir: "in", body: replies[Math.floor(Math.random() * replies.length)], demo: false }); return s; });
  };

  const generateQuote = (contact) => patch((s) => {
    s.quotes.unshift({
      id: uid(), contactId: contact.id, status: "a_valider",
      billing: biz === "cabinet" ? "contrat_mensuel" : "ponctuel",
      lines: tpl.services.slice(0, 2).map((x) => ({ label: x.label, amount: x.amount })),
      note: `Proposition adaptée au profil (${contact.need || "besoin à préciser"}). À valider par le propriétaire avant envoi.`,
      demo: false,
    });
    return s;
  });

  return (
    <div className="wrap">
      <header className="top">
        <div>
          <div className="logo">Pilot<span>or</span></div>
          <div className="muted">Ton business piloté depuis WhatsApp — menu {tpl.module} · {tpl.label}</div>
        </div>
        <div className="row shrink">
          <select value={biz} onChange={(e) => { setBiz(e.target.value); setSelContact(null); }} aria-label="Choisir le métier">
            {Object.values(TEMPLATES).map((t) => <option key={t.id} value={t.id}>{t.module} — {t.label}</option>)}
          </select>
        </div>
      </header>

      <div className="banner">
        <strong>Mode démonstration :</strong> données fictives clairement étiquetées, conversations <strong>simulées</strong> — aucun message WhatsApp réel n'est envoyé.
        Entreprise démo : {DEMO_BUSINESSES[biz]}. {tpl.tagline}
        <div className="row" style={{ marginTop: 8 }}>
          <button className="shrink" onClick={resetDemo}>Réinitialiser les données fictives</button>
          <button className="shrink" onClick={clearDemo}>Effacer les données fictives</button>
        </div>
      </div>

      <nav className="tabs">
        {TABS.map((t) => <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </nav>

      {tab === "Tableau de bord" && (
        <>
          <div className="grid stats">
            <div className="card"><div className="muted">Contacts ({tpl.label})</div><div className="big">{contacts.length}</div></div>
            <div className="card"><div className="muted">Devis à valider</div><div className="big">{quotes.filter((q) => q.status === "a_valider").length}</div></div>
            <div className="card"><div className="muted">Rendez-vous</div><div className="big">{appts.length}</div></div>
            <div className="card"><div className="muted">Documents manquants/illisibles</div><div className="big">{docs.filter((d) => ["manquante", "illisible"].includes(d.status)).length}</div></div>
            <div className="card"><div className="muted">À encaisser (suivi)</div><div className="big" style={{ fontSize: 20 }}>{fmt(unpaid)}</div></div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Ajouter un prospect / client</h3>
            <div className="row">
              <div><label>Nom *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom complet" /></div>
              <div><label>Téléphone WhatsApp *</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+237 6xx xx xx xx" /></div>
              <div><label>Entreprise</label><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
              <div><label>Source</label><select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>{["Facebook", "Site web", "Statut WhatsApp", "Recommandation", "Appel", "YouTube", "Portefeuille"].map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <label>Besoin</label>
            <input value={form.need} onChange={(e) => setForm({ ...form, need: e.target.value })} placeholder="Ex. tenue comptable mensuelle, commande, réservation…" />
            <div className="row" style={{ marginTop: 12 }}>
              <button className="primary shrink" onClick={addContact}>Ajouter au pipeline</button>
              <button className="shrink" onClick={() => downloadCsv("contacts.csv", [["Nom", "Entreprise", "Téléphone", "Source", "Étape", "Besoin"], ...contacts.map((c) => [c.name, c.company, c.phone, c.source, c.stage, c.need])])}>Exporter les contacts (CSV)</button>
              <button className="shrink" onClick={() => downloadCsv("factures.csv", [["Client", "Libellé", "Montant FCFA", "Statut", "Moyen"], ...invoices.map((i) => [contactName(i.contactId), i.label, i.amount, i.status, i.method || ""])])}>Exporter les factures (CSV)</button>
            </div>
            <p className="muted">Exports CSV compatibles Excel / Sage (séparateur point-virgule).</p>
          </div>
        </>
      )}

      {tab === "Pipeline" && (
        <div className="pipeline">
          {tpl.stages.map((stage) => (
            <div className="col" key={stage}>
              <h4>{stage} ({contacts.filter((c) => c.stage === stage).length})</h4>
              {contacts.filter((c) => c.stage === stage).map((c) => (
                <div className="mini" key={c.id}>
                  <strong>{c.name}</strong> {c.demo && <span className="pill warn">fictif</span>}
                  <div className="muted">{c.company} · {c.phone}</div>
                  <div>{c.need}</div>
                  <div className="muted">{c.source} · {c.segment}</div>
                  <div className="row" style={{ marginTop: 8 }}>
                    <select value={c.stage} onChange={(e) => patch((s) => { s.contacts.find((x) => x.id === c.id).stage = e.target.value; return s; })}>
                      {tpl.stages.map((st) => <option key={st}>{st}</option>)}
                    </select>
                    <button className="shrink" onClick={() => generateQuote(c)}>Devis</button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === "Conversations" && (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}>
          <div className="card">
            <h3>Contacts</h3>
            {contacts.map((c) => (
              <div className="mini" key={c.id}>
                <button className={selContact === c.id ? "active" : ""} onClick={() => setSelContact(c.id)}>{c.name}</button>
                <div className="muted">{c.company} · {c.stage}</div>
              </div>
            ))}
            {!contacts.length && <p className="muted">Aucun contact. Réinitialisez les données fictives ou ajoutez un prospect.</p>}
          </div>
          <div className="card">
            <h3>Conversation WhatsApp simulée</h3>
            <p className="muted">Aucun envoi réel. La vraie connexion passera par l'API officielle Meta via un fournisseur partenaire.</p>
            <div className="chat">
              {state.messages.filter((m) => m.contactId === selContact).map((m) => <div key={m.id} className={"msg " + m.dir}>{m.body}</div>)}
              {!selContact && <p className="muted">Choisissez un contact à gauche.</p>}
            </div>
            <div className="row">
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message simulé…" onKeyDown={(e) => e.key === "Enter" && sendSimulated()} />
              <button className="primary shrink" onClick={sendSimulated} disabled={!selContact}>Envoyer (simulé)</button>
              <button className="shrink" onClick={simulateReply} disabled={!selContact}>Simuler une réponse</button>
            </div>
            <h3 style={{ marginTop: 16 }}>Modèles de messages du métier</h3>
            {tpl.messageTemplates.map((t, i) => <p className="muted" key={i}>• {t}</p>)}
          </div>
        </div>
      )}

      {tab === "Devis" && (
        <div className="grid">
          {quotes.map((q) => (
            <div className="card" key={q.id}>
              <div className="row"><strong>{contactName(q.contactId)}</strong><span className={"pill shrink " + (q.status === "a_valider" ? "warn" : "ok")}>{q.status === "a_valider" ? "À valider par le propriétaire" : q.status}</span></div>
              <p className="muted">{q.note} Facturation : {q.billing === "contrat_mensuel" ? "contrat mensuel" : "ponctuel"}.</p>
              <table><tbody>{q.lines.map((l, i) => <tr key={i}><td>{l.label}</td><td style={{ textAlign: "right" }}>{fmt(l.amount)}</td></tr>)}
                <tr><td><strong>Total</strong></td><td style={{ textAlign: "right" }}><strong>{fmt(q.lines.reduce((s, l) => s + l.amount, 0))}</strong></td></tr></tbody></table>
              <div className="row" style={{ marginTop: 10 }}>
                <button className="shrink" disabled={q.status !== "a_valider"} onClick={() => patch((s) => { s.quotes.find((x) => x.id === q.id).status = "validé"; return s; })}>Valider</button>
                <button className="shrink" disabled={q.status !== "validé"} title="Envoi impossible avant validation" onClick={() => patch((s) => { const x = s.quotes.find((y) => y.id === q.id); x.status = "envoye"; s.messages.push({ id: uid(), contactId: x.contactId, dir: "out", body: "Voici notre proposition détaillée (envoi simulé). Dites-moi si le périmètre vous convient.", demo: false }); return s; })}>Envoyer (simulé)</button>
                <button className="shrink" disabled={q.status !== "envoye"} onClick={() => patch((s) => { s.quotes.find((x) => x.id === q.id).status = "accepté"; return s; })}>Marquer accepté</button>
              </div>
              {q.status === "a_valider" && <p className="muted">L'envoi reste bloqué tant que le propriétaire n'a pas validé.</p>}
            </div>
          ))}
          {!quotes.length && <p className="muted">Aucun devis. Générez-en un depuis le pipeline.</p>}
        </div>
      )}

      {tab === "Rendez-vous" && (
        <div className="card"><table><thead><tr><th>Contact</th><th>Quand</th><th>Mode</th><th>Statut</th><th>Note</th><th></th></tr></thead>
          <tbody>{appts.map((a) => <tr key={a.id}><td>{contactName(a.contactId)}</td><td>{a.date} {a.time}</td><td>{a.mode}</td><td><span className="pill ok">{a.status}</span></td><td className="muted">{a.note}</td>
            <td><button onClick={() => patch((s) => { const x = s.appointments.find((y) => y.id === a.id); x.status = x.status === "confirmé" ? "réalisé" : "confirmé"; return s; })}>Basculer</button></td></tr>)}</tbody></table>
          {!appts.length && <p className="muted">Aucun rendez-vous pour ce métier.</p>}</div>
      )}

      {tab === "Documents" && (
        <div className="card"><p className="muted">Suivi des pièces quel que soit le canal d'arrivée : WhatsApp, e-mail ou dépôt physique. Les documents sensibles doivent passer par un portail sécurisé, pas rester dans WhatsApp.</p>
          <table><thead><tr><th>Contact</th><th>Pièce</th><th>État</th><th>Canal</th><th></th></tr></thead>
          <tbody>{docs.map((d) => <tr key={d.id}><td>{contactName(d.contactId)}</td><td>{d.label}</td>
            <td><span className={"pill " + (d.status === "validée" || d.status === "reçue" ? "ok" : d.status === "illisible" ? "bad" : "warn")}>{d.status}</span></td><td>{d.channel}</td>
            <td><select value={d.status} onChange={(e) => patch((s) => { s.documents.find((x) => x.id === d.id).status = e.target.value; return s; })}>{["manquante", "reçue", "validée", "illisible"].map((x) => <option key={x}>{x}</option>)}</select></td></tr>)}</tbody></table>
          {!docs.length && <p className="muted">Aucune pièce suivie pour ce métier.</p>}</div>
      )}

      {tab === "Échéances" && (
        <div className="card"><table><thead><tr><th>Échéance / rappel</th><th>Contact</th><th>Pour</th><th>État</th><th></th></tr></thead>
          <tbody>{deadlines.map((d) => <tr key={d.id}><td>{d.title}</td><td>{contactName(d.contactId)}</td><td>{d.due}</td>
            <td><span className={"pill " + (d.done ? "ok" : "warn")}>{d.done ? "faite" : "à faire"}</span></td>
            <td><button onClick={() => patch((s) => { const x = s.deadlines.find((y) => y.id === d.id); x.done = !x.done; return s; })}>{d.done ? "Rouvrir" : "Marquer faite"}</button></td></tr>)}</tbody></table>
          {!deadlines.length && <p className="muted">Aucune échéance pour ce métier.</p>}</div>
      )}

      {tab === "Factures" && (
        <div className="card"><p className="muted">Suivi des paiements Mobile Money (MTN MoMo / Orange Money), espèces ou virement. Aucun encaissement réel dans cette version : on marque ce qui a été payé.</p>
          <table><thead><tr><th>Client</th><th>Libellé</th><th>Montant</th><th>Statut</th><th>Travail / accès</th><th></th></tr></thead>
          <tbody>{invoices.map((i) => <tr key={i.id}><td>{contactName(i.contactId)}</td><td>{i.label}</td><td>{fmt(i.amount)}</td>
            <td><span className={"pill " + (i.status === "paye" ? "ok" : "warn")}>{i.status === "paye" ? `payé (${i.method})` : "à payer"}</span></td>
            <td>{i.work === "bloque" ? <span className="pill bad">bloqué avant paiement</span> : i.work === "en_cours" ? <span className="pill ok">en cours</span> : "—"}</td>
            <td><div className="row">
              {i.status !== "paye" && <button className="shrink" onClick={() => patch((s) => { const x = s.invoices.find((y) => y.id === i.id); x.status = "paye"; x.method = "MTN MoMo"; if (x.work === "bloque") x.work = "en_cours"; return s; })}>Marquer payé (MoMo)</button>}
              {i.work === "bloque" && <button className="shrink" disabled title="Démarrage impossible avant paiement">Démarrer</button>}
            </div></td></tr>)}</tbody></table>
          {!invoices.length && <p className="muted">Aucune facture pour ce métier.</p>}</div>
      )}

      {tab === "Menus Pilot" && (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}>
          <div className="card"><h3>{tpl.module} — {tpl.label}</h3><p className="muted">{tpl.tagline}</p>
            <h3>Offres</h3>{tpl.offers.map((o) => <p key={o}>• {o}</p>)}
            <h3>Étapes du pipeline</h3><p>{tpl.stages.join(" → ")}</p></div>
          <div className="card"><h3>Questions de qualification</h3>{tpl.qualification.map((q) => <p key={q}>• {q}</p>)}
            <h3>Règles du métier</h3>{tpl.rules.map((r) => <p key={r}>• {r}</p>)}</div>
          <div className="card"><h3>Services et prix de départ</h3>
            <table><tbody>{tpl.services.map((s) => <tr key={s.label}><td>{s.label}</td><td style={{ textAlign: "right" }}>{fmt(s.amount)}</td></tr>)}</tbody></table>
            <p className="muted">Prix de démonstration, à adapter par chaque entreprise.</p></div>
        </div>
      )}

      <footer>
        Pilotor — ton business piloté depuis WhatsApp, version autonome v0.1. Moteur commun multi-métiers, avec ses menus Pilot : Pilot Cabinet pour les cabinets comptables (CEFC), Pilot Vente pour le commerce, Pilot Resto pour les restaurants, Pilot Pass pour les formateurs et communautés.
        Mode démo sans base de données : les données vivent dans ce navigateur. Branchez Supabase (voir README) pour le multi-entreprise réel.
        Aucun envoi WhatsApp réel : la connexion officielle Meta viendra via un fournisseur partenaire, avec accord des contacts (opt-in).
      </footer>
    </div>
  );
}
