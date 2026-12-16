// One video texture and one small 3D table. No pixel readback on the GPU path.
function createVideoRenderer(canvas, video, grade) {
  let gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false});
  if (gl) {
    try {
      return gpuRenderer(gl);
    } catch (error) {
      console.warn('Using software preview', error);
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
    }
  }
  const context = canvas.getContext('2d',{willReadFrequently:true});
  return {
    canvas, limit: 720,
    draw(table, boundary, source = video) {
      const {width,height} = canvas;
      context.drawImage(source,0,0,width,height);
      const x = Math.round(width * boundary);
      if (!table || x >= width) return;
      const pixels = context.getImageData(x,0,width-x,height);
      grade(pixels.data,width-x,0,table,42);
      context.putImageData(pixels,x,0);
    }
  };

  function gpuRenderer(gl) {
    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part,source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
      gl.attachShader(program,part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv;
      void main() {
        vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
        gl_Position = vec4(p*2.0 - 1.0,0.0,1.0);
        uv = vec2(p.x,1.0-p.y);
      }`);
    shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      precision highp sampler3D;
      uniform sampler2D frame;
      uniform sampler3D lut;
      uniform float split;
      in vec2 uv;
      out vec4 color;
      void main(){
        vec3 rgb = texture(frame,uv).rgb;
        vec3 mapped = texture(lut,(rgb * 32.0 + 0.5) / 33.0).rgb;
        color = vec4(uv.x < split ? rgb : mapped, 1.0);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const split = gl.getUniformLocation(program,'split');
    function texture(unit,target,name) {
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(target,gl.createTexture());
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(program,name),unit);
    }
    texture(0,gl.TEXTURE_2D,'frame');
    texture(1,gl.TEXTURE_3D,'lut');
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);
    gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGB16F,33,33,33);
    let previous;
    return {
      canvas, limit: 1920,
      dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
      draw(table, boundary, source = video, upload = true) {
        if(table && previous !== table) {
          gl.activeTexture(gl.TEXTURE1);
          gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,33,33,33,gl.RGB,gl.FLOAT,table.cube.data);
          previous = table;
        }
        if (upload) {
          gl.activeTexture(gl.TEXTURE0);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        }
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform1f(split,table ? boundary : 1);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
    };
  }
}
