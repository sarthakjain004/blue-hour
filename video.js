function setupVideo(grade, params, fit, squareThumb) {
  const $ = id => document.getElementById(id);
  const video = $('sourceClip');
  const stage = $('videoWork').querySelector('.stage');
  const format = $('format');
  const timeline = $('timeline');
  const note = $('videoStatus');
  const names = ['Clean Base','Daybreak','Night Ferry','Porcelain','Cypress','Last Light','Indigo','Silver Gelatin','OG'];
  const order = [8,4,5,1,2,3,6,7,0];
  const tables = new Map(), tiles = new Map();
  let renderer, active = false, selected = 8, view = 'after', file, localURL;
  let table, exportTable, serial = 0, frameRequest, thumbRequest, seekRequest;
  let dragging = false, resume = false, broken = false;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const input = () => file ? format.value : '709';
  const settings = {exposure:0,tint:1,color:1,fade:0,grain:0};
  function makeTable(data) {
    return params(settings,800,{cube:{size:33,min:[0,0,0],max:[1,1,1],data}});
  }
  // WKURLSchemeHandler returns status 0 for successfully delivered local bytes.
  async function asset(path) {
    const response = await fetch(path);
    const bundled = location.protocol === 'bluehour:' && response.status === 0;
    if (!response.ok && !bundled) throw Error('Missing asset: '+path);
    return response;
  }
  function load(id, space) {
    const key = space+'-'+id;
    if (!tables.has(key)) {
      const pending = asset('video-luts/'+key+'.bin').then(r=>r.arrayBuffer()).then(buffer=>{
        if (buffer.byteLength !== 33**3*6) throw Error('Incomplete LUT');
        return makeTable(Float32Array.from(new Uint16Array(buffer),v=>v/65535));
      }).catch(error=>{ tables.delete(key); throw error; });
      tables.set(key,pending);
    }
    return tables.get(key);
  }
  const count = 33**3*3;
  const identity = makeTable(Float32Array.from({length:count},(_,i)=>Math.floor(i/3/33**(i%3))%33/32));
  function clean(space) { return space==='709' ? identity : load(0,space); }
  // Blend with a normalized base so lowering strength keeps the input conversion.
  function blend(base, look, amount) {
    if (amount===1) return look;
    if (amount===0) return base;
    const a=base.cube.data, b=look.cube.data, data=new Float32Array(a.length);
    for(let i=0;i<count;i++) data[i]=a[i]+amount*(b[i]-a[i]);
    return makeTable(data);
  }
  let currentTables;
  function mix() {
    const amount=Number($('mix').value)/100;
    $('mixOut').textContent=$('mix').value+'%';
    if (!currentTables) return;
    const [base,look,sourceBase,sourceLook]=currentTables;
    table=blend(base,look,amount);
    exportTable=base===sourceBase ? table : blend(sourceBase,sourceLook,amount);
    draw();
  }
  function clock(seconds) {
    const n=Number.isFinite(seconds)?Math.floor(seconds):0;
    return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  }
  function draw() {
    if (!active || video.readyState<2 || broken || exporter.busy) return;
    const divider = view==='split' ? $('splitPoint').value/100 : Number(view==='before');
    renderer.draw(table,divider);
    if (!dragging) {
      timeline.value=video.currentTime;
      timeline.style.setProperty('--played',100*video.currentTime/video.duration+'%');
    }
    const time=clock(video.currentTime)+' / '+clock(video.duration);
    if ($('elapsed').textContent!==time) $('elapsed').textContent=time;
  }
  function stopFrames() {
    if(video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frameRequest);
    else cancelAnimationFrame(frameRequest);
    frameRequest=undefined;
  }
  function nextFrame() {
    if (!active || video.paused || broken) return;
    if(video.requestVideoFrameCallback) frameRequest=video.requestVideoFrameCallback(paint);
    else frameRequest=requestAnimationFrame(paint);
  }
  function paint() { draw(); nextFrame(); }
  function thumbnails() {
    if (!active || video.readyState<2 || broken) return;
    const source=squareThumb(video,video.videoWidth,video.videoHeight).data;
    for (const {canvas,look,button} of tiles.values()) {
      if (button.hidden || !look) continue;
      const image=new ImageData(source.data.slice(),128,128);
      grade(image.data,128,0,look,42);
      canvas.getContext('2d').putImageData(image,0,0);
    }
  }
  function scheduleThumbnails() {
    clearTimeout(thumbRequest);
    thumbRequest=setTimeout(thumbnails,100);
  }
  function compare(mode) {
    view=mode;
    for (const [key,id] of [['before','videoOriginal'],['split','videoSplit'],['after','videoEdited']]) {
      $(id).setAttribute('aria-pressed',String(mode===key));
    }
    $('wipe').hidden=mode!=='split';
    draw();
  }
  function filename() {
    return names[selected]+' - '+format.selectedOptions[0].textContent+' - '+$('mix').value+'pct';
  }
  const exporter = createMovieExport(grade);
  function controls() {
    if(exporter.busy) return;
    $('download').disabled=!exportTable;
    $('exportClip').disabled=!exportTable || broken || video.readyState<2;
    $('play').disabled=broken || !video.src;
    timeline.disabled=broken || !Number.isFinite(video.duration);
  }
  let thumbnailSpace;
  async function prepare() {
    const ticket=++serial;
    const space=format.value, preview=input();
    if (space==='709' && selected===0) selected=8;
    if (selected===0) $('mix').value=100;
    $('mix').disabled=selected===0;
    const changed=thumbnailSpace!==preview;
    thumbnailSpace=preview;
    tiles.forEach((tile,id)=>{
      tile.button.hidden=id===0 && space==='709';
      tile.button.setAttribute('aria-pressed',String(id===selected));
      if (changed) tile.look=null;
    });
    $('clipLook').textContent=names[selected];
    $('videoHint').textContent=space==='709'?'For standard SDR video and clips already converted to Rec.709.':'Use on unconverted footage. Output is Rec.709 SDR. Browser color management can affect the result.';
    if(!file && space!=='709') $('videoHint').textContent+=' The sample uses Rec.709. Input applies to the LUT download.';
    table=exportTable=currentTables=null;
    $('download').textContent='Loading…';
    controls();
    note.textContent='';
    try {
      const result=await Promise.all([clean(preview),load(selected,preview),clean(space),load(selected,space)]);
      if(ticket!==serial) return;
      currentTables=result;
      mix();
      controls();
      $('download').textContent='Download LUT';
    } catch (error) {
      if(ticket!==serial) return;
      note.textContent='Look failed to load. Select it again to retry.';
      $('download').textContent='Download LUT';
      console.error(error);
      return;
    }
    const requests=order.filter(id=>id!==0 || space!=='709').map(async id=>{
      const look=id===0 ? await clean(preview) : await load(id,preview);
      if(ticket===serial) tiles.get(id).look=look;
    });
    await Promise.allSettled(requests);
    if(ticket===serial) thumbnails();
  }
  order.forEach(id=>{
    const button=document.createElement('button');
    button.className='look';
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const label=document.createElement('span');
    label.textContent=names[id];
    button.append(canvas,label);
    $('videoLooks').append(button);
    tiles.set(id,{button,canvas});
    button.onclick=()=>{selected=id; if(view==='before') compare('after'); prepare();};
  });
  function switchMode(isVideo) {
    if (exporter.busy) return;
    active=isVideo;
    $('photoMode').setAttribute('aria-pressed',String(!active));
    $('videoMode').setAttribute('aria-pressed',String(active));
    $('photoWork').hidden=$('photoActions').hidden=active;
    $('videoWork').hidden=$('clipActions').hidden=!active;
    if(!active) {stage.classList.remove('theater'); video.pause(); return;}
    if(!renderer) {
      renderer=createVideoRenderer($('motion'),video,grade);
      renderer.canvas.onclick=togglePlay;
      video.src='examples/motion.mp4';
      video.load();
    }
    prepare();
  }
  $('photoMode').onclick=()=>switchMode(false);
  $('videoMode').onclick=()=>switchMode(true);
  $('videoOriginal').onclick=()=>compare('before');
  $('videoEdited').onclick=()=>compare('after');
  $('videoSplit').onclick=()=>compare('split');
  $('splitPoint').oninput=()=>{
    $('wipe').style.setProperty('--at',$('splitPoint').value+'%');
    draw();
  };
  $('mix').oninput=mix;
  format.onchange=()=>{if(view==='before') compare('after'); prepare();};
  function openClip(next) {
    if(exporter.busy) return;
    video.pause();
    cancelAnimationFrame(seekRequest);
    dragging=resume=false;
    stopFrames();
    if(localURL) URL.revokeObjectURL(localURL);
    exporter.reset();
    broken=false;
    file=next;
    if(!renderer) switchMode(true);
    localURL=URL.createObjectURL(file);
    video.src=localURL;
    video.load();
    $('clipLoading').textContent='Opening video…';
    $('clipLoading').hidden=false;
    $('clipBadge').hidden=false;
    $('clipBadge').textContent=file.name;
    $('clipBadge').title=file.name;
    timeline.value=0;
    switchMode(true);
  }
  $('videoFile').onchange=function(){
    if(this.files[0]) openClip(this.files[0]);
    this.value='';
  };
  document.addEventListener('drop',e=>{
    const item=e.dataTransfer.files[0];
    if(!item) return;
    if(exporter.busy || item.type.startsWith('video/') || /\.(mov|mp4|webm|m4v)$/i.test(item.name)){
      e.preventDefault();e.stopImmediatePropagation();
      $('frame').classList.remove('drop');
      openClip(item);
    } else switchMode(false);
  },true);
  video.onloadedmetadata=()=>{
    const size=fit(video.videoWidth,video.videoHeight,ios?Math.min(1280,renderer.limit):renderer.limit);
    renderer.canvas.width=size.w; renderer.canvas.height=size.h;
    $('dimensions').textContent=video.videoWidth+' × '+video.videoHeight;
    timeline.max=video.duration;
    positionPicture();
  };
  function positionPicture(){
    if(!video.videoWidth) return;
    const frame=$('picture').parentElement;
    const ratio=video.videoWidth/video.videoHeight;
    const width=Math.min(frame.clientWidth,frame.clientHeight*ratio);
    $('picture').style.width=width+'px';
    $('picture').style.height=width/ratio+'px';
    draw();
  }
  new ResizeObserver(positionPicture).observe($('picture').parentElement);
  video.onloadeddata=()=>{
    $('clipLoading').hidden=true;
    const loaded=file;
    if(loaded) setTimeout(()=>{ if(loaded===file) $('clipBadge').hidden=true; },2500);
    controls(); draw(); thumbnails();
  };
  video.oncanplay=()=>{controls();draw();};
  video.onerror=()=>{
    if(!video.error) return;
    broken=true;
    $('clipLoading').hidden=false;
    $('clipLoading').textContent='Unable to decode this video. Try H.264 MP4.';
    controls();
  };
  video.onseeked=()=>{draw();scheduleThumbnails();};
  timeline.onpointerdown=()=>{
    dragging=true; resume=!video.paused;video.pause();
  };
  function finishSeek(){
    if(!dragging) return;
    dragging=false;
    if(resume) play();
  }
  window.addEventListener('pointerup',finishSeek);
  window.addEventListener('pointercancel',finishSeek);
  timeline.oninput=()=>{
    if(!Number.isFinite(video.duration)) return;
    const target=Number(timeline.value);
    timeline.style.setProperty('--played',100*target/video.duration+'%');
    $('elapsed').textContent=clock(target)+' / '+clock(video.duration);
    cancelAnimationFrame(seekRequest);
    seekRequest=requestAnimationFrame(()=>{video.currentTime=target;});
  };
  const icons={
    play:'M7 4v16l13-8z',pause:'M5 4h5v16H5zm9 0h5v16h-5z',
    sound:'M3 9h4l5-4v14l-5-4H3z M15 8a5 5 0 0 1 0 8v-2a3 3 0 0 0 0-4z M17 4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z',
    muted:'M3 9h4l5-4v14l-5-4H3z M15 9l1-1 3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3z'
  };
  function icon(id,type,title){
    $(id).innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[type]+'"/></svg>';
    $(id).setAttribute('aria-label',title);
    $(id).title=title;
  }
  function audioState(){
    const mute=video.muted || !video.volume;
    icon('sound',mute?'muted':'sound',mute?'Unmute (M)':'Mute (M)');
    $('volume').value=mute?0:video.volume;
  }
  $('volume').hidden=ios;
  $('sound').onclick=()=>{
    if(video.volume===0){video.volume=1;video.muted=false;}
    else video.muted=!video.muted;
    audioState();
  };
  $('volume').oninput=()=>{video.volume=Number($('volume').value);video.muted=false;};
  video.onvolumechange=audioState;
  audioState();
  icon('play','play','Play');
  video.onplay=()=>{icon('play','pause','Pause');stopFrames();nextFrame();};
  video.onpause=()=>{icon('play','play','Play');stopFrames();draw();};
  function play(){
    video.play().catch(error=>{if(error.name!=='AbortError') note.textContent='Playback failed. Try H.264 MP4 with AAC audio.';});
  }
  function togglePlay(){ if(video.paused) play(); else video.pause(); }
  $('play').onclick=togglePlay;
  $('fullscreen').onclick=()=>{
    const expanded=stage.classList.toggle('theater');
    $('fullscreen').textContent=expanded?'×':'⛶';
    $('fullscreen').setAttribute('aria-label',expanded?'Exit expanded preview':'Expand preview');
  };
  document.addEventListener('keydown',event=>{
    if(!active || exporter.busy || event.metaKey || event.ctrlKey || event.altKey) return;
    if(event.key==='Escape' && stage.classList.contains('theater')) $('fullscreen').click();
    if(event.target.matches('input,select,textarea')) return;
    if(event.key===' ' && event.target.matches('button:focus-visible') && event.target.id!=='play') return;
    if(event.key===' '){event.preventDefault();togglePlay();}
    if(event.key.toLowerCase()==='m') $('sound').click();
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault(); video.currentTime=Math.max(0,video.currentTime+(event.key==='ArrowLeft'?-5:5));
    }
  });
  $('download').onclick=()=>{
    const data=exportTable.cube.data;
    const rows=['TITLE "'+filename()+'"','LUT_3D_SIZE 33','DOMAIN_MIN 0 0 0','DOMAIN_MAX 1 1 1'];
    for(let i=0;i<data.length;i+=3) rows.push(data[i].toFixed(7)+' '+data[i+1].toFixed(7)+' '+data[i+2].toFixed(7));
    saveVideoFile(new Blob([rows.join('\n')+'\n'],{type:'application/octet-stream'}),filename()+'.cube');
  };
  $('exportClip').onclick=async()=>{
    video.pause();
    const name=(file?file.name.replace(/\.[^.]+$/,''):'Sample')+' - '+names[selected]+'.mp4';
    await exporter.run(file,table,name,asset);
    controls();
  };
  if(location.hash==='#video') switchMode(true);
}
