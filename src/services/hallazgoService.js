const { randomUUID } = require("node:crypto");
const { formatearCodigo } = require("../codigos");
const { ErrorNoEncontrado, ErrorConflicto } = require("../errores");
const { fechaCivil, plazoDe, estaAbierto, cumpleVencimiento } = require("../fechas");

function crearServicioHallazgos({ repositorio, reloj = () => new Date(), identificador = randomUUID }) {
  return {
    listar(filtros = {}) {
      const hoy = fechaCivil(reloj());
      const consulta = typeof filtros === "string" ? { q: filtros } : filtros;
      return repositorio.leer().then((documento) => filtrarYOrdenar(documento.hallazgos, consulta, hoy));
    },
    obtener(id) {
      const hoy = fechaCivil(reloj());
      return repositorio.leer().then((documento) => {
        const hallazgo = documento.hallazgos.find((item) => item.id === id);
        if (!hallazgo) throw new ErrorNoEncontrado();
        return presentar(hallazgo, hoy);
      });
    },
    registrar(datos) {
      const instante = reloj();
      return repositorio.actualizar((documento) => {
        const ahora = instante.toISOString();
        const hallazgo = {
          id: identificador(),
          codigo: formatearCodigo(documento.ultimoCorrelativo + 1),
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          area: datos.area,
          criticidad: datos.criticidad,
          responsable: datos.responsable,
          fechaDeteccion: datos.fechaDeteccion,
          fechaComprometida: datos.fechaComprometida,
          accionCorrectiva: datos.accionCorrectiva,
          estado: "Pendiente",
          evidenciaCierre: null,
          fechaCierre: null,
          fechaCreacion: ahora,
          fechaActualizacion: ahora,
        };
        return {
          documento: {
            ultimoCorrelativo: documento.ultimoCorrelativo + 1,
            hallazgos: [...documento.hallazgos, hallazgo],
          },
          resultado: hallazgo,
        };
      }).then((hallazgo) => presentar(hallazgo, fechaCivil(instante)));
    },
    editar(id, datos) {
      const instante = reloj();
      return repositorio.actualizar((documento) => sustituir(documento, id, (actual) => {
        if (actual.estado === "Cerrado") {
          throw new ErrorConflicto("Un hallazgo cerrado no puede editarse.");
        }
        return {
          ...actual,
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          area: datos.area,
          criticidad: datos.criticidad,
          responsable: datos.responsable,
          fechaDeteccion: datos.fechaDeteccion,
          fechaComprometida: datos.fechaComprometida,
          accionCorrectiva: datos.accionCorrectiva,
          fechaActualizacion: instante.toISOString(),
        };
      })).then((hallazgo) => presentar(hallazgo, fechaCivil(instante)));
    },
    eliminar(id) {
      return repositorio.actualizar((documento) => {
        const actual = documento.hallazgos.find((item) => item.id === id);
        if (!actual) throw new ErrorNoEncontrado();
        if (actual.estado === "Cerrado") {
          throw new ErrorConflicto("No se puede eliminar un hallazgo cerrado.");
        }
        if (actual.estado !== "Pendiente") {
          throw new ErrorConflicto("No se puede eliminar un hallazgo en ejecución.");
        }
        return {
          documento: {
            ultimoCorrelativo: documento.ultimoCorrelativo,
            hallazgos: documento.hallazgos.filter((item) => item.id !== id),
          },
          resultado: null,
        };
      });
    },
    cerrar(id, evidenciaCierre) {
      const instante = reloj();
      return repositorio.actualizar((documento) => sustituir(documento, id, (actual) => {
        if (actual.estado !== "En ejecución") {
          throw new ErrorConflicto("Solo un hallazgo en ejecución puede cerrarse.");
        }
        if (!accionValida(actual.accionCorrectiva)) {
          throw new ErrorConflicto("La acción correctiva no permite el cierre.");
        }
        const ahora = instante.toISOString();
        return {
          ...actual,
          estado: "Cerrado",
          evidenciaCierre,
          fechaCierre: ahora,
          fechaActualizacion: ahora,
        };
      })).then((hallazgo) => presentar(hallazgo, fechaCivil(instante)));
    },
    pasarAEnEjecucion(id) {
      const instante = reloj();
      return repositorio.actualizar((documento) => sustituir(documento, id, (actual) => {
        if (actual.estado !== "Pendiente") {
          throw new ErrorConflicto("Solo un hallazgo pendiente puede pasar a en ejecución.");
        }
        return {
          ...actual,
          estado: "En ejecución",
          fechaActualizacion: instante.toISOString(),
        };
      })).then((hallazgo) => presentar(hallazgo, fechaCivil(instante)));
    },
    indicadores() {
      const hoy = fechaCivil(reloj());
      return repositorio.leer().then((documento) => calcularIndicadores(documento.hallazgos, hoy));
    },
  };
}

