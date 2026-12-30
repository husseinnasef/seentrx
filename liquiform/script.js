(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const limit = (x) => Math.max(0, Math.min(1, x)),
    mix = (a, b, t) => a + (b - a) * t;
  function ease(start, end, n) {
    const k = limit((n - start) / (end - start));
    return k * k * (3 - 2 * k);
  }
  function place(element, transform, alpha = 1) {
    if (typeof element === 'string') element = $(element);
    element.style.opacity = limit(alpha);
    element.style.transform = transform;
  }
  const canvas = $('canvas'),
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  const inputs = all('input'),
    outputs = all('output'),
    finishes = all('.metals button');
  let paused = false,
    spin = 0,
    finish = 0,
    program,
    surfaceCount;
  function boot() {
    program = gl.createProgram();
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        `precision highp float;
attribute vec3 uv;
uniform float cuts, tunnel, fly, turns, twist, radius, spin, lift;
uniform vec2 unit, center;
varying vec3 normal, position;
const float TAU=6.28318530718;
mat2 rot(float v){return mat2(cos(v),sin(v),-sin(v),cos(v));}
vec3 axis(float t){
 float wave=turns*t;
 float r=1.13+.51*cos(wave);
 return vec3(sin(t*2.)*r,cos(t*2.)*r,.56*sin(wave));
}
vec3 surface(vec3 a){
 float j=a.x,u=a.y,v=a.z;
 float t=TAU*(j+mix(u,.5,cuts*.42))/54.;
 vec3 p=axis(t);
 vec3 tangent=normalize(axis(t+.001)-axis(t-.001));
 vec3 right=normalize(cross(tangent,vec3(0,0,1)));
 vec3 up=cross(tangent,right);
 float taper=1.-.99*cuts*pow(abs(2.*u-1.),8.);
 // Round the cut faces and push each slice outward along its own normal.
 float section=radius*taper*(1.+.1*cos(5.*t+spin*2.));
 p*=1.+.36*cuts;
 p+=cuts*.145*sin(j*3.+spin)*right;
 vec2 ring=vec2(cos(v),sin(v));
 p+=section*(right*ring.x+up*ring.y);
 p.xy=rot(twist+.25*sin(spin*.8)+lift)*p.xy;
 p.yz=rot(.26+.47*sin(spin+.12)+lift*.52)*p.yz;
 p.xz=rot(.42*sin(.73*spin)+lift*.8)*p.xz;
 // Each section uncoils into a hoop. Send the lens past the hoops along z.
 float z=j*.43-fly*6.;
 float phi=u*TAU+spin;
 float ang=z*.52+spin;
 float rad=1.22+.12*sin(phi*3.+ang*2.)+.115*cos(v);
 vec3 hoop=vec3(rad*sin(phi),rad*cos(phi),.115*sin(v)-z);
 hoop.xy+=vec2(sin(ang),cos(ang))*.32*sin(z*.36);
 return mix(p,hoop,tunnel);
}
void main(){
 vec3 p=surface(uv);
 vec3 dv=surface(uv+vec3(0.,0.,.003))-p;
 vec3 du=surface(uv+vec3(0.,.001,0.))-p;
 normal=normalize(cross(du,dv));
 position=p;
 float eye=mix(6.6,2.55,tunnel);
 float depth=eye-p.z;
 gl_Position=vec4(p.xy*unit*eye+center*depth,depth*1.001-.16,depth);
}`,
      ],
      [
        gl.FRAGMENT_SHADER,
        `precision highp float;
varying vec3 normal,position;
uniform float finish, tunnel, spin;
uniform vec3 paper;
float line(float p,float w,float fuzz){return 1.-smoothstep(w,w+fuzz,abs(p));}
void main(){
 vec3 view=normalize(vec3(0,0,mix(6.6,2.55,tunnel))-position);
 vec3 n=normalize(normal);
 vec3 r=reflect(-view,n);
 float fr=pow(1.-abs(dot(view,n)),3.);
 float x=r.x,y=r.y,z=r.z;
 float wave=y+.17*sin(3.*x+.39*spin)+.095*sin(3.*z-3.*x);
 vec3 dark=vec3(.035,.029,.094),white=vec3(.99,.987,1.);
 vec3 col=mix(dark,vec3(.73,.73,.87),smoothstep(-.19,.54,wave));
 col=mix(col,vec3(.84,.87,1.),line(wave+.58,.12,.3));
 col=mix(col,vec3(.135,.105,.221),line(wave-.62,.135,.28));
 col=mix(col,white,line(wave-.14,.067,.14));
 col=mix(col,white,line(x-.6*z+.23*y-.18,.035,.062)*smoothstep(-.4,.5,y));
 col+=vec3(.93,.97,1.)*line(wave+.21,.008,.035);
 col+=vec3(.83,.83,1.)*line(wave-.73,.025,.06);
 col+=vec3(.64,.44,.92)*line(x+.22*z+y*.12+.68,.07,.12);
 col+=vec3(.26,.37,.76)*line(x-z*.43-.48,.14,.2);
 col+=vec3(.93,.61,.55)*line(wave+.69,.035,.11);
 col+=vec3(.62,.17,.24)*line(wave+.36,.036,.08)*smoothstep(-.36,.59,x);
 col=mix(col,vec3(.84,.81,.99),fr*.84);
 if(finish>.5&&finish<1.5)col*=vec3(1.27,.68,.52)+.31*pow(max(col.r,.0),3.);
 if(finish>=1.5){
 vec3 bands=.53+.49*cos(vec3(.2,2.15,4.24)+3.*wave+2.*x-z);
 col=col*(.18+1.43*bands)+.11*bands;
 }
 col*=.77+.23*smoothstep(-1.3,.9,position.z);
 col=mix(col,paper,tunnel*smoothstep(-1.,20.,-position.z));
 gl_FragColor=vec4(col,1.);
}`,
      ],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const vertices = [],
      triangles = [],
      around = 24,
      across = 42;
    for (let segment = 0; segment < 54; segment++) {
      for (let i = 0; i <= across; i++)
        for (let j = 0; j <= around; j++) {
          const index = vertices.length / 3;
          vertices.push(segment, i / across, (j / around) * 2 * Math.PI);
          if (i < across && j < around) {
            const next = index + around + 1;
            triangles.push(index, index + 1, next, next, next + 1, index + 1);
          }
        }
    }
    surfaceCount = triangles.length;
    const coord = gl.getAttribLocation(program, 'uv');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(coord);
    gl.vertexAttribPointer(coord, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
  }
  if (gl) boot();
  else {
    $('.fallback').hidden = false;
    $('.download').textContent = 'Save SVG';
  }
  function refresh() {
    inputs.forEach((el, i) => (outputs[i].value = el.value + ['', '%', '°'][i]));
    finishes.forEach((el, i) => el.setAttribute('aria-pressed', finish === i));
  }
  refresh();
  inputs.forEach(
    (input) =>
      (input.oninput = () => {
        refresh();
        schedule();
      }),
  );
  finishes.forEach(
    (el, i) =>
      (el.onclick = () => {
        finish = i;
        refresh();
        schedule();
      }),
  );
  $('form').onreset = () => {
    finish = 0;
    requestAnimationFrame(() => {
      refresh();
      schedule();
    });
  };
  $('.spin').onclick = (event) => {
    paused = !paused;
    event.currentTarget.textContent = paused
      ? event.currentTarget.dataset.resume || 'Resume rotation'
      : event.currentTarget.dataset.pause || 'Pause rotation';
    event.currentTarget.setAttribute('aria-pressed', paused);
    schedule();
  };
  function sculpture(p, w, h, m, exporting = false) {
    const split = ease(0.18, 0.98, p),
      unroll = ease(1.18, 1.86, p),
      studio = ease(2.18, 2.95, p),
      spiral = unroll - studio;
    const x = exporting
      ? 0.5
      : mix(mix(0.5, m ? 0.5 : 0.705, split), mix(0.5, m ? 0.5 : 0.317, studio), unroll);
    const y = exporting
      ? 0.5
      : mix(mix(m ? 0.57 : 0.5, m ? 0.627 : 0.5, split), mix(0.5, m ? 0.262 : 0.51, studio), unroll);
    const first = Math.min(w * (m ? 0.217 : 0.092), h * (m ? 0.12 : 0.186));
    const scale = exporting
      ? h * 0.189
      : mix(
          mix(first, Math.min(w * (m ? 0.167 : 0.091), h * (m ? 0.104 : 0.145)), split),
          mix(Math.min(w, h) * 0.334, Math.min(w * (m ? 0.196 : 0.13), h * (m ? 0.088 : 0.177)), studio),
          unroll,
        );
    const turns = p > 2.08 ? +inputs[0].value : 3,
      radius = (p > 2.08 ? +inputs[1].value : 32) / 100,
      twist = ((p > 2.08 ? +inputs[2].value : 12) * Math.PI) / 180;
    if (!gl) {
      let path = '';
      for (let n = 0; n < 420; n++) {
        const a = (n / 420) * 2 * Math.PI,
          r = (1.13 + 0.51 * Math.cos(turns * a)) * 126;
        path += (n ? 'L' : 'M') + (300 + r * Math.sin(2 * a)) + ' ' + (300 + r * Math.cos(2 * a)) + ' ';
      }
      const svg = $('.fallback');
      const stroke = svg.querySelector('path');
      stroke.setAttribute('d', path + 'Z');
      stroke.setAttribute('stroke-width', radius * 244);
      stroke.setAttribute('stroke-dasharray', p > 0.6 && p < 2.45 ? '45 25' : 'none');
      svg.style.filter = 'hue-rotate(' + [0, 125, 244][finish] + 'deg)';
      place(
        svg,
        'translate(' +
          (x - 0.5) * w +
          'px,' +
          (y - 0.5) * h +
          'px) rotate(' +
          (twist + spin + p) +
          'rad) scale(' +
          (scale * 4.6) / Math.min(w, h) +
          ')',
      );
      return;
    }
    const d = exporting ? 1 : Math.min(devicePixelRatio, 1.75, 1950 / w);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    const at = (key) => gl.getUniformLocation(program, key);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(at('unit'), (scale * 2) / w, (scale * 2) / h);
    gl.uniform2f(at('center'), x * 2 - 1, 1 - y * 2);
    gl.uniform3f(at('paper'), 0.083, 0.047, 0.18);
    const sceneSpin = spin + 1.2 * p;
    for (const [key, value] of Object.entries({
      cuts: split - studio,
      tunnel: spiral,
      fly: ease(1.3, 2.52, p),
      turns,
      radius,
      twist,
      spin: sceneSpin,
      lift: split * 2.55 - 2.55 * studio,
      finish: p > 2.08 ? finish : 0,
    }))
      gl.uniform1f(at(key), value);
    gl.drawElements(gl.TRIANGLES, surfaceCount, gl.UNSIGNED_SHORT, 0);
  }
  $('.download').onclick = () => {
    const file = document.createElement('a');
    if (gl) {
      sculpture(3, 1600, 1600, false, true);
      file.download = 'liquiform.png';
      file.href = canvas.toDataURL('image/png');
      sculpture(3, width, height, narrow);
    } else {
      const svg = $('.fallback').cloneNode(true);
      svg.style.removeProperty('transform');
      file.download = 'liquiform.svg';
      file.href =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    }
    file.click();
  };
  function render(p, w, h, m, t, dt) {
    const split = ease(0.12, 0.94, p),
      unroll = ease(1.13, 1.86, p),
      studio = ease(2.22, 2.96, p),
      spiral = unroll - studio;
    if (!paused && t) spin += dt * 0.00029;
    const rgb = [239, 237, 245].map((v, i) => Math.round(mix(v, [23, 13, 42][i], spiral)));
    document.body.style.background = 'rgb(' + rgb.join(',') + ')';
    sculpture(p, w, h, m);
    all('h1 span').forEach((el, i) =>
      place(el, 'translateX(' + (i ? 1 : -1) * split * 55 + 'vw) rotate(' + split * (i ? 18 : -18) + 'deg)'),
    );
    place('#home', 'none', 1 - ease(0, 0.7, p));
    place('#slices', 'translateX(' + -52 * (1 - split + unroll) + 'vw)', ease(0.38, 0.92, p) * (1 - unroll));
    place(
      '#tunnel',
      'scale(' + (0.24 + unroll * 0.76 + studio) + ')',
      ease(1.65, 1.98, p) * (1 - ease(2.08, 2.51, p)),
    );
    place('#demo', 'translateY(' + (1 - studio) * 65 + 'vh)', studio);
    return !paused;
  }

  // Native scrolling controls the camera. Each chapter has a stable still for reduced motion.
  const scenes = [...document.querySelectorAll('.scene')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let width,
    height,
    narrow,
    cue = 0,
    goal = 0,
    last = 0,
    tick = 0,
    current = -1,
    focusOn = -1;
  const span = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  function schedule() {
    if (!tick && !document.hidden) tick = requestAnimationFrame(draw);
  }
  function draw(now) {
    tick = 0;
    const dt = Math.min(48, now - last || 16);
    last = now;
    if (still.matches) cue = Math.round(goal);
    else if (Math.abs(goal - cue) < 0.0005) cue = goal;
    else {
      cue = mix(cue, goal, 1 - Math.exp(-dt / 65));
      schedule();
    }
    const n = Math.round(cue);
    if (n !== current) {
      current = n;
      scenes.forEach((el, i) => (el.inert = i !== n));
      document.body.dataset.frame = n;
      document.body.classList.toggle('done', n === scenes.length - 1);
      const follow = scenes[(n + 1) % scenes.length];
      const next = $('a.next');
      next.href = '#' + follow.id;
      next.querySelector('span').textContent = follow.dataset.action;
      document
        .querySelectorAll('nav a')
        .forEach((a) => a.setAttribute('aria-current', a.hash === '#' + scenes[n].id ? 'step' : 'false'));
    }
    if (focusOn === n && Math.abs(cue - n) < 0.05) {
      scenes[n].focus({ preventScroll: true });
      focusOn = -1;
    }
    if (render(cue, width, height, narrow, still.matches ? 0 : now * 0.001, dt) && !still.matches) schedule();
  }
  function read() {
    goal = limit(scrollY / span()) * (scenes.length - 1);
    schedule();
  }
  function resize() {
    width = innerWidth;
    height = innerHeight;
    narrow = width < height * 0.86;
    read();
  }
  function go(hash, instant = false) {
    const id = scenes.findIndex((el) => '#' + el.id === hash);
    if (id < 0) return;
    focusOn = id;
    if (instant || still.matches) cue = id;
    scrollTo({
      top: (id * span()) / (scenes.length - 1),
      behavior: instant || still.matches ? 'instant' : 'smooth',
    });
    read();
  }
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (anchor.hash !== location.hash) history.pushState(null, '', anchor.hash);
    go(anchor.hash);
  });
  addEventListener('popstate', () => go(location.hash || '#home', true));
  addEventListener('resize', resize);
  addEventListener('scroll', read, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  still.addEventListener('change', schedule);
  document.body.classList.add('motion');
  resize();
  if (location.hash) go(location.hash, true);
})();
