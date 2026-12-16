// Video previews use the same tetrahedral interpolation as imported photo LUTs.
function setupVideo(grade, params, fit, squareThumb) {
  const byId = id => document.getElementById(id);
  const video = byId('sourceClip');
  const screen = byId('motion');
  const ctx = screen.getContext('2d', {willReadFrequently:true});
  const format = byId('format');
  const download = byId('download');
  const timeline = byId('timeline');
  const note = byId('videoStatus');
  const names = ['Clean Base','Daybreak','Night Ferry','Porcelain','Cypress','Last Light','Indigo','Silver Gelatin','OG'];
  const order = [8,4,5,1,2,3,6,7,0];
  const cache = new Map();
  const tiles = new Map();
  let active = false, selected = 8, original = false, localURL = '', animation;
  const input = () => localURL ? format.value : '709';
  const key = (id, space) => space + '-' + id;
  const lookup = (id, space) => cache.get(key(id,space));

  async function load(id, space) {
    const name = key(id,space);
    if (cache.has(name)) return;
    const response = await fetch('video-luts/' + name + '.bin');
    if (!response.ok) throw new Error('LUT unavailable');
    const bytes = new Uint16Array(await response.arrayBuffer());
    if (bytes.length !== 33**3*3) throw new Error('Incomplete LUT');
    const cube = {size:33, min:[0,0,0], max:[1,1,1], data:Float32Array.from(bytes,v=>v/65535)};
    const settings = {exposure:0, tint:1, color:1, fade:0, grain:0};
    cache.set(name, params(settings,800,{cube}));
  }
  function draw() {
    if (!active || video.readyState < 2) return;
    const {width,height} = screen;
    ctx.drawImage(video,0,0,width,height);
    const table = lookup(selected,input());
    if (table && !original) {
      const pixels = ctx.getImageData(0,0,width,height);
      grade(pixels.data,width,0,table,42);
      ctx.putImageData(pixels,0,0);
    }
    timeline.value = video.currentTime;
    byId('elapsed').textContent = Math.floor(video.currentTime/60)+':'+String(Math.floor(video.currentTime%60)).padStart(2,'0');
  }
  function thumbnails() {
    if (!active || video.readyState < 2) return;
    const source = squareThumb(video,video.videoWidth,video.videoHeight).data;
    tiles.forEach(({canvas},id)=>{
      const image = new ImageData(source.data.slice(),128,128);
      const table = lookup(id,input());
      if (table) grade(image.data,128,0,table,42);
      canvas.getContext('2d').putImageData(image,0,0);
    });
  }
  function compare(before) {
    original = before;
    byId('videoOriginal').setAttribute('aria-pressed',String(before));
    byId('videoEdited').setAttribute('aria-pressed',String(!before));
    draw();
  }
  function refresh() {
    if (format.value==='709' && selected===0) selected=8;
    tiles.forEach(({button},id)=>{
      button.hidden = id===0 && format.value==='709';
      button.setAttribute('aria-pressed',String(id===selected));
    });
    byId('clipLook').textContent=names[selected];
    download.disabled=!lookup(selected,format.value);
    download.textContent=download.disabled?'Loading LUT…':'Download '+names[selected]+' .cube';
    byId('videoHint').textContent=format.value==='709'?'For SDR or footage already converted to Rec.709.':'Apply at 100% to the original signal. Output is Rec.709 SDR.';
    note.textContent=localURL?'Browser previews are approximate. Check Log and HDR color in your editor.':'Sample preview uses Rec.709. Choose the input format for your download.';
    draw();
    thumbnails();
  }
  let revision=0;
  async function prepare() {
    const ticket=++revision;
    const space=format.value;
    refresh();
    try {
      await Promise.all([...new Set([space,input()])].map(s=>load(selected,s)));
      if(ticket!==revision) return;
      refresh();
      await Promise.all(order.filter(id=>id!==0||space!=='709').map(id=>load(id,input())));
      if(ticket===revision) thumbnails();
    } catch {
      if(ticket===revision) {
        note.textContent='Could not load all looks. Tap a look to retry.';
        if(download.disabled) download.textContent='LUT unavailable';
      }
    }
  }
  order.forEach(id=>{
    const button=document.createElement('button');
    button.className='look';
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const label=document.createElement('span');
    label.textContent=names[id];
    button.append(canvas,label);
    byId('videoLooks').append(button);
    tiles.set(id,{button,canvas});
    button.onclick=()=>{ selected=id; compare(false); prepare(); };
  });
  function switchMode(isVideo) {
    active=isVideo;
    byId('photoMode').setAttribute('aria-pressed',String(!active));
    byId('videoMode').setAttribute('aria-pressed',String(active));
    byId('photoWork').hidden=byId('photoActions').hidden=active;
    byId('videoWork').hidden=byId('clipActions').hidden=!active;
    if(!active) return video.pause();
    if(!video.src) video.src='examples/motion.mp4';
    prepare();
  }
  byId('photoMode').onclick=()=>switchMode(false);
  byId('videoMode').onclick=()=>switchMode(true);
  byId('videoOriginal').onclick=()=>compare(true);
  byId('videoEdited').onclick=()=>compare(false);
  format.onchange=()=>{compare(false);prepare();};
  function openClip(file) {
    video.pause();
    if(localURL) URL.revokeObjectURL(localURL);
    localURL=URL.createObjectURL(file);
    video.src=localURL;
    byId('clipBadge').hidden=true;
    ctx.clearRect(0,0,screen.width,screen.height);
    switchMode(true);
  }
  byId('videoFile').onchange=function(){
    if(this.files[0]) openClip(this.files[0]);
    this.value='';
  };
  document.addEventListener('drop',e=>{
    const file=e.dataTransfer.files[0];
    if(!file) return;
    if(file.type.startsWith('video/') || /\.(mov|mp4|webm|m4v)$/i.test(file.name)){
      e.preventDefault(); e.stopImmediatePropagation();
      byId('frame').classList.remove('drop');
      openClip(file);
    } else switchMode(false);
  },true);
  video.onloadeddata=()=>{
    const size=fit(video.videoWidth,video.videoHeight,800);
    screen.width=size.w; screen.height=size.h;
    timeline.max=video.duration;
    draw(); thumbnails();
  };
  video.onerror=()=>{note.textContent='This browser cannot decode that clip. Try an H.264 MP4. You can still download a LUT.';};
  video.onseeked=draw;
  timeline.oninput=()=>{if(Number.isFinite(video.duration)) video.currentTime=Number(timeline.value);};
  function animate(){
    draw();
    if(!video.paused) animation=requestAnimationFrame(animate);
  }
  video.onplay=()=>{byId('play').textContent='Pause';animate();};
  video.onpause=()=>{byId('play').textContent='Play';cancelAnimationFrame(animation);};
  byId('play').onclick=()=>{
    if(video.paused) video.play().catch(()=>{note.textContent='Unable to play clip. Try an H.264 MP4.';});
    else video.pause();
  };
  download.onclick=()=>{
    const data=lookup(selected,format.value).cube.data;
    const name=names[selected]+' - '+format.selectedOptions[0].textContent;
    const rows=['TITLE "'+name+'"','LUT_3D_SIZE 33','DOMAIN_MIN 0 0 0','DOMAIN_MAX 1 1 1'];
    for(let i=0;i<data.length;i+=3) rows.push(data[i].toFixed(7)+' '+data[i+1].toFixed(7)+' '+data[i+2].toFixed(7));
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([rows.join('\n')+'\n'],{type:'application/octet-stream'}));
    link.download=name+'.cube';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  };
  if(location.hash==='#video') switchMode(true);
}
