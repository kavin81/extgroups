const theme = document.querySelector('#theme');
const form = document.querySelector('#form');
const input = document.querySelector('#note');
const notes = document.querySelector('#notes');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
theme.addEventListener('change', () => { document.documentElement.className = theme.value; });
function updateCount() {
  const total = notes.children.length;
  count.textContent = `${total} ${total === 1 ? 'note' : 'notes'}`;
  empty.hidden = total > 0;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  const item = document.createElement('li');
  item.className = 'flex items-center justify-between gap-3 rounded bg-muted px-3 py-2 text-sm';
  const text = document.createElement('span');
  text.textContent = value;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'rounded px-2 py-1 text-muted-foreground';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', `Remove ${value}`);
  remove.addEventListener('click', () => { item.remove(); updateCount(); });
  item.append(text, remove);
  notes.append(item);
  input.value = '';
  updateCount();
  input.focus();
});
