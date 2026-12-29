import { supabase } from './supabase';

// Identifiant canonique d'un article : "/news/<slug>"
export function normalizeArticleId(route) {
  if (!route) return '';
  let s = String(route).trim();
  // "/news/physint" -> "/news/physint"
  // "physint" -> "/news/physint"
  if (!s.startsWith('/')) s = `/news/${s}`;
  s = s.replace(/\/+$/, '').toLowerCase();
  if (s === '/news') return s;
  if (!s.startsWith('/news/')) {
    // dossier fallback : on garde tel quel
    s = `/news/${s.replace(/^\/news\//, '')}`;
  }
  return s;
}

export function formatViews(n) {
  const count = Number(n) || 0;
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(count >= 10_000_000 ? 0 : 1).replace('.', ',')} M`;
  if (count >= 1000) {
    // 1 240 -> "1,2 k" ; 12 340 -> "12,3 k"
    const k = count / 1000;
    const fixed = k >= 100 ? k.toFixed(0) : k >= 10 ? k.toFixed(1) : k.toFixed(1);
    return `${fixed.replace('.', ',')} k`;
  }
  return String(count);
}

const LS_SESSION_PREFIX = 'article_viewed:';

// ---------------------------------------------------------------------------
// Supabase (global)
// ---------------------------------------------------------------------------
async function fetchSupabaseViews(ids) {
  if (!supabase) return null;
  const normalized = ids.map(normalizeArticleId).filter(Boolean);
  if (!normalized.length) return {};
  try {
    const { data, error } = await supabase
      .from('article_views')
      .select('article_id, views')
      .in('article_id', normalized);
    if (error) throw error;
    const byId = Object.fromEntries((data || []).map((row) => [normalizeArticleId(row.article_id), Number(row.views) || 0]));
    // Un article absent de la base n'a pas de total connu : jamais de chiffre inventé.
    const full = {};
    for (const nid of normalized) {
      full[nid] = byId[nid] ?? null;
    }
    return full;
  } catch {
    return null;
  }
}

async function incrementSupabaseView(articleId) {
  if (!supabase) return null;
  const nid = normalizeArticleId(articleId);
  if (!nid) return null;
  // Anti-spam par onglet (30 min) avant d'appeler le serveur
  try {
    const sessionKey = LS_SESSION_PREFIX + nid;
    const last = Number(localStorage.getItem(sessionKey) || 0);
    if (last && Date.now() - last < 30 * 60 * 1000) return null;
    // On marque déjà pour éviter le double-clic
    localStorage.setItem(sessionKey, String(Date.now()));
  } catch { /* ignore */ }

  // Chemin 1 : RPC atomique (recommandé, si la migration a été appliquée)
  try {
    const { data, error } = await supabase.rpc('increment_article_view', { p_article_id: nid });
    if (!error && data != null) return Number(data);
    if (error && !/function.*does not exist|not found/i.test(error.message)) throw error;
  } catch {
    // fallback direct upsert (si les droits le permettent)
  }

  // Chemin 2 : lecture + upsert manuel (nécessite RLS insert/update true)
  try {
    const { data: existing } = await supabase.from('article_views').select('views').eq('article_id', nid).maybeSingle();
    const next = (existing?.views ?? 0) + 1;
    const { data, error } = await supabase
      .from('article_views')
      .upsert({ article_id: nid, views: next, updated_at: new Date().toISOString() }, { onConflict: 'article_id' })
      .select('views')
      .single();
    if (error) throw error;
    return Number(data?.views ?? next);
  } catch {
    return null;
  }
}

export async function getArticleViews(ids) {
  const supa = await fetchSupabaseViews(ids);
  if (supa) return supa;
  // Sans serveur, le total réel est inconnu : l'interface masque le compteur.
  return {};
}

export async function incrementArticleView(articleId) {
  return incrementSupabaseView(articleId);
}

// Hook-like helper for components that just want the map.
export async function fetchViewsForArticles(articlesOrIds) {
  const ids = Array.isArray(articlesOrIds)
    ? articlesOrIds.map((item) => (typeof item === 'string' ? item : item.to || item.articleId || item.slug || '')).filter(Boolean)
    : [];
  if (!ids.length) return {};
  return getArticleViews(ids);
}
