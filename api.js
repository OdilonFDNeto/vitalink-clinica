// Cliente da API do VitaLink Clínica. Token de sessão fica só neste aparelho.
window.VitaLinkClinicaAPI = (() => {
  const cfg = window.VITALINK_CLINICA_CONFIG || {};
  const base = (cfg.API_BASE || "").replace(/\/$/, "");
  const token = () => localStorage.getItem("vitalink-clinica-token") || "";
  async function call(path, options = {}) {
    if (!base) throw new Error("Servidor da clínica ainda não configurado (demonstração local).");
    const res = await fetch(base + path, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token(), ...(options.headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || ("Erro " + res.status));
    return data;
  }
  return {
    configured: () => !!base,
    login: async (nomeCurto, codigo) => {
      const data = await call("/login", { method: "POST", body: JSON.stringify({ nomeCurto, codigo }) });
      localStorage.setItem("vitalink-clinica-token", data.token);
      return data;
    },
    logout: () => localStorage.removeItem("vitalink-clinica-token"),
    patients: () => call("/patients"),
    createPatient: (p) => call("/patients", { method: "POST", body: JSON.stringify(p) }),
    archivePatient: (id, motivo) => call("/patients/" + id + "/archive", { method: "POST", body: JSON.stringify({ motivo }) }),
    restorePatient: (id) => call("/patients/" + id + "/restore", { method: "POST", body: "{}" }),
    saveRecord: (patientId, kind, payload) => call("/patients/" + patientId + "/records", { method: "POST", body: JSON.stringify({ kind, payload }) }),
    audit: () => call("/audit"),
    requestDocument: (body) => call("/document-requests", { method: "POST", body: JSON.stringify(body) }),
    shareDocument: (id, days) => call("/document-requests/" + id + "/share", { method: "POST", body: JSON.stringify({ days }) }),
    revokeShare: (id) => call("/shares/" + id + "/revoke", { method: "POST", body: "{}" }),
    createQr: (patientId, minutes) => call("/qr", { method: "POST", body: JSON.stringify({ patientId, minutes }) }),
    revokeQr: (id) => call("/qr/" + id + "/revoke", { method: "POST", body: "{}" })
  };
})();
