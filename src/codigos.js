function formatearCodigo(correlativo) {
  const ancho = Math.max(4, String(correlativo).length);
  return `H-${String(correlativo).padStart(ancho, "0")}`;
}

function numeroCodigo(codigo) {
  if (typeof codigo !== "string") return null;
  const coincidencia = /^H-(\d{4,})$/.exec(codigo);
  if (!coincidencia) return null;
  const numero = Number(coincidencia[1]);
  if (!Number.isSafeInteger(numero) || numero < 1) return null;
  return numero;
}

module.exports = { formatearCodigo, numeroCodigo };
