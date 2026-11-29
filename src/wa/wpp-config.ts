// Precisa ser importado ANTES do WA-JS: ele lê window.WPPConfig ao carregar.
// Sem telemetria e sem servidores de terceiros para prévia de links (o texto das conversas não sai do navegador).
(window as unknown as { WPPConfig: Record<string, unknown> }).WPPConfig = {
  disableGoogleAnalytics: true,
  googleAnalyticsId: null,
  linkPreviewApiServers: [],
  poweredBy: null,
  deviceName: false,
};
