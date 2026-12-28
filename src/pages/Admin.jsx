import { useEffect, useState } from "react";
import { ImageUp, LogOut, PenLine } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Portrait } from "@/components/ui/Portrait";
import { usePageTitle } from "@/lib/hooks";
import { preparePhoto } from "@/lib/preparePhoto";
import { forgetTeam, withChanges } from "@/lib/teamChanges";

// The same limits as `server/texts.js`, which has the last word.
const roleMax = 80;
const quoteMax = 600;

async function call(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error("Pas de connexion. Réessayez.");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error ?? "Une erreur est survenue. Réessayez."), { status: response.status });
  return body;
}

function Login({ onOpen }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await call("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      await onOpen();
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="mt-10 max-w-md space-y-6">
      <Field id="admin-password" type="password" label="Mot de passe" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} error={error} />
      <Button type="submit" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</Button>
    </form>
  );
}

function Slider({ label, ...props }) {
  return (
    <label className="block text-[0.9375rem] font-medium">
      {label}
      <input type="range" step="0.005" className="mt-1 block h-11 w-full cursor-pointer accent-emerald" {...props} />
    </label>
  );
}

function Editor({ member, draft, onFrame, onSave, onCancel, busy, error }) {
  const { frame, cut } = draft;
  const size = frame.chin - frame.top;
  // Below the slider's minimum the photo would no longer reach the bottom edge.
  const set = (change) => onFrame({ ...frame, ...change });
  return (
    <div className="grid gap-7 p-6 sm:grid-cols-[2fr_3fr] sm:gap-9 sm:p-9">
      <Portrait member={draft} className="aspect-[4/5] w-full max-w-60 rounded-tl-[4rem] bg-mint max-sm:mx-auto" />
      <div>
        <h2 id="photo-title" className="pr-10 text-[1.5rem] leading-tight tracking-tight">{member.name}</h2>
        {!cut && (
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">
            {"Le fond de cette photo restera visible, contrairement aux autres portraits. Pour l'enlever sur iPhone : appuyez longuement sur la personne dans Photos, puis «\u00a0Partager\u00a0» et «\u00a0Enregistrer l'image\u00a0»."}
          </p>
        )}
        <div className="mt-5 space-y-3">
          <Slider label="Gauche ou droite" min="0" max="1" value={frame.cx} onChange={(event) => set({ cx: +event.target.value })} />
          <Slider
            label="Hauteur"
            min="0"
            max={cut ? 0.9 : 1}
            value={frame.top}
            onChange={(event) => set({ top: +event.target.value, chin: Math.min(1, +event.target.value + (cut ? size : 0.1)), ...(!cut && +event.target.value > 0.9 && { top: 0.9 }) })}
          />
          {cut && (
            <Slider label="Taille du visage" min={1 - 0.55 * (1 - frame.top)} max="0.92" value={1 - size} onChange={(event) => set({ chin: Math.min(1, frame.top + 1 - event.target.value) })} />
          )}
        </div>
        {error && <p role="alert" className="mt-4 text-[0.9375rem] text-danger">{error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={onSave} disabled={busy}>{busy ? "Envoi…" : "Mettre en ligne"}</Button>
          <Button variant="outline" onClick={onCancel} disabled={busy}>Annuler</Button>
        </div>
      </div>
    </div>
  );
}

function TextEditor({ member, onSave, onCancel, busy, error }) {
  const [role, setRole] = useState(member.role);
  const [quote, setQuote] = useState(member.quote ?? "");
  const submit = (event) => {
    event.preventDefault();
    onSave({ role, quote });
  };
  return (
    <form onSubmit={submit} className="space-y-6 p-6 sm:p-9">
      <h2 id="text-title" className="pr-10 text-[1.5rem] leading-tight tracking-tight">{member.name}</h2>
      <Field id="member-role" label="Titre" required maxLength={roleMax} value={role} onChange={(event) => setRole(event.target.value)} />
      <Field
        as="textarea"
        id="member-quote"
        label="Descriptif"
        required
        maxLength={quoteMax}
        rows={7}
        value={quote}
        onChange={(event) => setQuote(event.target.value)}
        hint={`Les guillemets s'ajoutent tout seuls. ${quote.length} caractères sur ${quoteMax}.`}
      />
      {error && <p role="alert" className="text-[0.9375rem] text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy || !role.trim() || !quote.trim()}>{busy ? "Envoi…" : "Mettre en ligne"}</Button>
        <Button variant="outline" onClick={onCancel} disabled={busy}>Annuler</Button>
      </div>
    </form>
  );
}

export default function AdminPage() {
  usePageTitle("Admin");
  const [changes, setChanges] = useState(null);
  const [state, setState] = useState("loading");
  const [draft, setDraft] = useState(null);
  const [writing, setWriting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const open = async () => {
    setChanges(await call("/api/photos?admin"));
    setState("open");
  };

  useEffect(() => {
    open().catch((failure) => {
      if (failure.status !== 401) setError(failure.message);
      setState("closed");
    });
  }, []);

  const closeDraft = () => {
    setDraft(null);
    setWriting(null);
    setError("");
  };

  const choose = async (member, file) => {
    if (!file) return;
    setError("");
    setNotice("");
    try {
      setDraft({ member, ...(await preparePhoto(file)) });
    } catch (failure) {
      setError(failure.message);
    }
  };

  const change = async (send, message) => {
    setBusy(true);
    setError("");
    try {
      setChanges(await send());
      forgetTeam();
      closeDraft();
      setNotice(message);
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 401) {
        closeDraft();
        setError(failure.message);
        setState("closed");
      }
    }
    setBusy(false);
  };

  const save = () => {
    const { member, frame, cut, blob } = draft;
    const query = new URLSearchParams({ member: member.id, ...frame, cut: cut ? "1" : "0" });
    return change(
      () => call(`/api/photos?${query}`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob }),
      `La photo de ${member.name} est en ligne.`
    );
  };

  const restore = (member) =>
    window.confirm(`Supprimer la photo envoyée pour ${member.name} et remettre celle d'origine ?`) &&
    change(() => call(`/api/photos?member=${member.id}`, { method: "DELETE" }), `${member.name} a retrouvé sa photo d'origine.`);

  const saveText = (text) =>
    change(
      () => call(`/api/texts?member=${writing.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(text) }),
      `Le texte de ${writing.name} est en ligne.`
    );

  const restoreText = (member) =>
    window.confirm(`Effacer le texte modifié de ${member.name} et remettre celui d'origine ?`) &&
    change(() => call(`/api/texts?member=${member.id}`, { method: "DELETE" }), `${member.name} a retrouvé son texte d'origine.`);

  const leave = async () => {
    await call("/api/session", { method: "DELETE" }).catch(() => {});
    setNotice("");
    setState("closed");
  };

  return (
    <section lang="fr" className="shell min-h-[70vh] pb-20 pt-10 lg:pb-28 lg:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-display">L'équipe</h1>
          {state === "open" && <p className="mt-4 max-w-xl text-lead text-slate">Changez la photo, le titre ou le descriptif de chacun. Une photo sans fond rend mieux.</p>}
        </div>
        {state === "open" && <Button variant="outline" onClick={leave}><LogOut className="size-4" /> Se déconnecter</Button>}
      </div>

      <p role="status" className={notice ? "mt-6 font-medium text-emerald-deep" : "sr-only"}>{notice}</p>
      {error && !draft && !writing && <p role="alert" className="mt-6 text-danger">{error}</p>}
      {state === "closed" && <Login onOpen={() => { setError(""); return open(); }} />}

      {state === "open" && (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {withChanges(changes).map((member) => (
            <li key={member.id}>
              <Portrait member={member} className="aspect-[4/5] rounded-tl-[clamp(3rem,8vw,7rem)] bg-mint" />
              <p className="mt-4 font-semibold leading-snug">{member.name}</p>
              <p className="mt-1 text-[0.9375rem] leading-snug text-slate">{member.role}</p>
              <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium underline decoration-emerald decoration-2 underline-offset-[6px] focus-within:outline-2 focus-within:outline-offset-4">
                <ImageUp className="size-[1.125rem]" /> Changer la photo
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label={`Changer la photo de ${member.name}`}
                  disabled={busy}
                  onChange={(event) => { choose(member, event.target.files[0]); event.target.value = ""; }}
                />
              </label>
              <button type="button" disabled={busy} onClick={() => { setNotice(""); setError(""); setWriting(member); }} aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 text-left font-medium underline decoration-emerald decoration-2 underline-offset-[6px]">
                <PenLine className="size-[1.125rem] shrink-0" /> Modifier le texte
              </button>
              {changes.photos[member.id] && (
                <button type="button" disabled={busy} onClick={() => restore(member)} className="block min-h-11 text-left text-[0.9375rem] text-slate underline underline-offset-4 hover:text-ink">
                  Remettre la photo d'origine
                </button>
              )}
              {changes.texts[member.id] && (
                <button type="button" disabled={busy} onClick={() => restoreText(member)} className="block min-h-11 text-left text-[0.9375rem] text-slate underline underline-offset-4 hover:text-ink">
                  Remettre le texte d'origine
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(draft)} onClose={() => !busy && closeDraft()} labelledBy="photo-title" width="max-w-3xl">
        {draft && (
          <Editor member={draft.member} draft={draft} busy={busy} error={error} onFrame={(frame) => setDraft({ ...draft, frame })} onSave={save} onCancel={closeDraft} />
        )}
      </Modal>
      <Modal open={Boolean(writing)} onClose={() => !busy && closeDraft()} labelledBy="text-title" width="max-w-2xl">
        {writing && <TextEditor key={writing.id} member={writing} busy={busy} error={error} onSave={saveText} onCancel={closeDraft} />}
      </Modal>
    </section>
  );
}
