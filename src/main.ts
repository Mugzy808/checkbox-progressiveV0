import "./style.css";

//ROOT & Elements
const widgetOnboarding = document.querySelector<HTMLElement>(
  '[data-widget="onboarding"]'
);
if (!widgetOnboarding)
  throw new Error('widget [data-widget="onboarding"] not found');

const progressBarDiv = widgetOnboarding.querySelector<HTMLDivElement>(
  '[data-els="progress-bar"]'
);
const progressBarText = widgetOnboarding.querySelector<HTMLSpanElement>(
  '[data-els="progress-text"]'
);

if (!progressBarDiv) throw new Error('Missing [data-els="progress-bar"]');
if (!progressBarText) throw new Error('Missing [data-els="progress-text"]');

const taskNodeList =
  widgetOnboarding.querySelectorAll<HTMLLabelElement>("[data-task-id]");


type TaskId = number;

interface Task {
  id: TaskId;
  el: HTMLElement;
  checkbox: HTMLInputElement;
}

interface Elements {
  progressBar: HTMLDivElement;
  progressBarText: HTMLSpanElement;
  tasks: Task[];
}

const els: Readonly<Elements> = {
  progressBar: progressBarDiv,
  progressBarText: progressBarText,
  tasks: Array.from(taskNodeList).map((taskEl) => {
    const idAttribute = Number(taskEl.getAttribute("data-task-id"));
    const id = idAttribute ? Number(idAttribute) : NaN;

    if (idAttribute === null || Number.isNaN(id)) {
      throw new Error("Missing or invalid data-task-id");
    }

    const checkbox = taskEl.querySelector<HTMLInputElement>(
      'input[type="checkbox"]'
    );

    if (!checkbox) throw new Error("Missing checkbox inside task");

    return { id, el: taskEl, checkbox };
  }),
};

//STATE
interface StateTask {
  id: TaskId;
  done: boolean;
}

interface State {
  tasks: StateTask[];
}

const state: State = {
  tasks: [],
};

//UTILITIES & LOGIC

function calculateProgress(): number {
  if (state.tasks.length === 0) return 0;

  const checked = state.tasks.reduce(
    (a, v) => (v.done === true ? a + 1 : a + 0),
    0
  );
  return (checked / state.tasks.length) * 100;
}

//RENDER FUNCTIONS

function render(): void {
  const pct = Math.round(calculateProgress());
  const width = Math.max(pct, 10);
  els.progressBar.style.width = width + "%";

  els.progressBarText.innerText = `${pct}%`;
}

//UPDATE FUNCTIONS
function updateState(taskId: number, isChecked: boolean): void {
  state.tasks.forEach((el) => {
    if (el.id !== taskId) return;
    el.done = isChecked;
  });
  render();
}

//WIRING & INIT

function bind(): void {
  els.tasks.forEach((task: Task) => {
    task.el.addEventListener("change", () => {
      const isChecked = task.checkbox.checked;
      updateState(task.id, isChecked);
    });
  });
}

function init(): void {
  els.tasks.map((task) => {
    const id: number = task.id;
    const done: boolean = task.checkbox.checked;

    state.tasks.push({ id, done });
  });

  bind();
}

init();
