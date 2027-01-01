/* Seentrx — liquid-metal mark.
   Shader ported from Paper Design's liquid-logo (Apache-2.0):
   https://github.com/paper-design/liquid-logo — src/app/hero/liquid-frag.ts
   Runs on plain WebGL2; no React, no build step. */
(function(){
  var FRAG = `#version 300 es
precision mediump float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D u_image_texture;
uniform float u_time;
uniform float u_ratio;
uniform float u_img_ratio;
uniform float u_patternScale;
uniform float u_refraction;
uniform float u_edge;
uniform float u_patternBlur;
uniform float u_liquid;


#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846


vec3 mod289(vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec2 mod289(vec2 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec3 permute(vec3 x) { return mod289(((x*34.)+1.)*x); }
float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
    m = m*m;
    m = m*m;
    vec3 x = 2. * fract(p * C.www) - 1.;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130. * dot(m, g);
}

vec2 get_img_uv() {
    vec2 img_uv = vUv;
    img_uv -= .5;
    if (u_ratio > u_img_ratio) {
        img_uv.x = img_uv.x * u_ratio / u_img_ratio;
    } else {
        img_uv.y = img_uv.y * u_img_ratio / u_ratio;
    }
    float scale_factor = 1.;
    img_uv *= scale_factor;
    img_uv += .5;

    img_uv.y = 1. - img_uv.y;

    return img_uv;
}
vec2 rotate(vec2 uv, float th) {
    return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
float get_color_channel(float c1, float c2, float stripe_p, vec3 w, float extra_blur, float b) {
    float ch = c2;
    float border = 0.;
    float blur = u_patternBlur + extra_blur;

    ch = mix(ch, c1, smoothstep(.0, blur, stripe_p));

    border = w[0];
    ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));

    b = smoothstep(.2, .8, b);
    border = w[0] + .4 * (1. - b) * w[1];
    ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));

    border = w[0] + .5 * (1. - b) * w[1];
    ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));

    border = w[0] + w[1];
    ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));

    float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
    float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
    ch = mix(ch, gradient, smoothstep(border - blur, border + blur, stripe_p));

    return ch;
}

float get_img_frame_alpha(vec2 uv, float img_frame_width) {
    float img_frame_alpha = smoothstep(0., img_frame_width, uv.x) * smoothstep(1., 1. - img_frame_width, uv.x);
    img_frame_alpha *= smoothstep(0., img_frame_width, uv.y) * smoothstep(1., 1. - img_frame_width, uv.y);
    return img_frame_alpha;
}

void main() {
    vec2 uv = vUv;
    uv.y = 1. - uv.y;
    uv.x *= u_ratio;

    float diagonal = uv.x - uv.y;

    float t = .001 * u_time;

    vec2 img_uv = get_img_uv();
    vec4 img = texture(u_image_texture, img_uv);

    vec3 color = vec3(0.);
    float opacity = 1.;

    vec3 color1 = vec3(.98, 0.98, 1.);
    vec3 color2 = vec3(.1, .1, .1 + .1 * smoothstep(.7, 1.3, uv.x + uv.y));

    float edge = img.r;


    vec2 grad_uv = uv;
    grad_uv -= .5;

    float dist = length(grad_uv + vec2(0., .2 * diagonal));

    grad_uv = rotate(grad_uv, (.25 - .2 * diagonal) * PI);

    float bulge = pow(1.8 * dist, 1.2);
    bulge = 1. - bulge;
    bulge *= pow(uv.y, .3);


    float cycle_width = u_patternScale;
    float thin_strip_1_ratio = .12 / cycle_width * (1. - .4 * bulge);
    float thin_strip_2_ratio = .07 / cycle_width * (1. + .4 * bulge);
    float wide_strip_ratio = (1. - thin_strip_1_ratio - thin_strip_2_ratio);

    float thin_strip_1_width = cycle_width * thin_strip_1_ratio;
    float thin_strip_2_width = cycle_width * thin_strip_2_ratio;

    opacity = 1. - smoothstep(.9 - .5 * u_edge, 1. - .5 * u_edge, edge);
    opacity *= get_img_frame_alpha(img_uv, 0.01);


    float noise = snoise(uv - t);

    edge += (1. - edge) * u_liquid * noise;

    float refr = 0.;
    refr += (1. - bulge);
    refr = clamp(refr, 0., 1.);

    float dir = grad_uv.x;


    dir += diagonal;

    dir -= 2. * noise * diagonal * (smoothstep(0., 1., edge) * smoothstep(1., 0., edge));

    bulge *= clamp(pow(uv.y, .1), .3, 1.);
    dir *= (.1 + (1.1 - edge) * bulge);

    dir *= smoothstep(1., .7, edge);

    dir += .18 * (smoothstep(.1, .2, uv.y) * smoothstep(.4, .2, uv.y));
    dir += .03 * (smoothstep(.1, .2, 1. - uv.y) * smoothstep(.4, .2, 1. - uv.y));

    dir *= (.5 + .5 * pow(uv.y, 2.));

    dir *= cycle_width;

    dir -= t;

    float refr_r = refr;
    refr_r += .03 * bulge * noise;
    float refr_b = 1.3 * refr;

    refr_r += 5. * (smoothstep(-.1, .2, uv.y) * smoothstep(.5, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(1., .4, bulge));
    refr_r -= diagonal;

    refr_b += (smoothstep(0., .4, uv.y) * smoothstep(.8, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(.8, .4, bulge));
    refr_b -= .2 * edge;

    refr_r *= u_refraction;
    refr_b *= u_refraction;

    vec3 w = vec3(thin_strip_1_width, thin_strip_2_width, wide_strip_ratio);
    w[1] -= .02 * smoothstep(.0, 1., edge + bulge);
    float stripe_r = mod(dir + refr_r, 1.);
    float r = get_color_channel(color1.r, color2.r, stripe_r, w, 0.02 + .03 * u_refraction * bulge, bulge);
    float stripe_g = mod(dir, 1.);
    float g = get_color_channel(color1.g, color2.g, stripe_g, w, 0.01 / (1. - diagonal), bulge);
    float stripe_b = mod(dir - refr_b, 1.);
    float b = get_color_channel(color1.b, color2.b, stripe_b, w, .01, bulge);

    color = vec3(r, g, b);

    color *= opacity;

    fragColor = vec4(color, opacity);
}
`;
  var VERT = `#version 300 es
precision mediump float;
in vec2 a_position;
out vec2 vUv;
void main(){ vUv = .5 * (a_position + 1.); gl_Position = vec4(a_position,0.0,1.0); }`;

  function build(){
    var hero = document.querySelector('.hero');
    if(!hero || document.querySelector('.sx-liquid')) return;

    var wrap = document.createElement('div');
    wrap.className = 'sx-liquid';
    wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML = '<div class="sx-liquid-glow"></div>' +
      '<canvas class="sx-liquid-cv"></canvas>' +
      '<img class="sx-liquid-fb" src="mark-alpha.png" alt="" decoding="async">' +
      '<img class="sx-liquid-pupil" src="logo-pupil.svg" alt="" aria-hidden="true">';
    hero.appendChild(wrap);

    var style = document.createElement('style');
    style.textContent = [
      '.sx-liquid{position:absolute;z-index:1;pointer-events:none;',
        'width:clamp(112px,11.6vw,176px);aspect-ratio:549.86/613.99;',
        'left:calc(var(--pad) + 1vw);top:42%;}',
      '.sx-liquid-cv,.sx-liquid-fb{position:absolute;inset:0;width:100%;height:100%;display:block}',
      '.sx-liquid-fb{object-fit:contain;opacity:0}',
      '.sx-liquid.nogl .sx-liquid-cv{display:none}',
      '.sx-liquid.nogl .sx-liquid-fb{opacity:1}',
      '.sx-liquid-pupil{position:absolute;width:13.18%;inset-inline-start:48.12%;top:34.49%;height:auto;',
        'filter:drop-shadow(0 0 10px rgba(249,9,10,.55))}',
      '.sx-liquid-glow{position:absolute;inset:-24%;border-radius:50%;',
        'background:radial-gradient(circle,rgba(249,9,10,.20),rgba(249,9,10,0) 62%);filter:blur(8px);opacity:.7}',
      '@media (max-width:860px){.sx-liquid{width:clamp(82px,21vw,100px);top:116px;bottom:auto;left:auto;right:var(--pad)}}',
      '@media (prefers-reduced-motion:reduce){.sx-liquid-glow{opacity:.5}}'
    ].join('');
    document.head.appendChild(style);

    var canvas = wrap.querySelector('.sx-liquid-cv');
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){ wrap.classList.add('nogl'); return; }

    var gl = canvas.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:true, depth:false});
    if(!gl){ wrap.classList.add('nogl'); return; }

    function sh(type, src){
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){ return null; }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if(!vs || !fs){ wrap.classList.add('nogl'); return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ wrap.classList.add('nogl'); return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var U = {};
    ['u_image_texture','u_time','u_ratio','u_img_ratio','u_patternScale','u_refraction','u_edge','u_patternBlur','u_liquid']
      .forEach(function(n){ U[n] = gl.getUniformLocation(prog, n); });

    var img = new Image();
    img.onload = function(){
      try{
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.u_image_texture, 0);
      imgRatio = img.width / img.height;
      ready = true;
      }catch(e){ wrap.classList.add('nogl'); }
    };
    img.onerror = function(){ wrap.classList.add('nogl'); };
    img.src = 'mark-mask.png';

    var ready = false, imgRatio = 549.86/613.99, t = 0, speed = (window.innerWidth < 861 ? 0.22 : 0.3), target = (window.innerWidth < 861 ? 0.22 : 0.3), last = 0, visible = true;

    function resize(){
      var r = canvas.getBoundingClientRect();
      var phone = window.innerWidth < 861;
      var dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
      var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if(canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    }

    function frame(now){
      if(!last) last = now;
      var dt = Math.min(now - last, 60) / 1000; last = now;
      speed += (target - speed) * Math.min(1, dt * 4);
      t += dt * 1000 * speed;
      if(ready && visible && !document.hidden){
        resize();
        gl.uniform1f(U.u_time, t);
        gl.uniform1f(U.u_ratio, canvas.width / canvas.height);
        gl.uniform1f(U.u_img_ratio, imgRatio);
        gl.uniform1f(U.u_patternScale, 2.0);
        gl.uniform1f(U.u_refraction, 0.015);
        gl.uniform1f(U.u_edge, 0.4);
        gl.uniform1f(U.u_patternBlur, 0.005);
        gl.uniform1f(U.u_liquid, 0.07);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }, {threshold:0}).observe(wrap);
    }
    wrap.style.pointerEvents = 'auto';
    wrap.addEventListener('pointerenter', function(){ target = 1.0; });
    wrap.addEventListener('pointerleave', function(){ target = (window.innerWidth < 861 ? 0.22 : 0.3); });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
