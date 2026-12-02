/**
 * Relais OAuth chiffré de bout en bout (coque PC Electron / APK Android ↔ navigateur).
 * ------------------------------------------------------------------------------------
 * Google refuse l'authentification OAuth dans les WebViews intégrées, et la coque
 * PC verrouille sa fenêtre sur la seule route du jeu (`desktop/routes.js`).
 *
 * Pour connecter le jeu en un clic sans reconstruire l'exécutable ni exposer les
 * jetons sur le réseau :
 *   1. Le jeu génère en mémoire une paire de clés éphémère ECDH P-256 (clé privée
 *      non extractible), écoute le canal Realtime `oauth-handoff:<id>`, puis ouvre
 *      `/auth?oauth_handoff=<id>&pk=<clé_publique>` dans le navigateur du système.
 *   2. Le navigateur lance Google OAuth, reçoit la session Supabase, chiffre
 *      `{ access_token, refresh_token }` en AES-256-GCM via ECDH avec `pk`, et
 *      diffuse uniquement le chiffré sur le canal Realtime jusqu'à réception d'un
 *      accusé (`ack`) du jeu.
 *   3. Le jeu déchiffre les jetons en mémoire et appelle `supabase.auth.setSession()`.
 */

const HANDOFF_STORAGE_KEY = 'letsplay_oauth_handoff';
const HANDOFF_TTL_MS = 10 * 60 * 1000;
const ID_PATTERN = /^[a-zA-Z0-9_-]{16,64}$/;
const PK_PATTERN = /^[a-zA-Z0-9_-]{80,120}$/;

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function getSubtle() {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('webcrypto-unavailable');
  return subtle;
}

function createHandoffId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  const buf = new Uint8Array(16);
  globalThis.crypto.getRandomValues(buf);
  return bytesToBase64Url(buf);
}

/** Chiffre un objet JSON pour la clé publique ECDH P-256 brute (`pkBase64Url`). */
export async function encryptHandoffPayload(pkBase64Url, payloadObj) {
  const subtle = getSubtle();
  const receiverPubRaw = base64UrlToBytes(pkBase64Url);
  const receiverPubKey = await subtle.importKey(
    'raw',
    receiverPubRaw,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const senderKeys = await subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveKey'],
  );
  const senderPubRaw = new Uint8Array(await subtle.exportKey('raw', senderKeys.publicKey));
  const aesKey = await subtle.deriveKey(
    { name: 'ECDH', public: receiverPubKey },
    senderKeys.privateKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(JSON.stringify(payloadObj));
  const cipherBuf = await subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, encoded);
  return {
    epk: bytesToBase64Url(senderPubRaw),
    iv: bytesToBase64Url(iv),
    ct: bytesToBase64Url(new Uint8Array(cipherBuf)),
  };
}

/** Déchiffre un message produit par `encryptHandoffPayload`. */
export async function decryptHandoffPayload(privateKey, { epk, iv, ct }) {
  const subtle = getSubtle();
  const senderPubKey = await subtle.importKey(
    'raw',
    base64UrlToBytes(epk),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const aesKey = await subtle.deriveKey(
    { name: 'ECDH', public: senderPubKey },
    privateKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const plainBuf = await subtle.decrypt(
    { name: 'AES-GCM', iv: base64UrlToBytes(iv) },
    aesKey,
    base64UrlToBytes(ct),
  );
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

/**
 * Lit `?oauth_handoff=…&pk=…` dans l'URL à l'arrivée dans le navigateur système
 * et le mémorise dans `sessionStorage` le temps de l'aller-retour chez Google.
 */
export function captureOAuthHandoffFromSearch(search) {
  if (typeof search !== 'string' || !search) return null;
  try {
    const params = new URLSearchParams(search);
    const handoffId = (params.get('oauth_handoff') || '').trim();
    const pk = (params.get('pk') || '').trim();
    if (!ID_PATTERN.test(handoffId) || !PK_PATTERN.test(pk)) return null;
    const record = { handoffId, pk, at: Date.now() };
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(record));
    }
    return record;
  } catch {
    return null;
  }
}

export function readPendingOAuthHandoff() {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed
      || !ID_PATTERN.test(parsed.handoffId || '')
      || !PK_PATTERN.test(parsed.pk || '')
      || !Number.isFinite(parsed.at)
      || Date.now() - parsed.at > HANDOFF_TTL_MS
    ) {
      window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingOAuthHandoff() {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
  } catch {}
}

/**
 * Côté navigateur système : chiffre la session fraîchement ouverte et l'envoie
 * au jeu en attente sur le canal Realtime.
 */
export async function sendSessionToWaitingApp({ supabase, handoff, session }) {
  if (!supabase || !handoff || !session?.access_token || !session?.refresh_token) {
    return false;
  }
  const encrypted = await encryptHandoffPayload(handoff.pk, {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  });

  const channel = supabase.channel(`oauth-handoff:${handoff.handoffId}`, {
    config: { broadcast: { ack: true } },
  });

  let acked = false;
  channel.on('broadcast', { event: 'ack' }, () => {
    acked = true;
  });

  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 3000);
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  for (let attempt = 0; attempt < 5 && !acked; attempt += 1) {
    try {
      await channel.send({
        type: 'broadcast',
        event: 'session',
        payload: encrypted,
      });
    } catch {}
    if (acked) break;
    await new Promise((r) => setTimeout(r, 1100));
  }

  try {
    await supabase.removeChannel(channel);
  } catch {}
  return true;
}

/**
 * Côté jeu (coque PC Electron / APK Android) : prépare la paire de clés, écoute
 * le retour et ouvre le navigateur externe sur `/auth?oauth_handoff=…&pk=…`.
 */
export async function startExternalGoogleHandoff({
  supabase,
  siteAuthUrl,
  openExternal,
  onComplete,
  onError,
}) {
  const subtle = getSubtle();
  const handoffId = createHandoffId();
  const keyPair = await subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveKey'],
  );
  const pubRaw = new Uint8Array(await subtle.exportKey('raw', keyPair.publicKey));
  const pk = bytesToBase64Url(pubRaw);

  let closed = false;
  let timeoutId = null;
  const channel = supabase.channel(`oauth-handoff:${handoffId}`, {
    config: { broadcast: { ack: true } },
  });

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (timeoutId) clearTimeout(timeoutId);
    try {
      void supabase.removeChannel(channel);
    } catch {}
  };

  channel.on('broadcast', { event: 'session' }, async (msg) => {
    if (closed) return;
    try {
      const payload = msg?.payload || {};
      const tokens = await decryptHandoffPayload(keyPair.privateKey, payload);
      if (!tokens?.access_token || !tokens?.refresh_token) return;
      try {
        await channel.send({ type: 'broadcast', event: 'ack', payload: { ok: true } });
      } catch {}
      cleanup();
      const { error } = await supabase.auth.setSession({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      });
      if (error) onError?.(error);
      else onComplete?.();
    } catch (err) {
      // Un paquet malformé est ignoré : seule la clé privée valide déchiffre.
    }
  });

  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 2500);
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  timeoutId = setTimeout(() => {
    cleanup();
    onError?.(new Error('oauth-handoff-timeout'));
  }, 5 * 60 * 1000);

  const separator = siteAuthUrl.includes('?') ? '&' : '?';
  const targetUrl = `${siteAuthUrl}${separator}oauth_handoff=${encodeURIComponent(handoffId)}&pk=${encodeURIComponent(pk)}`;
  openExternal(targetUrl);

  return cleanup;
}
