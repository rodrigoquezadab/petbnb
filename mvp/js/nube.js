// ---------- Anuncios de cuidadores en Firestore, por REST (sin SDK: unos pocos KB en vez de ~300 KB) ----------
// Lectura: solo anuncios con estado "aprobado" (los revisa una persona en la consola de Firebase).
// Publicación: sesión anónima de Firebase Auth + escritura con estado "pendiente". Ver firestore.rules.

const nubeActiva = () => Boolean(typeof FIREBASE !== 'undefined' && FIREBASE.apiKey && FIREBASE.projectId);
const DOCS = () => `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FIREBASE.projectId)}/databases/(default)/documents`;

// Valores de Firestore REST <-> JavaScript
function aFirestore(v) {
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(aFirestore) } };
  if (v && typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, aFirestore(x)])) } };
  return { nullValue: null };
}
function deFirestore(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(deFirestore);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, deFirestore(x)]));
  return null;
}

// Campos de la lista: todo menos las fotos grandes (la lista solo muestra la miniatura)
const CAMPOS_LISTA = ['titulo', 'comuna', 'region', 'lat', 'lng', 'mascotas', 'servicios', 'descripcion', 'whatsapp', 'miniatura', 'creado'];
const CACHE_ANUNCIOS = 'anuncios-cache';
const CACHE_MS = 5 * 60 * 1000;

// Devuelve los anuncios aprobados (más nuevos primero). Guarda una copia 5 minutos para no volver a descargarlos.
async function leerAnuncios() {
  if (!nubeActiva()) return [];
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_ANUNCIOS) || 'null');
    if (c && Date.now() - c.t < CACHE_MS) return c.lista;
  } catch { /* sin caché */ }
  const r = await fetch(`${DOCS()}:runQuery?key=${encodeURIComponent(FIREBASE.apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'anuncios' }],
        where: { fieldFilter: { field: { fieldPath: 'estado' }, op: 'EQUAL', value: { stringValue: 'aprobado' } } },
        select: { fields: CAMPOS_LISTA.map(fieldPath => ({ fieldPath })) },
        limit: 300,
      },
    }),
  });
  if (!r.ok) throw new Error(`Firestore respondió ${r.status}`);
  const lista = (await r.json())
    .filter(x => x.document)
    .map(x => ({ id: x.document.name.split('/').pop(), ...deFirestore({ mapValue: { fields: x.document.fields } }) }))
    .sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
  try { sessionStorage.setItem(CACHE_ANUNCIOS, JSON.stringify({ t: Date.now(), lista })); } catch { /* caché llena */ }
  return lista;
}

// Sesión anónima: identifica al autor sin pedirle cuenta ni contraseña
async function sesionAnonima() {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FIREBASE.apiKey)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
  });
  if (!r.ok) throw new Error('No se pudo iniciar la sesión');
  const j = await r.json();
  return { token: j.idToken, uid: j.localId };
}

const idAleatorio = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 20);

// Guarda un anuncio nuevo con estado "pendiente" y la fecha del servidor
async function publicarAnuncio(datos) {
  if (!nubeActiva()) throw new Error('inactiva');
  const { token, uid } = await sesionAnonima();
  const nombre = `projects/${FIREBASE.projectId}/databases/(default)/documents/anuncios/${idAleatorio()}`;
  const campos = { ...datos, estado: 'pendiente', uid };
  const r = await fetch(`${DOCS()}:commit?key=${encodeURIComponent(FIREBASE.apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      writes: [{
        update: { name: nombre, fields: aFirestore(campos).mapValue.fields },
        updateTransforms: [{ fieldPath: 'creado', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: false },
      }],
    }),
  });
  if (!r.ok) throw new Error(`Firestore respondió ${r.status}`);
}
