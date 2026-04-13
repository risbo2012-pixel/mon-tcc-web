import { useEffect, useMemo, useState } from 'react';

const CARTE = {
  valeurs: ['Travail', 'Respect', 'Famille', 'Discipline', 'Amour', 'Effort', 'Détermination'],
  forces: ['Persévérant', 'Discipliné', 'Physique travaillé par le sport', 'Curieux', 'Intelligent', 'Déterminé', 'Ambitieux', 'Empathique'],
  reussites: [
    '70 jours sans alcool depuis février',
    'Sportif — 5 séances/semaine',
    "54 livres lus l'année passée",
    'Lecteur quotidien à haute voix',
    'Fonctionnaire des Nations Unies',
    'A combattu et combat la dépression',
    'Construit sa propre maison',
    'Créé son propre outil TCC',
    'Appris à parler en public',
    'Se construit chaque jour par la discipline'
  ],
  croyances: [
    'Je suis capable — je le prouve chaque jour',
    "J'ai du respect pour moi-même",
    'Je suis fier de moi',
    'Je fais ce que je dis',
    'Je peux tenir un engagement',
    "Je peux m'en sortir",
    "L'opinion des autres ne m'arrête pas",
    "Les pressions internes ne m'arrêtent pas"
  ],
  engagements: [
    'Me construire émotionnellement, physiquement, intellectuellement',
    'Fonder une famille',
    'Être en santé mentale et physique',
    'Construire ma carrière',
    'Investir dans mes passions'
  ]
};

const DISTORSIONS = [
  'Tout ou rien', 'Surgénéralisation', 'Filtre négatif', 'Dévalorisation du positif',
  'Lecture des pensées', 'Prédiction négative', 'Catastrophisme', 'Raisonnement émotionnel',
  'Les « je dois »', 'Étiquetage', 'Personnalisation'
];

const EMOTIONS = ['Anxieux', 'Triste', 'En colère', 'Honteux', 'Coupable', 'Découragé', 'Frustré', 'Autre'];
const COMPORTEMENTS = ['Évitement', 'Isolement', 'Agressivité', 'Procrastination', 'Rumination', 'Impulsivité', 'Autre'];
const STEPS = ['pensee', 'manifestation', 'norme', 'analyse', 'contrearguments', 'ecart', 'besoin', 'evaluation'];

const STEP_LABELS = {
  pensee: 'Pensée',
  manifestation: 'Manifestation',
  norme: 'Norme',
  analyse: 'Analyse',
  contrearguments: 'Contre-arguments',
  ecart: 'Écart',
  besoin: 'Besoins & actions',
  evaluation: 'Évaluation'
};

const emptyForm = {
  pensee: '',
  convictionAvant: 80,
  convictionApres: 80,
  intensiteInit: 50,
  intensiteApres: 50,
  distorsions: [],
  emotions: [],
  comportements: [],
  norme: '',
  questions: [],
  reponses: {},
  contrearguments: '',
  ecart: '',
  besoins: '',
  action: '',
  projet: '',
  noteLibre: ''
};

function toggleInArray(arr, value) {
  return arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
}

function buildQuestions(pensee) {
  const base = pensee?.trim() || 'cette pensée';
  return [
    `Quels faits concrets prouvent vraiment : « ${base} » ?`,
    'Quels faits vont dans le sens inverse ?',
    "Suis-je en train de juger toute ma personne à partir d'un moment précis ?",
    "Que dirais-je à quelqu'un que je respecte s'il avait cette même pensée ?",
    'Quelle interprétation plus juste et plus utile puis-je adopter maintenant ?'
  ];
}

function buildNorme(pensee) {
  const text = (pensee || '').toLowerCase();
  if (text.includes('jamais') || text.includes('toujours')) {
    return "La vie réelle n'est presque jamais absolue : un moment difficile ne définit pas toute une personne, ni tout son avenir.";
  }
  if (text.includes('nul') || text.includes('incapable') || text.includes('raté')) {
    return "La valeur d'une personne ne se résume pas à une erreur, à une émotion, ni à une difficulté passagère.";
  }
  return "Une pensée n'est pas un fait. Pour être juste, un jugement doit s'appuyer sur des éléments concrets, complets et nuancés.";
}

