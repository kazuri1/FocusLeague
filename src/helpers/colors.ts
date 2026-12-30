export const PROJECT_COLORS = [
  '#93c5fd',
  '#6ee7b7',
  '#fcd34d',
  '#fca5a5',
  '#c4b5fd',
  '#f9a8d4',
  '#5eead4',
  '#fdba74',
];

export const randomProjectColor = () =>
  PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)];
