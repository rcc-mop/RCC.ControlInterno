# Diseño de la interfaz

RCC Control usa una identidad propia de prototipo académico. No usa logotipos del MOP. La marca es un cuadrado azul con una marca de verificación, en `public/assets/img/marca.svg` y repetida en el menú.

## Paleta

| Uso | Claro | Oscuro |
|---|---|---|
| Institucional | `#13283F` | `#0B1624` |
| Navegación | `#192E45` | `#101D2E` |
| Acción | `#245B91` | `#7EB0E4` |
| Acento | `#D74946` | `#F0A19F` |
| Fondo | `#F3F6FA` | `#0E1A2B` |
| Superficie | `#FFFFFF` | `#172536` |
| Texto | `#1E293B` | `#E8EEF6` |
| Texto secundario | `#64748B` | `#A8B6C8` |
| Borde | `#E2E8F0` | `#2A3D55` |

Pendiente y criticidad Media usan ámbar. En ejecución y criticidad Baja usan azul. Criticidad Alta usa rojo. Cada etiqueta lleva un punto además del color.

Los tokens están en `public/assets/css/tokens.css` y también redefinen `--bs-primary`, `--bs-body-bg` y `--bs-body-color`. El tema se aplica con `data-bs-theme`. No hay filtros de inversión.

## Componentes

- Menú lateral fijo en escritorio, contraíble, y offcanvas bajo 992 px.
- Barra con migas, título, tema y acceso a Acerca.
- Tarjetas KPI, gráficos Chart.js y tabla de recientes.
- Tabla con orden local, paginación de 10, 20 o 50, y tarjetas bajo 768 px.
- Modal de alta y edición, offcanvas de detalle, modales de confirmación y toasts.
- Pie con el nombre del sistema y la leyenda de prototipo académico.

La tipografía es Segoe UI. Los radios son moderados, las sombras son cortas y el foco visible usa un contorno de 3 px. `prefers-reduced-motion` anula animaciones y transiciones.