function buildContreArguments(form) {
  const parts = [];
  if (form.distorsions.length) {
    parts.push(`Ta pensée porte des distorsions visibles : ${form.distorsions.join(', ')}. Donc elle ne peut pas être prise comme une vérité brute.`);
  }
  parts.push(`Ta carte de valeur montre des preuves solides : ${CARTE.reussites.slice(0, 3).join(' ; ')}. Quelqu'un qui fait cela n'est pas défini par une pensée négative.`);
  parts.push(`Tes forces existent déjà dans le réel : ${CARTE.forces.slice(0, 4).join(', ')}. Elles contredisent directement l'idée que tu serais sans ressources.`);
  return parts.join('\n\n');
}

function buildEcart(form) {
  return `Ta pensée dit : « ${form.pensee || '...'} ». Pourtant, la norme rappelle que ${form.norme || 'la pensée doit être vérifiée par des faits'}.\n\nL'écart, c'est que ta pensée parle comme un verdict total, alors que la réalité montre quelque chose de plus nuancé, plus humain et plus juste.`;
}

function buildBesoins(form) {
  const besoins = [];
  if (form.emotions.includes('Anxieux')) besoins.push('sécurité intérieure');
  if (form.emotions.includes('Honteux') || form.emotions.includes('Coupable')) besoins.push('respect de soi');
  if (form.emotions.includes('Découragé') || form.emotions.includes('Triste')) besoins.push('réassurance');
  besoins.push('clarté', 'ancrage');
  const unique = [...new Set(besoins)];
  return {
    besoins: unique.join(', '),
    action: 'Écris 3 faits qui te soutiennent, relis une réussite concrète de ta carte de valeur, puis respire 10 cycles lentement.',
    projet: 'Répéter ce travail de restructuration plusieurs fois par semaine pour affaiblir les pensées automatiques et renforcer une lecture plus juste de toi-même.'
  };
}

function Card({ children, className = '' }) {
  return <div className={`card ${className}`}>{children}</div>;
}

function Chip({ selected, children, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`chip ${selected ? 'chip--selected' : ''}`}>
      {children}
    </button>
  );
}

