// VitaLink Clínica — configuração do projeto Supabase separado da clínica.
// API_BASE preenchido: a tela liga na API de verdade, não em demonstração local.
window.VITALINK_CLINICA_CONFIG = {
  API_BASE: "https://rebemgfcpsoigrjnedou.supabase.co/functions/v1/clinica",
  CLINIC_EMAIL: "vitalink.saudehumana@gmail.com",
  // Bloqueio por inatividade desligado na demonstração; ligar só para outro uso futuro.
  INACTIVITY_ENABLED: false,
  INACTIVITY_SECONDS: 300
};
