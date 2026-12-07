// Runs a stepwise computation to its end in one go (выполняет пошаговое вычисление до конца за один раз).
export const drainSteps = <T>(steps: Generator<unknown, T, void>): T => {
  for (;;) {
    const step = steps.next();
    if (step.done === true) return step.value;
  }
};