function accionValida(valor) {
  return typeof valor === "string" && valor.trim() === valor && valor.length >= 10 && valor.length <= 2000;
}

function sustituir(documento, id, transformar) {
  const indice = documento.hallazgos.findIndex((item) => item.id === id);
  if (indice === -1) throw new ErrorNoEncontrado();
  const actualizado = transformar(documento.hallazgos[indice]);
  const hallazgos = documento.hallazgos.slice();
  hallazgos[indice] = actualizado;
  return {
    documento: { ultimoCorrelativo: documento.ultimoCorrelativo, hallazgos },
    resultado: actualizado,
  };
}

function presentar(hallazgo, hoy) {
  const copia = structuredClone(hallazgo);
  copia.plazo = estaAbierto(hallazgo) ? plazoDe(hallazgo.fechaComprometida, hoy) : null;
  return copia;
}

function filtrarYOrdenar(hallazgos, filtros, hoy) {
  const busqueda = typeof filtros.q === "string" ? filtros.q.trim().toLocaleLowerCase("es") : "";
  const filtrados = hallazgos.filter((hallazgo) => {
    if (busqueda) {
      const coincide = [hallazgo.codigo, hallazgo.titulo, hallazgo.responsable].some((campo) =>
        String(campo).toLocaleLowerCase("es").includes(busqueda),
      );
      if (!coincide) return false;
    }
    if (filtros.area && hallazgo.area !== filtros.area) return false;
    if (filtros.criticidad && hallazgo.criticidad !== filtros.criticidad) return false;
    if (filtros.estado && hallazgo.estado !== filtros.estado) return false;
    if (filtros.vencimiento) {
      const plazo = estaAbierto(hallazgo) ? plazoDe(hallazgo.fechaComprometida, hoy) : null;
      if (!cumpleVencimiento(plazo, filtros.vencimiento)) return false;
    }
    return true;
  });
  filtrados.sort((a, b) => Number(a.codigo.slice(2)) - Number(b.codigo.slice(2)));
  return filtrados.map((hallazgo) => presentar(hallazgo, hoy));
}

function calcularIndicadores(hallazgos, hoy = fechaCivil(new Date())) {
  const porEstado = { Pendiente: 0, "En ejecución": 0, Cerrado: 0 };
  const porCriticidad = { Alta: 0, Media: 0, Baja: 0 };
  const porArea = {
    Administrativa: 0,
    Legal: 0,
    Técnica: 0,
    Económica: 0,
    "Tecnologías de la Información": 0,
  };
  const plazos = { vencido: 0, "vence-hoy": 0, proximo: 0, "dentro-plazo": 0 };
  let abiertos = 0;

  for (const hallazgo of hallazgos) {
    if (Object.hasOwn(porEstado, hallazgo.estado)) porEstado[hallazgo.estado] += 1;
    if (Object.hasOwn(porCriticidad, hallazgo.criticidad)) porCriticidad[hallazgo.criticidad] += 1;
    if (Object.hasOwn(porArea, hallazgo.area)) porArea[hallazgo.area] += 1;
    if (!estaAbierto(hallazgo)) continue;
    abiertos += 1;
    plazos[plazoDe(hallazgo.fechaComprometida, hoy).condicion] += 1;
  }

  const porcentaje = (numerador) => (abiertos === 0 ? 0 : Math.round((numerador * 10000) / abiertos) / 100);

  return {
    total: hallazgos.length,
    porEstado,
    porCriticidad,
    porArea,
    abiertos,
    vencidos: plazos.vencido,
    vencenHoy: plazos["vence-hoy"],
    proximos: plazos.proximo,
    proximosIncluyeHoy: plazos["vence-hoy"] + plazos.proximo,
    dentroDePlazo: plazos["dentro-plazo"],
    porcentajeVencidos: porcentaje(plazos.vencido),
    porcentajeNoVencidos: porcentaje(abiertos - plazos.vencido),
  };
}

module.exports = {
  crearServicioHallazgos,
  calcularIndicadores,
};
