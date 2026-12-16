function saveVideoFile(blob,name) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}

function createMovieExport(grade) {
  const $=id=>document.getElementById(id);
  const bridge=window.webkit?.messageHandlers?.blueHourMovie;
  const status=$('exportNote');
  const progress=$('videoProgress').querySelector('progress');
  const controls=Array.from(document.querySelectorAll('#videoWork button,#videoWork input,#videoWork select,#videoFile,#photoMode'))
    .filter(node=>node.id!=='cancelExport');
  let running=false, canceled=false, conversion, finished, temporary;
  $('videoDest').hidden=!bridge;
  if(bridge) $('quality').value='0';

  async function loadCodec() {
    if(!window.VideoEncoder || !window.VideoDecoder) throw Error('This browser needs WebCodecs to export MP4. Try current Safari or Chrome.');
    if(!window.Mediabunny) await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='vendor/mediabunny.js';
      script.onload=resolve;
      script.onerror=()=>reject(Error('Could not load the MP4 encoder. Try again.'));
      document.head.append(script);
    });
    return window.Mediabunny;
  }
  function lock(value){
    running=value;
    for(const el of controls){
      if(value){el.dataset.disabled=String(el.disabled);el.disabled=true;}
      else el.disabled=el.dataset.disabled==='true';
    }
    $('videoProgress').hidden=!value;
  }
  function reset(){
    finished=null;
    if(temporary) temporary.remove().catch(()=>{});
    temporary=null;
    $('videoReady').hidden=true;
    status.textContent='';
  }
  $('cancelExport').onclick=()=>{
    canceled=true;
    if(conversion?.state==='executing') conversion.cancel().catch(()=>{});
    status.textContent='Stopping export…';
  };
  $('shareMovie').onclick=async()=>{
    try {await navigator.share({files:[finished]});}
    catch(e){if(e.name!=='AbortError') status.textContent='Sharing failed. Use Download MP4 instead.';}
  };
  $('getMovie').onclick=()=>saveVideoFile(finished,finished.name);

  async function outputTarget(M,name) {
    const chunkOptions={chunked:true,chunkSize:1024*1024};
    if(bridge){
      await bridge.postMessage({action:'start',name,destination:$('videoDest').value});
      return new M.StreamTarget(new WritableStream({
        async write({data,position}){
          const encoded=await new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result.split(',')[1]);
            reader.onerror=reject;
            reader.readAsDataURL(new Blob([data]));
          });
          await bridge.postMessage({action:'write',position,encoded});
        }
      }),chunkOptions);
    }
    // Keep large movies out of the JS heap when browser-private storage is available.
    if(navigator.storage?.getDirectory && window.FileSystemFileHandle?.prototype.createWritable){
      try {
        const dir=await navigator.storage.getDirectory();
        const id='blue-hour-'+crypto.randomUUID()+'.mp4';
        const handle=await dir.getFileHandle(id,{create:true});
        temporary={handle,remove:()=>dir.removeEntry(id)};
        const stream=await handle.createWritable();
        temporary.abort=()=>stream.abort().catch(()=>{});
        return new M.StreamTarget(stream,chunkOptions);
      } catch {
        reset();
      }
    }
    return new M.BufferTarget();
  }
  window.addEventListener('pagehide',e=>{if(!running && !e.persisted) reset();});
  async function run(file,table,name,asset){
    if(running || !table) return;
    reset();
    lock(true);
    canceled=false;
    progress.value=0;
    status.textContent='Preparing video and audio…';
    let input,renderer,completed=false;
    try {
      const M=await loadCodec();
      const clip=file || await (await asset('examples/motion.mp4?v=3')).blob();
      input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(clip)});
      const track=await input.getPrimaryVideoTrack();
      if(!track) throw Error('No video track found in this file.');
      const audio=await input.getPrimaryAudioTrack();
      const width=await track.getDisplayWidth(),height=await track.getDisplayHeight();
      const maximum=Number($('quality').value);
      const scale=maximum ? Math.min(1,maximum/Math.max(width,height)) : 1;
      const w=Math.max(2,2*Math.round(width*scale/2)), h=Math.max(2,2*Math.round(height*scale/2));
      const target=await outputTarget(M,name);
      const output=new M.Output({format:new M.Mp4OutputFormat({fastStart:false}),target});
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      renderer=createVideoRenderer(canvas,null,grade);
      const cfg={
        codec:'avc',quality:M.QUALITY_HIGH,width:w,height:h,fit:'contain',
        allowTransformationMetadata:false,forceTranscode:true,
        process(sample){
          const frame=sample.toVideoFrame();
          try {
            renderer.draw(table,0,frame);
            return new M.VideoSample(renderer.canvas,{timestamp:sample.timestamp,duration:sample.duration});
          } finally {frame.close();}
        }
      };
      conversion=await M.Conversion.init({input,output,tracks:'primary',video:cfg,audio:{codec:'aac'}});
      if(!conversion.isValid || !conversion.utilizedTracks.includes(track))
        throw Error('This codec or size is unavailable. Try 720p or an H.264 source.');
      if(audio && !conversion.utilizedTracks.includes(audio))
        throw Error('Audio cannot be converted here. Use a clip with AAC audio.');
      if(canceled) return;
      conversion.onProgress=f=>{
        progress.value=f;
        status.textContent='Exporting '+w+' × '+h+' · '+Math.floor(f*100)+'% · Keep this window open';
      };
      await conversion.execute();
      if(canceled) return;
      $('cancelExport').disabled=true;
      if(bridge){
        status.textContent=await bridge.postMessage({action:'finish'});
      } else {
        const data=temporary ? await temporary.handle.getFile() : target.buffer;
        finished=new File([data],name,{type:'video/mp4'});
        $('shareMovie').hidden=!navigator.canShare?.({files:[finished]});
        $('videoReady').hidden=false;
        status.textContent=name+' · '+w+' × '+h+' · '+(finished.size/1048576).toFixed(1)+' MB'+(audio?' · Audio included':' · Silent source');
      }
      completed=true;
    } catch(e) {
      console.error(e);
      status.textContent=e.message || 'Unable to export this clip. Try a smaller output size.';
    } finally {
      if(!completed){
        if(bridge) await bridge.postMessage({action:'abort'}).catch(()=>{});
        if(temporary){
          await temporary.abort?.();
          await temporary.remove().catch(()=>{});
          temporary=null;
        }
      }
      if(canceled) status.textContent='Export cancelled.';
      input?.dispose();
      renderer?.dispose?.();
      conversion=null;
      $('cancelExport').disabled=false;
      lock(false);
    }
  }
  return {get busy(){return running;},run,reset};
}
