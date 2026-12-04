---
name: validar-spec
description: Valida una especificación de RCC Control contra el código y las pruebas, y clasifica cada criterio como Cumple, Parcial, No cumple o No verificable. Usar cuando pidan validar una spec, un archivo de docs/specs o criterios CS o CA antes o después de implementar. No modifica código.
---

# Validar una especificación

Recibe la ruta de un archivo de especificación. Lee ese archivo, el código y las pruebas que correspondan. No modifiques código, pruebas, datos ni la especificación. El informe describe el estado real.

## Pasos

1. Lee la especificación completa e identifica cada criterio (`CS-`, `CA-` o un criterio numerado equivalente).
2. Para cada criterio, busca la función, la ruta o el elemento de interfaz que debería cumplirlo y la prueba que lo ejercita.
3. Clasifica:
   - **Cumple**: el comportamiento está en el código y una prueba lo demuestra.
   - **Parcial**: hay una parte del comportamiento, falta otra, o no hay prueba que lo cubra.
   - **No cumple**: el comportamiento no está o contradice el criterio.
   - **No verificable**: el criterio no puede contrastarse con el código o las pruebas disponibles.
4. Cita archivo y función, o el nombre de la prueba. No declares un cumplimiento solo porque el texto de la spec existe.
5. Lista los archivos afectados y los cambios o pruebas que harían falta. No los apliques en esta validación.

## Informe

```markdown
# Validación de especificación

- Archivo:
- Momento:

## Criterios

| Criterio | Estado | Evidencia | Falta |
|---|---|---|---|

## Archivos afectados

## Cambios y pruebas propuestos
```

Si un criterio no tiene prueba, no uses Cumple. Si la spec y el código discrepan, gana lo observado en el código y dilo.
