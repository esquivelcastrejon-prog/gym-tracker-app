// Claves de localStorage para separar entrenamientos y progreso corporal.
const WORKOUTS_STORAGE_KEY = 'gymTrackerWorkouts';
const BODY_PROGRESS_STORAGE_KEY = 'gymTrackerBodyProgress';

// Referencias de la sección de entrenamientos.
const workoutForm = document.querySelector('#workout-form');
const workoutList = document.querySelector('#workout-list');
const workoutCount = document.querySelector('#workout-count');
const workoutTemplate = document.querySelector('#workout-item-template');

// Referencias de la sección de progreso corporal.
const progressForm = document.querySelector('#body-progress-form');
const progressList = document.querySelector('#progress-list');
const progressCount = document.querySelector('#progress-count');
const progressTemplate = document.querySelector('#progress-item-template');
const somatotypeResult = document.querySelector('#somatotype-result');

// Aquí guardamos los datos en memoria para manipularlos fácilmente.
let workouts = loadData(WORKOUTS_STORAGE_KEY);
let bodyProgress = loadData(BODY_PROGRESS_STORAGE_KEY);

// Guardamos las instancias de Chart.js para poder actualizarlas sin recrear todo.
const charts = {};

init();

function init() {
  renderWorkouts();
  renderBodyProgress();
  setupEventListeners();
}

function setupEventListeners() {
  // Crear entrenamiento.
  workoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const newWorkout = {
      id: crypto.randomUUID(),
      date: getValue('#workoutDate'),
      exercise: getValue('#exercise'),
      liftedWeight: getNumber('#liftedWeight'),
      reps: getNumber('#reps'),
      sets: getNumber('#sets'),
      bodyWeight: getNumber('#workoutBodyWeight'),
      bodyFat: getNumber('#workoutBodyFat'),
      notes: getValue('#notes'),
      createdAt: Date.now(),
    };

    workouts.push(newWorkout);
    saveData(WORKOUTS_STORAGE_KEY, workouts);
    renderWorkouts();
    workoutForm.reset();
  });

  // Crear registro corporal.
  progressForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const newProgressRecord = {
      id: crypto.randomUUID(),
      date: getValue('#progressDate'),
      weight: getNumber('#progressWeight'),
      bodyFat: getNumber('#progressBodyFat'),
      waist: getNumber('#waist'),
      biceps: getNumber('#biceps'),
      quadriceps: getNumber('#quadriceps'),
      height: getNumber('#height'),
      createdAt: Date.now(),
    };

    bodyProgress.push(newProgressRecord);
    saveData(BODY_PROGRESS_STORAGE_KEY, bodyProgress);
    renderBodyProgress();
    progressForm.reset();
  });
}

// =========================
// Render de entrenamientos
// =========================
function renderWorkouts() {
  workoutList.innerHTML = '';
  const sortedWorkouts = sortByDateDesc(workouts);

  workoutCount.textContent = `${sortedWorkouts.length} registro${sortedWorkouts.length === 1 ? '' : 's'}`;

  if (sortedWorkouts.length === 0) {
    workoutList.innerHTML = '<p class="empty-state">Aún no hay entrenamientos guardados.</p>';
    return;
  }

  sortedWorkouts.forEach((workout) => {
    const item = workoutTemplate.content.firstElementChild.cloneNode(true);

    item.querySelector('.item-card__title').textContent = workout.exercise;
    item.querySelector('.item-card__date').textContent = formatDate(workout.date);

    const stats = [
      `Peso levantado: ${workout.liftedWeight} kg`,
      `Repeticiones: ${workout.reps}`,
      `Series: ${workout.sets}`,
      `Peso corporal: ${displayValue(workout.bodyWeight, 'kg')}`,
      `% de grasa: ${displayValue(workout.bodyFat)}`,
    ];

    renderStats(item, stats);

    const notesElement = item.querySelector('.item-card__notes');
    notesElement.textContent = workout.notes ? `Notas: ${workout.notes}` : 'Sin notas';

    item.querySelector('.btn--danger').addEventListener('click', () => {
      workouts = workouts.filter((saved) => saved.id !== workout.id);
      saveData(WORKOUTS_STORAGE_KEY, workouts);
      renderWorkouts();
    });

    workoutList.appendChild(item);
  });
}

// ============================
// Render de progreso corporal
// ============================
function renderBodyProgress() {
  progressList.innerHTML = '';
  const sortedProgress = sortByDateDesc(bodyProgress);

  progressCount.textContent = `${sortedProgress.length} registro${sortedProgress.length === 1 ? '' : 's'}`;

  if (sortedProgress.length === 0) {
    progressList.innerHTML = '<p class="empty-state">Aún no hay progreso corporal guardado.</p>';
    updateSomatotypeMessage(null);
    renderCharts([]);
    return;
  }

  sortedProgress.forEach((record) => {
    const item = progressTemplate.content.firstElementChild.cloneNode(true);

    item.querySelector('.item-card__date').textContent = formatDate(record.date);

    const stats = [
      `Peso corporal: ${record.weight} kg`,
      `% de grasa: ${record.bodyFat}`,
      `Cintura: ${record.waist} cm`,
      `Bíceps: ${record.biceps} cm`,
      `Cuádriceps: ${record.quadriceps} cm`,
      `Altura: ${record.height} cm`,
    ];

    renderStats(item, stats);

    item.querySelector('.btn--danger').addEventListener('click', () => {
      bodyProgress = bodyProgress.filter((saved) => saved.id !== record.id);
      saveData(BODY_PROGRESS_STORAGE_KEY, bodyProgress);
      renderBodyProgress();
    });

    progressList.appendChild(item);
  });

  // Para gráficos conviene usar datos del más antiguo al más reciente.
  const chartData = [...sortedProgress].reverse();
  renderCharts(chartData);

  // Usamos el registro más reciente para dar una estimación orientativa.
  updateSomatotypeMessage(sortedProgress[0]);
}