function RangeField({ label, value, min = 0, max = 100, onChange, suffix = '%' }) {
  return (
    <div>
      <div className="range-label"><span>{label}</span><span>{value}{suffix}</span></div>
      <input className="range" type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div>
      <h2 className="section-title">{children}</h2>
      {sub ? <p className="section-sub">{sub}</p> : null}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('home');
  const [step, setStep] = useState('pensee');
  const [form, setForm] = useState(emptyForm);
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('mon-tcc-records');
      if (raw) setRecords(JSON.parse(raw));
    } catch {
      setRecords([]);
    }
  }, []);

  const persist = (updated) => {
    setRecords(updated);
    localStorage.setItem('mon-tcc-records', JSON.stringify(updated));
  };

  const progress = useMemo(() => Math.round(((STEPS.indexOf(step) + 1) / STEPS.length) * 100), [step]);
  const deltaConviction = Math.max(0, form.convictionAvant - form.convictionApres);
  const deltaIntensite = Math.max(0, form.intensiteInit - form.intensiteApres);

  const reset = () => {
    setForm(emptyForm);
    setStep('pensee');
    setSelected(null);
  };

  const next = () => {
    const index = STEPS.indexOf(step);
    if (index < STEPS.length - 1) setStep(STEPS[index + 1]);
  };

  const prev = () => {
    const index = STEPS.indexOf(step);
    if (index > 0) setStep(STEPS[index - 1]);
  };

  const finalize = () => {
    const record = { ...form, id: Date.now(), date: new Date().toISOString() };
    const updated = [record, ...records];
    persist(updated);
    reset();
    setView('home');
  };

  const deleteRecord = (id) => {
    const updated = records.filter((r) => r.id !== id);
    persist(updated);
    if (selected?.id === id) {
      setSelected(null);
      setView('history');
    }
  };

  if (view === 'home') {
    return (
      <div className="app-shell">
        <div className="container stack-lg">
          <div className="hero">
            <div className="hero-badge">🧠 Restructuration cognitive personnelle</div>
            <h1>Mon TCC</h1>
            <p>Une petite application pour analyser une pensée, la contester, puis revenir à une vision plus juste.</p>
          </div>

          <div className="grid-3">
            <button className="menu-card" onClick={() => { reset(); setView('new'); }}>
              <div className="menu-icon">✨</div>
              <div>
                <div className="menu-title">Nouvelle séance</div>
                <div className="menu-sub">Démarrer un travail pas à pas</div>
              </div>
            </button>

            <button className="menu-card" onClick={() => setView('history')}>
              <div className="menu-icon">📋</div>
              <div>
                <div className="menu-title">Historique ({records.length})</div>
                <div className="menu-sub">Relire les anciennes séances</div>
              </div>
            </button>

            <button className="menu-card" onClick={() => setView('carte')}>
              <div className="menu-icon">🗺️</div>
              <div>
                <div className="menu-title">Carte de valeur</div>
                <div className="menu-sub">Relire tes forces et preuves</div>
              </div>
            </button>
          </div>

          {records[0] ? (
            <Card>
              <div className="card-header"><h3>Dernière séance</h3></div>
              <button className="plain-button left" onClick={() => { setSelected(records[0]); setView('detail'); }}>
                <div className="muted">{new Date(records[0].date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                <div className="strong mt-8">{records[0].pensee}</div>
                <div className="muted mt-8">Conviction {records[0].convictionAvant}% → {records[0].convictionApres}%</div>
              </button>
            </Card>
          ) : null}
        </div>
      </div>
    );
  }

  if (view === 'carte') {
    const sections = [
      ['Valeurs', CARTE.valeurs],
      ['Forces', CARTE.forces],
      ['Réussites', CARTE.reussites],
      ['Croyances', CARTE.croyances],
      ['Engagements', CARTE.engagements]
    ];

    return (
      <div className="app-shell">
        <div className="container stack-md">
          <button className="back-button" onClick={() => setView('home')}>← Retour</button>
          <SectionTitle>Ma carte de valeur</SectionTitle>
          {sections.map(([title, items]) => (
            <Card key={title}>
              <div className="card-header"><h3>{title}</h3></div>
              <div className="chip-wrap">
                {items.map((item) => <span key={item} className="badge">{item}</span>)}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'history') {
    return (
      <div className="app-shell">
        <div className="container stack-md">
          <button className="back-button" onClick={() => setView('home')}>← Retour</button>
          <SectionTitle>Historique</SectionTitle>
          {records.length === 0 ? <Card><div className="empty">Aucune séance enregistrée.</div></Card> : null}
          {records.map((r) => (
            <Card key={r.id}>
              <div className="row-between gap-sm">
                <button className="plain-button left flex-1" onClick={() => { setSelected(r); setView('detail'); }}>
                  <div className="muted">{new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  <div className="strong mt-8">{r.pensee}</div>
                  <div className="muted mt-8">Conviction {r.convictionAvant}% → {r.convictionApres}%</div>
                </button>
                <button className="icon-button" onClick={() => deleteRecord(r.id)}>🗑️</button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'detail' && selected) {
    const fields = [
      ['Pensée', selected.pensee],
      ['Distorsions', selected.distorsions.join(', ')],
      ['Émotions', selected.emotions.join(', ')],
      ['Comportements', selected.comportements.join(', ')],
      ['Norme', selected.norme],
      ['Contre-arguments', selected.contrearguments],
      ['Écart', selected.ecart],
      ['Besoins', selected.besoins],
      ['Action immédiate', selected.action],
      ['Projet', selected.projet],
      ['Note libre', selected.noteLibre]
    ].filter(([, value]) => value);

    return (
      <div className="app-shell">
        <div className="container stack-md">
          <button className="back-button" onClick={() => setView('history')}>← Retour</button>
          <Card>
            <div className="card-header"><h3>Détail de séance</h3></div>
            <div className="stack-sm">
              {fields.map(([label, value]) => (
                <div key={label} className="detail-box">
                  <div className="detail-label">{label}</div>
                  <div className="detail-value">{value}</div>
                </div>
              ))}
              <div className="stats-grid">
                <div className="detail-box">
                  <div className="detail-label">Conviction</div>
                  <div className="detail-value">{selected.convictionAvant}% → {selected.convictionApres}%</div>
                </div>
                <div className="detail-box">
                  <div className="detail-label">Intensité émotionnelle</div>
                  <div className="detail-value">{selected.intensiteInit}/100 → {selected.intensiteApres}/100</div>
                </div>
              </div>
              <button className="danger-button" onClick={() => deleteRecord(selected.id)}>Supprimer</button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="container stack-md">
        <button className="back-button" onClick={() => setView('home')}>← Annuler</button>

        <Card>
          <div className="progress-wrap">
            <div className="row-between muted small">
              <span>{STEP_LABELS[step]}</span>
              <span>{STEPS.indexOf(step) + 1}/{STEPS.length}</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          </div>

          <SectionTitle sub={
            step === 'pensee' ? 'Écris la pensée automatique, mot pour mot.' :
            step === 'manifestation' ? 'Repère comment cette pensée agit sur toi.' :
            step === 'norme' ? "La norme, c'est le fait objectif ou le principe plus juste qui permet d'évaluer la pensée." :
            step === 'analyse' ? 'Questions pour challenger ta pensée.' :
            step === 'contrearguments' ? 'On construit ici une contradiction solide à partir des faits et de ta carte de valeur.' :
            step === 'ecart' ? 'On formule ici le décalage entre le verdict intérieur et la réalité plus juste.' :
            step === 'besoin' ? 'Quel besoin se cache derrière ? Que faire maintenant ?' :
            'Évalue ce qui a changé après la séance.'
          }>{STEP_LABELS[step]}</SectionTitle>

          <div className="stack-md">
            {step === 'pensee' && (
              <>
                <textarea className="textarea" placeholder="Ex : Je suis incompétent, je n'y arriverai jamais..." value={form.pensee} onChange={(e) => setForm((f) => ({ ...f, pensee: e.target.value }))} />
                <RangeField label="Conviction initiale" value={form.convictionAvant} onChange={(v) => setForm((f) => ({ ...f, convictionAvant: v }))} />
              </>
            )}

            {step === 'manifestation' && (
              <>
                <div>
                  <div className="label">Distorsions</div>
                  <div className="chip-wrap">
                    {DISTORSIONS.map((item) => <Chip key={item} selected={form.distorsions.includes(item)} onClick={() => setForm((f) => ({ ...f, distorsions: toggleInArray(f.distorsions, item) }))}>{item}</Chip>)}
                  </div>
                </div>
                <div>
                  <div className="label">Émotions</div>
                  <div className="chip-wrap">
                    {EMOTIONS.map((item) => <Chip key={item} selected={form.emotions.includes(item)} onClick={() => setForm((f) => ({ ...f, emotions: toggleInArray(f.emotions, item) }))}>{item}</Chip>)}
                  </div>
                </div>
                <div>
                  <div className="label">Comportements</div>
                  <div className="chip-wrap">
                    {COMPORTEMENTS.map((item) => <Chip key={item} selected={form.comportements.includes(item)} onClick={() => setForm((f) => ({ ...f, comportements: toggleInArray(f.comportements, item) }))}>{item}</Chip>)}
                  </div>
                </div>
                <RangeField label="Intensité émotionnelle initiale" value={form.intensiteInit} suffix="/100" onChange={(v) => setForm((f) => ({ ...f, intensiteInit: v }))} />
              </>
            )}

            {step === 'norme' && (
              <>
                <button className="primary-button" onClick={() => setForm((f) => ({ ...f, norme: buildNorme(f.pensee) }))}>Suggérer une norme</button>
                <textarea className="textarea" value={form.norme} onChange={(e) => setForm((f) => ({ ...f, norme: e.target.value }))} placeholder="Ex : Une erreur ne définit pas toute une personne." />
              </>
            )}

            {step === 'analyse' && (
              <>
                <button className="primary-button" onClick={() => setForm((f) => ({ ...f, questions: buildQuestions(f.pensee) }))}>Générer des questions</button>
                {form.questions.length === 0 ? <div className="empty">Aucune question générée pour l'instant.</div> : null}
                <div className="stack-sm">
                  {form.questions.map((q) => (
                    <Card key={q} className="subcard">
                      <div className="strong">{q}</div>
                      <textarea
                        className="textarea textarea--small"
                        placeholder="Ta réponse..."
                        value={form.reponses[q] || ''}
                        onChange={(e) => setForm((f) => ({ ...f, reponses: { ...f.reponses, [q]: e.target.value } }))}
                      />
                    </Card>
                  ))}
                </div>
              </>
            )}

            {step === 'contrearguments' && (
              <>
                <button className="primary-button" onClick={() => setForm((f) => ({ ...f, contrearguments: buildContreArguments(f) }))}>Générer des contre-arguments</button>
                <textarea className="textarea" value={form.contrearguments} onChange={(e) => setForm((f) => ({ ...f, contrearguments: e.target.value }))} placeholder="Tes contre-arguments..." />
              </>
            )}

            {step === 'ecart' && (
              <>
                <button className="primary-button" onClick={() => setForm((f) => ({ ...f, ecart: buildEcart(f) }))}>Analyser l'écart</button>
                <textarea className="textarea" value={form.ecart} onChange={(e) => setForm((f) => ({ ...f, ecart: e.target.value }))} placeholder="Quel est l'écart constaté ?" />
              </>
            )}

            {step === 'besoin' && (
              <>
                <button className="primary-button" onClick={() => setForm((f) => ({ ...f, ...buildBesoins(f) }))}>Identifier besoins & actions</button>
                <div>
                  <div className="label">Besoins</div>
                  <textarea className="textarea textarea--small" value={form.besoins} onChange={(e) => setForm((f) => ({ ...f, besoins: e.target.value }))} />
                </div>
                <div>
                  <div className="label">Action immédiate (5 min)</div>
                  <textarea className="textarea textarea--small" value={form.action} onChange={(e) => setForm((f) => ({ ...f, action: e.target.value }))} />
                </div>
                <div>
                  <div className="label">Projet plus long</div>
                  <textarea className="textarea textarea--small" value={form.projet} onChange={(e) => setForm((f) => ({ ...f, projet: e.target.value }))} />
                </div>
              </>
            )}

            {step === 'evaluation' && (
              <>
                <div className="quote-box">“{form.pensee || 'Pensée non renseignée'}”</div>
                <RangeField label="Conviction maintenant" value={form.convictionApres} onChange={(v) => setForm((f) => ({ ...f, convictionApres: v }))} />
                <RangeField label="Intensité émotionnelle maintenant" value={form.intensiteApres} suffix="/100" onChange={(v) => setForm((f) => ({ ...f, intensiteApres: v }))} />
                <div className="stats-grid">
                  <Card className="stat-card"><div className="muted">Baisse de conviction</div><div className="stat-value">-{deltaConviction}%</div></Card>
                  <Card className="stat-card"><div className="muted">Baisse d'intensité</div><div className="stat-value">-{deltaIntensite} pts</div></Card>
                </div>
                <div>
                  <div className="label">Note libre</div>
                  <textarea className="textarea textarea--small" value={form.noteLibre} onChange={(e) => setForm((f) => ({ ...f, noteLibre: e.target.value }))} placeholder="Comment te sens-tu après cette séance ?" />
                </div>
              </>
            )}
          </div>
        </Card>

        <div className="row-between gap-sm">
          {step !== STEPS[0] ? <button className="secondary-button" onClick={prev}>← Retour</button> : <span />}
          {step !== 'evaluation'
            ? <button className="primary-button" onClick={next} disabled={step === 'pensee' && !form.pensee.trim()}>Suivant →</button>
            : <button className="primary-button" onClick={finalize}>Terminer la séance</button>}
        </div>
      </div>
    </div>
  );
}
