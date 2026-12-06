// Scheduled: snapshots every game in GAMES every 5 minutes.
import { GAMES } from '../lib/games.mjs';
import { appendRows, store } from '../lib/store.mjs';

// One-time import of the history collected by the old VPS tracker. Remove once meta/legacy-import says done.
const LEGACY_STATS_URL = 'http://169.58.190.133:3000/api/stats';
const LEGACY_MAX_ATTEMPTS = 3;

// Public servers only: reserved/private servers (e.g. TeleportService:ReserveServer) are not listed by Roblox
async function fetchServerStats(placeId) {
  let servers = 0;
  let playing = 0;
  let cursor = '';
  for (let page = 0; page < 10; page++) {
    const url = `https://games.roblox.com/v1/games/${placeId}/servers/Public?sortOrder=Asc&limit=100${cursor ? `&cursor=${cursor}` : ''}`;
    let res = await fetch(url);
    if (res.status === 429) { // the server list rate-limits hard; one retry usually gets through
      await new Promise(r => setTimeout(r, 2000 + Math.random() * 2000));
      res = await fetch(url);
    }
    if (!res.ok) throw new Error(`servers ${placeId}: HTTP ${res.status}`);
    const json = await res.json();
    for (const s of json.data || []) {
      servers++;
      playing += s.playing || 0;
    }
    if (!json.nextPageCursor) break;
    cursor = json.nextPageCursor;
  }
  return { servers, playing };
}

async function fetchStats({ universeId, places }) {
  const [gameRes, votesRes, favRes] = await Promise.all([
    fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`),
    fetch(`https://games.roblox.com/v1/games/votes?universeIds=${universeId}`),
    fetch(`https://games.roblox.com/v1/games/${universeId}/favorites/count`)
  ]);

  const game = (await gameRes.json()).data[0];
  const votes = (await votesRes.json()).data[0];
  const favorites = (await favRes.json()).favoritesCount;

  const row = {
    timestamp: new Date().toISOString(),
    universeId,
    playing: game.playing,
    visits: game.visits,
    upVotes: votes.upVotes,
    downVotes: votes.downVotes,
    favorites,
    servers: 0
  };

  if (places) {
    // { <placeId>: { servers, playing } }, null where the server list could not be fetched
    row.places = {};
    for (const { id } of places) {
      row.places[id] = await fetchServerStats(id).catch(err => { console.error(err.message); return null; });
      row.servers += row.places[id]?.servers ?? 0;
    }
  } else {
    row.servers = await fetchServerStats(game.rootPlaceId).then(s => s.servers).catch(() => 0);
  }

  return row;
}

async function importLegacyHistory() {
  const s = store();
  const state = (await s.get('meta/legacy-import', { type: 'json' })) || { attempts: 0 };
  if (state.done || state.attempts >= LEGACY_MAX_ATTEMPTS) return;

  state.attempts++;
  try {
    const res = await fetch(LEGACY_STATS_URL, { signal: AbortSignal.timeout(15000) });
    const rows = await res.json();
    await appendRows(rows);
    state.done = true;
    state.rows = rows.length;
    console.log(`imported ${rows.length} legacy rows`);
  } catch (err) {
    console.error(`legacy import attempt ${state.attempts} failed:`, err.message);
  }
  await s.setJSON('meta/legacy-import', state);
}

export default async () => {
  await importLegacyHistory();

  const results = await Promise.allSettled(GAMES.map(fetchStats));
  const rows = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') rows.push(r.value);
    else console.error(`Failed for universeId ${GAMES[i].universeId}:`, r.reason?.message);
  });
  await appendRows(rows);
  console.log(rows);
};

export const config = { schedule: '*/5 * * * *' };
