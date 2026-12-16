// Shared picker. The 9³ preview strip loads on first open. Only the selected
// look needs a 33³ table, so a phone never needs to download the whole pack.
const matchedPreviews = new Map();
async function matchedBytes(path, size) {
  const r = await fetch('matched/' + path + '.bin');
  if (!r.ok && !(location.protocol === 'bluehour:' && r.status === 0)) throw Error(path);
  const buffer = await r.arrayBuffer();
  if (buffer.byteLength !== size) throw Error('Incomplete table ' + path);
  return buffer;
}
async function matchedTable(space, entry) {
  const buffer = await matchedBytes(space + '-' + entry.num, 33**3 * 6);
  return Float32Array.from(new Uint16Array(buffer), n => n / 65535);
}
function matchedPicker(grid, select, source, paint, more, onOriginal) {
  const box = document.createElement('div');
  box.className = 'collection';
  box.innerHTML = `
    <div class="collections" role="group" aria-label="Look collection">
      <button aria-pressed="true">Originals</button><button aria-pressed="false">Matched · ${matchedLooks.length}</button>
    </div>
    <div class="matched" hidden>
      <input type="search" aria-label="Search matched looks" placeholder="Search by name, number or pair">
      <div class="looks expanded" role="group" aria-label="Matched looks"></div>
      <div class="row pages">
        <button aria-label="Previous page">←</button><span aria-live="polite"></span><button aria-label="Next page">→</button>
      </div>
      <div class="loadNote" role="status"></div>
    </div>`;
  grid.before(box);
  const [original,matched,prev,next] = box.querySelectorAll('button');
  const panel = box.querySelector('.matched'), list = panel.querySelector('.looks');
  const search = box.querySelector('input'), range = box.querySelector('.pages span');
  const note = box.querySelector('.loadNote');
  const pageSize = 6;
  let filtered = matchedLooks, start = 0, selected, revision = 0;
  const tiles = Array.from({length:pageSize}, () => {
    const button = document.createElement('button'), canvas = document.createElement('canvas');
    const label = document.createElement('span');
    canvas.width = canvas.height = 128;
    button.className = 'look';
    button.append(canvas, label);
    list.append(button);
    const tile = {button,canvas,label};
    button.onclick = () => select(tile.entry);
    return tile;
  });
  async function render() {
    const token = ++revision;
    if (panel.hidden || !filtered.length) return;
    const frame = source();
    if (!frame) return;
    const {space, pixels} = frame;
    if (!matchedPreviews.has(space)) {
      const request = matchedBytes(space+'-thumbs', matchedLooks.length * 9**3 * 3)
        .then(buffer => Float32Array.from(new Uint8Array(buffer), n => n / 255))
        .catch(e => { matchedPreviews.delete(space); throw e; });
      matchedPreviews.set(space, request);
    }
    try {
      const strip = await matchedPreviews.get(space);
      if (token !== revision || panel.hidden) return;
      note.textContent = '';
      for (const {button,canvas,entry} of tiles) {
        if (button.hidden) continue;
        const stride = 9**3 * 3, offset = matchedLooks.indexOf(entry)*stride;
        const image = new ImageData(pixels.slice(),128,128);
        paint(image.data,{size:9,min:[0,0,0],max:[1,1,1],data:strip.subarray(offset,offset+stride)});
        canvas.getContext('2d').putImageData(image,0,0);
      }
    } catch (e) {
      if (token === revision) note.textContent = 'Previews unavailable. Select a look to load it.';
    }
  }
  function mark(entry) {
    selected = entry;
    tiles.forEach(t => t.button.setAttribute('aria-pressed',String(!!entry && t.entry === entry)));
  }
  function page(index) {
    start = index;
    tiles.forEach((tile,i) => {
      const entry = filtered[start+i];
      tile.entry = entry;
      tile.button.hidden = !entry;
      if (!entry) return;
      tile.label.textContent = entry.name;
      tile.button.title = entry.num+' · '+entry.name+' · '+entry.source;
      tile.canvas.getContext('2d').clearRect(0,0,128,128);
    });
    mark(selected);
    range.textContent = filtered.length ? (start+1)+'–'+Math.min(start+pageSize,filtered.length)+' of '+filtered.length : 'No matches';
    prev.disabled = start === 0;
    next.disabled = start+pageSize >= filtered.length;
    render();
  }
  function open(on, entry) {
    grid.hidden = on;
    if (more) more.hidden = on;
    panel.hidden = !on;
    original.setAttribute('aria-pressed',String(!on));
    matched.setAttribute('aria-pressed',String(on));
    if (entry) {
      filtered = matchedLooks;
      search.value = '';
      start = Math.floor(matchedLooks.indexOf(entry)/pageSize)*pageSize;
    }
    if (on) page(start);
  }
  original.onclick = () => { open(false); onOriginal(); };
  matched.onclick = () => open(true);
  prev.onclick = () => page(start-pageSize);
  next.onclick = () => page(start+pageSize);
  search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    filtered = matchedLooks.filter(e => e.name.toLowerCase().includes(q) ||
      e.num.includes(q) || [e.source,e.source+'1',e.source+'2'].includes(q));
    page(0);
  };
  return {render, mark, open};
}
