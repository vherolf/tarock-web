// Base64 encode/decode with full unicode support
function _b64encode(str) {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
      (_, p1) => String.fromCharCode(parseInt(p1, 16)))
  );
}

function _b64decode(b64) {
  return decodeURIComponent(
    atob(b64.replace(/\s/g, '')).split('').map(
      c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join('')
  );
}

function getToken() {
  return localStorage.getItem('tarock_pat') || '';
}

function setToken(token) {
  localStorage.setItem('tarock_pat', token.trim());
}

async function apiGet(path) {
  const token = getToken();
  const url = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/contents/${path}?ref=${CONFIG.branch}`;
  const headers = { Accept: 'application/vnd.github.v3+json' };
  if (token) headers.Authorization = `token ${token}`;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Could not load data (HTTP ${res.status})`);
  const data = await res.json();
  return {
    content: JSON.parse(_b64decode(data.content)),
    sha: data.sha
  };
}

async function apiPut(path, content, sha, message) {
  const token = getToken();
  if (!token) throw new Error('No GitHub token set. Add it in Settings.');

  const url = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/contents/${path}`;
  const body = {
    message: message || `Update ${path}`,
    content: _b64encode(JSON.stringify(content, null, 2)),
    branch: CONFIG.branch
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `token ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Save failed (HTTP ${res.status})`);
  }

  const data = await res.json();
  return data.content.sha;
}
