# Gym Tracker App

Aplicación web sencilla para registrar:

- entrenamientos de gimnasio
- progreso corporal (medidas y composición)

Está construida con **HTML, CSS y JavaScript puro**, sin frameworks.

## Características incluidas

### 1) Entrenamientos

- Formulario separado para registrar entrenamientos.
- Campos: fecha, ejercicio, peso levantado, repeticiones, series, peso corporal, % de grasa y notas.
- Historial en tarjetas.
- Eliminación de registros.
- Orden automático por fecha (más reciente → más antiguo).

### 2) Progreso corporal

- Formulario separado para registrar progreso corporal.
- Campos: fecha, peso corporal, % de grasa, cintura, bíceps, cuádriceps y altura.
- Historial corporal con opción de eliminar registros.
- Gráficos de evolución con Chart.js para:
  - peso corporal
  - porcentaje de grasa
  - cintura
  - bíceps
  - cuádriceps

### 3) Estimación orientativa de tipo de cuerpo

- Muestra una estimación general: **ectomorfo**, **mesomorfo** o **endomorfo**.
- Se basa en reglas simples (altura, peso, grasa corporal y medidas).
- Incluye aviso de que **no es una evaluación médica ni científica exacta**.

### 4) Persistencia

- Todos los datos se guardan en `localStorage`.
- Al cerrar y abrir el navegador, los registros se mantienen.

## Cómo ejecutar la app

### Opción rápida
1. Abre `index.html` en tu navegador.

### Opción recomendada (servidor local)
1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:

```bash
python3 -m http.server 8000
```

3. Abre en el navegador:

`http://localhost:8000`

## Estructura de archivos

- `index.html`: estructura de la interfaz (entrenamientos + progreso corporal + gráficos).
- `styles.css`: estilos visuales y responsive.
- `script.js`: lógica de formularios, renderizado, localStorage, gráficos y estimación corporal.

## Ideas de mejoras futuras

- Editar registros existentes (no solo eliminar).
- Filtros por fecha, ejercicio o tipo de métrica.
- Metas semanales/mensuales y alertas de progreso.
- Exportar e importar datos (JSON/CSV).
- Integrar fotos de progreso por fecha.
- Añadir modo oscuro y selector de tema.
- Validaciones y mensajes de error más guiados.