// =========================
// Gráficos (Chart.js)
// =========================
function renderCharts(data) {
  const labels = data.map((entry) => formatDate(entry.date));

  drawOrUpdateChart('weightChart', 'Peso corporal (kg)', labels, data.map((entry) => entry.weight), '#2563eb');
  drawOrUpdateChart('bodyFatChart', '% de grasa', labels, data.map((entry) => entry.bodyFat), '#7c3aed');
  drawOrUpdateChart('waistChart', 'Cintura (cm)', labels, data.map((entry) => entry.waist), '#0d9488');
  drawOrUpdateChart('bicepsChart', 'Bíceps (cm)', labels, data.map((entry) => entry.biceps), '#ea580c');
  drawOrUpdateChart('quadricepsChart', 'Cuádriceps (cm)', labels, data.map((entry) => entry.quadriceps), '#dc2626');
}

function drawOrUpdateChart(canvasId, label, labels, values, color) {
  const ctx = document.getElementById(canvasId);

  if (charts[canvasId]) {
    charts[canvasId].data.labels = labels;
    charts[canvasId].data.datasets[0].data = values;
    charts[canvasId].update();
    return;
  }

  charts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label,
          data: values,
          borderColor: color,
          backgroundColor: `${color}22`,
          borderWidth: 2,
          fill: true,
          tension: 0.25,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: false,
        },
      },
      plugins: {
        legend: {
          display: false,
        },
      },
    },
  });
}

// =========================
// Estimación de somatotipo
// =========================
function updateSomatotypeMessage(latestRecord) {
  if (!latestRecord) {
    somatotypeResult.textContent = 'Añade registros corporales para calcular una estimación.';
    return;
  }

  const estimation = estimateSomatotype(latestRecord);

  somatotypeResult.textContent = `Estimación general: ${estimation.type}. ${estimation.reason}`;
}

function estimateSomatotype(record) {
  // Reglas simples y orientativas. No pretende ser una clasificación exacta.
  const heightM = record.height / 100;
  const bmi = record.weight / (heightM * heightM);
  const waistToHeight = record.waist / record.height;
  const muscularityScore = (record.biceps + record.quadriceps) / record.height;

  // Perfil ectomorfo: complexión delgada y grasa baja.
  if (bmi < 21 && record.bodyFat < 16 && waistToHeight < 0.46) {
    return {
      type: 'Ectomorfo',
      reason: 'Se observa una composición ligera, con IMC y grasa corporal relativamente bajos.',
    };
  }

  // Perfil endomorfo: mayor acumulación de grasa y perímetro de cintura elevado.
  if (record.bodyFat >= 24 || waistToHeight >= 0.53 || bmi >= 28) {
    return {
      type: 'Endomorfo',
      reason: 'Hay indicadores de mayor acumulación corporal, especialmente en grasa/cintura.',
    };
  }

  // Perfil mesomorfo: valores intermedios con señal de masa muscular.
  if (muscularityScore >= 0.48 && record.bodyFat >= 12 && record.bodyFat < 24) {
    return {
      type: 'Mesomorfo',
      reason: 'Se aprecia una proporción más atlética entre masa muscular y grasa corporal.',
    };
  }

  // Respaldo: si no cae claramente en una regla, devolvemos una orientación neutral.
  return {
    type: 'Mesomorfo',
    reason: 'Los valores están en un rango intermedio y no muestran un perfil extremo.',
  };
}

// =========================
// Helpers generales
// =========================
function renderStats(item, stats) {
  const statsContainer = item.querySelector('.item-card__stats');
  stats.forEach((stat) => {
    const statItem = document.createElement('li');
    statItem.textContent = stat;
    statsContainer.appendChild(statItem);
  });
}

function getValue(selector) {
  return document.querySelector(selector).value.trim();
}

function getNumber(selector) {
  const rawValue = document.querySelector(selector).value;
  return rawValue === '' ? null : Number(rawValue);
}

function displayValue(value, unit = '') {
  if (value === null || Number.isNaN(value)) return '-';
  return unit ? `${value} ${unit}` : String(value);
}

function loadData(storageKey) {
  const rawData = localStorage.getItem(storageKey);

  if (!rawData) return [];

  try {
    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveData(storageKey, data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function sortByDateDesc(items) {
  return [...items].sort((a, b) => {
    const dateDiff = new Date(b.date) - new Date(a.date);
    if (dateDiff === 0) return (b.createdAt || 0) - (a.createdAt || 0);
    return dateDiff;
  });
}

function formatDate(rawDate) {
  if (!rawDate) return 'Fecha no disponible';

  const date = new Date(`${rawDate}T00:00:00`);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
