// Cliente da API do VitaLink Clínica. Token de sessão fica só neste aparelho.
window.VitaLinkClinicaAPI = (() => {
  const cfg = window.VITALINK_CLINICA_CONFIG || {};
  const base = (cfg.API_BASE || "").replace(/\/$/, "");
  const token = () => localStorage.getItem("vitalink-clinica-token") || "";
  // Aceita variações de digitação do nome curto: "Dr.Exemplo", "dr exemplo",
  // "DR.  EXEMPLO" e espaços a mais viram "Dr. Exemplo" antes de enviar.
  const normalizeNomeCurto = (value) => String(value || "")
    .trim()
    .replace(/\s*\.\s*/g, ". ").replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLocaleLowerCase("pt-BR");
      if (lower === "dr" || lower === "dr.") return "Dr.";
      if (lower === "dra" || lower === "dra.") return "Dra.";
      return lower.charAt(0).toLocaleUpperCase("pt-BR") + lower.slice(1);
    })
    .join(" ");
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
    normalizeNomeCurto,
    login: async (nomeCurto, codigo, area) => {
      const nomeNormalizado = normalizeNomeCurto(nomeCurto);
      const data = await call("/login", { method: "POST", body: JSON.stringify({ nomeCurto: nomeNormalizado, nome_curto: nomeNormalizado, codigo: String(codigo || "").trim(), area: area || "profissional" }) });
      localStorage.setItem("vitalink-clinica-token", data.token);
      return data;
    },
    requestPasswordReset: (email) => call("/password-reset/request", { method: "POST", body: JSON.stringify({ email: String(email || "").trim() }) }),
    completePasswordReset: (accessToken, novaSenha) => call("/password-reset/complete", { method: "POST", body: JSON.stringify({ accessToken, novaSenha }) }),
    logout: () => localStorage.removeItem("vitalink-clinica-token"),
    patients: () => call("/patients"),
    createPatient: (p) => call("/patients", { method: "POST", body: JSON.stringify({ nome: p.nome, nascimento: p.nascimento || p.nasc || null, telefone: p.telefone || p.tel || null, rua: p.rua || null, numero: p.numero || null, fotoRegistro: p.foto || null }) }),
    updatePatientPhoto: (id, foto) => call("/patients/" + id + "/foto", { method: "POST", body: JSON.stringify({ fotoRegistro: foto || null }) }),
    archivePatient: (id, motivo) => call("/patients/" + id + "/archive", { method: "POST", body: JSON.stringify({ motivo }) }),
    restorePatient: (id) => call("/patients/" + id + "/restore", { method: "POST", body: "{}" }),
    saveRecord: (patientId, kind, payload, recordId) => call("/patients/" + patientId + "/records", { method: "POST", body: JSON.stringify({ kind, payload, recordId: recordId || null, record_id: recordId || null }) }),
    audit: () => call("/audit"),
    abaSecretaria: (ativa) => call("/clinic/secretaria-aba",{method:"POST",body:JSON.stringify({ativa})}),
    chegadas: () => call("/secretaria/chegadas"),
    criarPacienteSecretaria: (b) => call("/secretaria/pacientes",{method:"POST",body:JSON.stringify(b)}),
    registrarChegada: (patientId,status) => call("/secretaria/chegadas",{method:"POST",body:JSON.stringify({patientId,status})}),
    statusChegada: (id,status) => call("/secretaria/chegadas/"+id+"/status",{method:"POST",body:JSON.stringify({status})}),
    setAuditRetention: (days) => call("/audit/retention", { method: "POST", body: JSON.stringify({ days, dias: days }) }),
    deleteAuditNow: (confirmacao) => call("/audit/delete-now", { method: "POST", body: JSON.stringify({ confirmacao }) }),
    requestDocument: (body) => call("/document-requests", { method: "POST", body: JSON.stringify({ ...body, patientId: body.patientId || body.patient_id, patient_id: body.patient_id || body.patientId, targetNome: body.targetNome || body.target_nome, target_nome: body.target_nome || body.targetNome }) }),
    shareDocument: (id, days) => call("/document-requests/" + id + "/share", { method: "POST", body: JSON.stringify({ days }) }),
    revokeShare: (id) => call("/shares/" + id + "/revoke", { method: "POST", body: "{}" }),
    createQr: (patientId, minutes) => call("/qr", { method: "POST", body: JSON.stringify({ patientId, patient_id: patientId, minutes }) }),
    revokeQr: (id) => call("/qr/" + id + "/revoke", { method: "POST", body: "{}" })
  };
})();
