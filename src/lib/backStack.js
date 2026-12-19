// Open sheets and dialogs, newest last, so the back gesture closes them one at a time
const stack = [];

export function pushBack(close) {
  stack.push(close);
  return () => {
    const i = stack.indexOf(close);
    if (i > -1) stack.splice(i, 1);
  };
}

// Closes the newest one. False when nothing is open.
export function closeTop() {
  const close = stack[stack.length - 1];
  if (!close) return false;
  close();
  return true;
}
