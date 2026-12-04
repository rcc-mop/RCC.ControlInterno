export class ErrorApi extends Error {
  constructor(estado, cuerpo) {
    super(mensajeDe(estado, cuerpo));
    this.name = "ErrorApi";
    this.estado = estado;
    this.cuerpo = cuerpo || {};
    this.errores = Array.isArray(this.cuerpo.errores) ? this.cuerpo.errores : [];
  }
}

function mensajeDe(estado, cuerpo) {
  if (estado === 0) return "No se pudo conectar con la API.";
  if (cuerpo && typeof cuerpo.mensaje === "string" && cuerpo.mensaje) return cuerpo.mensaje;
  if (estado === 400) return "Revise los datos ingresados.";
  if (estado === 404) return "El recurso no existe.";
  if (estado === 409) return "La operación no está permitida.";
  return "No se pudo completar la operación.";
}

export async function solicitar(camino, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(camino, {
      method: opciones.method || "GET",
      headers: opciones.cuerpo ? { "content-type": "application/json" } : undefined,
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, { mensaje: "No se pudo conectar con la API." });
  }
  const texto = await respuesta.text();
  let cuerpo = null;
  if (texto) {
    try {
      cuerpo = JSON.parse(texto);
    } catch {
      cuerpo = { mensaje: "La respuesta no es válida." };
    }
  }
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, cuerpo || {});
  return cuerpo;
}

export const api = {
  listar(filtros = "") {
    const origen = typeof filtros === "string" ? { q: filtros } : filtros;
    const parametros = new URLSearchParams();
    ["q", "area", "criticidad", "estado", "vencimiento"].forEach((clave) => {
      const valor = origen[clave];
      if (typeof valor === "string" && valor.trim()) parametros.set(clave, valor.trim());
    });
    const consulta = parametros.size ? `?${parametros.toString()}` : "";
    return solicitar(`/api/hallazgos${consulta}`);
  },
  obtener(id) {
    return solicitar(`/api/hallazgos/${encodeURIComponent(id)}`);
  },
  crear(datos) {
    return solicitar("/api/hallazgos", { method: "POST", cuerpo: datos });
  },
  editar(id, datos) {
    return solicitar(`/api/hallazgos/${encodeURIComponent(id)}`, { method: "PUT", cuerpo: datos });
  },
  eliminar(id) {
    return solicitar(`/api/hallazgos/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
  ejecutar(id) {
    return solicitar(`/api/hallazgos/${encodeURIComponent(id)}/en-ejecucion`, { method: "POST" });
  },
  cerrar(id, evidenciaCierre) {
    return solicitar(`/api/hallazgos/${encodeURIComponent(id)}/cerrar`, {
      method: "POST",
      cuerpo: { evidenciaCierre },
    });
  },
  indicadores() {
    return solicitar("/api/indicadores");
  },
};
