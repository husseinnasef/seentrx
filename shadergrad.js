/* Seentrx — moving gradient backdrop for the statement section.
   Plain WebGL port of the ShaderGradient idea (github.com/ruucm/shadergradient):
   a slow mesh gradient instead of a React/R3F scene, so it costs almost nothing
   on a phone. Paused when offscreen, never loaded under prefers-reduced-motion. */
(function(){
  var cv = document.querySelector('.sg-cv');
  if(!cv) return;
  var gl = cv.getContext('webgl', {alpha:true, antialias:false, depth:false, powerPreference:'low-power'});
  if(!gl){ cv.style.display='none'; return; }

  var FRAG = [
    'precision mediump float;',
    'varying vec2 vUv;',
    'uniform float u_time;',
    'uniform vec2 u_ratio;',
    'float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }',
    'void main(){',
    '  vec2 uv = vUv; uv.x *= u_ratio.x/u_ratio.y;',
    '  float t = u_time * 0.055;',
    '  vec2 p = uv*1.35;',
    '  float n = noise(p*1.6 + vec2(t*0.9, -t*0.6));',
    '  float n2 = noise(p*2.7 - vec2(t*0.7, t*0.5));',
    '  float g = smoothstep(0.15, 0.95, n*0.72 + n2*0.34);',
    '  vec3 a = vec3(0.031,0.031,0.039);',
    '  vec3 b = vec3(0.42,0.02,0.03);',
    '  vec3 c = vec3(0.98,0.04,0.04);',
    '  vec3 col = mix(a, b, g);',
    '  float hot = smoothstep(0.55, 1.0, g) * (1.0 - smoothstep(0.0, 1.25, distance(uv, vec2(0.86,0.30))));',
    '  col = mix(col, c, hot*0.55);',
    '  col *= 1.0 - 0.55*smoothstep(0.1,1.25,distance(uv, vec2(0.55,0.55)));',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
  var VERT = 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = a*0.5+0.5; gl_Position = vec4(a,0.,1.); }';

  function sh(t,src){ var s=gl.createShader(t); gl.shaderSource(s,src); gl.compileShader(s); return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null; }
  var vs=sh(gl.VERTEX_SHADER,VERT), fs=sh(gl.FRAGMENT_SHADER,FRAG);
  if(!vs||!fs){ cv.style.display='none'; return; }
  var pr=gl.createProgram(); gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){ cv.style.display='none'; return; }
  gl.useProgram(pr);
  var buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var uT=gl.getUniformLocation(pr,'u_time'), uR=gl.getUniformLocation(pr,'u_ratio');

  var phone = window.innerWidth < 861;
  var SCALE = phone ? 0.22 : 0.35;   // tiny backing store, CSS stretches it
  var FPS = phone ? 18 : 30;
  var visible = false, t = 0, last = 0, acc = 0;

  function resize(){
    var r = cv.getBoundingClientRect();
    var w = Math.max(64, Math.round(r.width*SCALE)), h = Math.max(64, Math.round(r.height*SCALE));
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    gl.viewport(0,0,w,h);
    gl.uniform2f(uR,w,h);
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(!visible || document.hidden) return;
    if(!last) last = now;
    var dt = Math.min(now-last, 80); last = now; acc += dt;
    if(acc < 1000/FPS) return;
    t += acc/1000; acc = 0;
    resize();
    gl.uniform1f(uT, t);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; },{rootMargin:'120px'}).observe(cv);
  } else visible = true;
  requestAnimationFrame(frame);
})();
