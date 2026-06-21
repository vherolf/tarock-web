let _data = null;
let _sha = null;

async function loadData() {
  const result = await apiGet(CONFIG.dataPath);
  _data = result.content;
  _sha = result.sha;
  return _data;
}

async function saveData(message) {
  _sha = await apiPut(CONFIG.dataPath, _data, _sha, message);
}

function getData() {
  return _data;
}

function addPlayer(name) {
  const id = String(Date.now());
  _data.players.push({ id, name: name.trim() });
  return id;
}

function deletePlayer(id) {
  _data.players = _data.players.filter(p => p.id !== id);
  for (const r of _data.rounds) {
    r.results = r.results.filter(res => res.player_id !== id);
  }
}

function addRound(pointsMap) {
  // pointsMap: { player_id: points }
  const roundNum = _data.rounds.length + 1;
  _data.rounds.push({
    round: roundNum,
    results: Object.entries(pointsMap).map(([player_id, points]) => ({
      player_id,
      points: Number(points)
    }))
  });
  return roundNum;
}

function getRankings() {
  if (!_data) return [];
  const totals = {};
  for (const p of _data.players) totals[p.id] = 0;
  for (const r of _data.rounds) {
    for (const res of r.results) {
      totals[res.player_id] = (totals[res.player_id] || 0) + res.points;
    }
  }
  return [..._data.players]
    .map(p => ({ ...p, total: totals[p.id] ?? 0 }))
    .sort((a, b) => b.total - a.total);
}

function getPlayerName(id) {
  return (_data?.players.find(p => p.id === id))?.name ?? id;
}
