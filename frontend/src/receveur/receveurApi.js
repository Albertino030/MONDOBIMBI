const API_ROOT = "/api/receveur";

async function request(path, options = {}) {
  const response = await fetch(`${API_ROOT}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...(options.headers || {}),
    },
    ...options,
  });

  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; }
  catch { throw new Error(`Réponse serveur non JSON (HTTP ${response.status}). Vérifiez les journaux PHP.`); }

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Erreur HTTP ${response.status}`);
  }
  return data;
}

export const receveurApi = {
  dashboard: () => request("/dashboard"),
  elevesABord: () => request("/eleves-a-bord"),
  presences: (params = {}) => request(`/presences${new URLSearchParams(params).toString() ? `?${new URLSearchParams(params)}` : ""}`),
  scan: (payload) => request("/presences/scan", { method: "POST", body: JSON.stringify(payload) }),
  incidents: () => request("/incidents"),
  creerIncident: (payload) => request("/incidents", { method: "POST", body: JSON.stringify(payload) }),
};
