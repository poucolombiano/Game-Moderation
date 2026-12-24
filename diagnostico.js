// Comprueba si Discord acepta el token y la IP del servidor
(async () => {
  const token = process.env.DISCORD_TOKEN;
  if (!token) return console.log("[Diag] Falta DISCORD_TOKEN");

  try {
    const respuesta = await fetch("https://discord.com/api/v10/gateway/bot", {
      headers: { authorization: `Bot ${token}` },
      signal: AbortSignal.timeout(15000),
    });
    const cuerpo = await respuesta.text();
    console.log("[Diag] Estado:", respuesta.status);
    console.log("[Diag] Reintentar en (segundos):", respuesta.headers.get("retry-after"));
    console.log("[Diag] Respuesta:", cuerpo.slice(0, 400));
  } catch (error) {
    console.log("[Diag] No se pudo contactar a Discord:", error.message);
  }
})();
