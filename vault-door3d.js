/* PROJECT SIGNAL — VAULT DECK entrance, reborn (lazy; loaded by vault.js on the first entry of a session).
   A real 3D scene, raymarched in one WebGL fragment shader (no library):
     camera dollies in → 8 lock bolts retract across the seam → gear tumblers turn → emerald biometric
     beam sweeps the door ("AGENT [ID] — CLEARANCE VERIFIED") → pressure vents as steam → light bursts
     through the opening seam (volumetric) → the door rolls aside with weight and a settle → the camera
     flies down the corridor into a vast archive hall of shelves → the Vault UI resolves.
   ~7.8 s, skippable. Reduced motion: a single still of the verified door, then a cross-fade.
   Performance: renders below device resolution and adapts (frame-time watchdog); if WebGL is missing,
   fails to compile, or the device can't keep up, it resolves false and vault.js plays the SVG door. */
(() => {
  'use strict';
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uR;uniform float uT,uDoorX,uRoll,uTum,uScan,uOk,uVent,uOpen,uFade,uFov;uniform vec3 uCam,uLook;uniform float uBolt[8];
#define PI 3.14159265
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdCylZ(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
// door-local coordinates (door centre at (uDoorX,0,-.1), rolled about its axis)
vec3 dl(vec3 p){vec3 q=p-vec3(uDoorX,0.,-.1);q.xy=rot(uRoll)*q.xy;return q;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){
 // wall slab with the round opening, and the corridor + archive hall carved behind it
 float slab=max(abs(p.z+.3)-.3,1.34-length(p.xy));
 float corr=sdBox(p-vec3(0.,0.,-6.5),vec3(1.55,1.55,5.9));
 float hall=sdBox(p-vec3(0.,1.9,-31.),vec3(11.,5.4,19.));
 float back=max(-min(corr,hall),p.z+.6);
 vec2 r=vec2(min(slab,back),1.);
 // frame ring (protruding, heavier steel)
 float fr=max(abs(length(p.xy)-1.47)-.13,abs(p.z-.05)-.1);
 r=U(r,vec2(fr,2.));
 // shelves in the hall: repeated units either side of the centre aisle
 if(p.z<-12.){
  vec3 q=p-vec3(0.,0.,-31.);float sx=sign(q.x);q.x=abs(q.x)-2.4;q.x=mod(q.x,2.3)-1.15;q.z=mod(q.z,3.2)-1.6;
  float unit=sdBox(q-vec3(0.,.65,0.),vec3(.42,2.55,1.25));
  float hollow=sdBox(q-vec3(0.,.65,0.),vec3(.38,2.5,1.3));
  float lv=mod(q.y+1.9,.72)-.36;float planks=max(abs(lv)-.02,sdBox(q-vec3(0.,.65,0.),vec3(.4,2.5,1.22)));
  float files=max(sdBox(vec3(q.x,lv-.16,q.z),vec3(.3,.15+.05*sin(floor(q.z*9.)*1.7),1.15)),sdBox(q-vec3(0.,.65,0.),vec3(.4,2.4,1.2)));
  float sh=min(max(unit,-hollow),min(planks,files));
  sh=max(sh,1.75-abs(p.x)); r=U(r,vec2(sh,7.));
 }
 // ceiling light strips in the corridor and hall (emissive)
 float ls=sdBox(vec3(p.x,p.y-1.53,mod(p.z,1.6)-.8),vec3(.22,.02,.3));ls=max(max(ls,p.z+.8),-p.z-11.5);
 float lh=sdBox(vec3(mod(p.x+1.15,2.3)-1.15,p.y-7.15,mod(p.z,3.2)-1.6),vec3(.08,.03,1.1));lh=max(lh,p.z+12.5);ls=min(ls,lh);
 r=U(r,vec2(ls,8.));
 // the door (bounded: its detail is only evaluated near it)
 vec3 q=dl(p);float bnd=length(q)-1.62;if(bnd>.3){r=U(r,vec2(bnd,3.));return r;}
 float rr=length(q.xy),an=atan(q.y,q.x);
 float d=sdCylZ(q,1.3,.17);
 d=max(d,-(length(vec2(rr-1.1,q.z-.17))-.022));
 d=max(d,-(length(vec2(rr-.66,q.z-.17))-.018));
 float sec=2.*PI/36.,a2=mod(an+sec*.5,sec)-sec*.5;
 d=min(d,length(vec3(rr*cos(a2)-1.2,rr*sin(a2),q.z-.17))-.03);
 r=U(r,vec2(d,3.));
 // tumbler hub: outer gear ring and inner handwheel, each turning
 vec2 g=rot(uTum)*q.xy;float ga=atan(g.y,g.x),gs=2.*PI/18.,ga2=mod(ga+gs*.5,gs)-gs*.5;
 float gear=max(sdCylZ(q-vec3(0.,0.,.2),.62,.05),.5-rr);
 gear=min(gear,sdBox(vec3(length(g)*cos(ga2)-.62,length(g)*sin(ga2),q.z-.2),vec3(.06,.035,.05)));
 vec2 w=rot(-uTum*1.6)*q.xy;float wa=atan(w.y,w.x),ws=2.*PI/3.,wa2=mod(wa+ws*.5,ws)-ws*.5;
 float wheel=min(sdCylZ(q-vec3(0.,0.,.27),.16,.07),sdBox(vec3(length(w)*cos(wa2)-.24,length(w)*sin(wa2),q.z-.29),vec3(.24,.03,.03)));
 wheel=min(wheel,max(abs(length(w)-.46)-.035,abs(q.z-.29)-.035));
 r=U(r,vec2(min(gear,wheel),4.));
 // status lights
 float ls8=PI*.25,la=mod(an-PI*.125+ls8*.5,ls8)-ls8*.5;float ls2=length(vec3(rr*cos(la)-.9,rr*sin(la),q.z-.18))-.04;
 r=U(r,vec2(ls2,5.));
 // lock bolts across the seam: retract from r=1.32 (centred on the seam) to r=1.0
 float bd=1e3;for(int i=0;i<8;i++){float aa=float(i)*PI*.25;vec2 b=rot(-aa)*q.xy;float c=mix(1.34,.98,uBolt[i]);
  bd=min(bd,sdBox(vec3(b.x-c,b.y,q.z-.24),vec3(.2,.075,.055))-.012);}
 r=U(r,vec2(bd,6.));
 return r;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=4;i++){float h=.04*float(i);o+=(h-map(p+n*h).x)*s;s*=.6;}return clamp(1.-2.2*o,0.,1.);}
float shd(vec3 ro,vec3 rd,float k){float res=1.,t=.02;for(int i=0;i<14;i++){float h=map(ro+rd*t).x;res=min(res,k*h/t);t+=clamp(h,.05,.35);if(res<.02||t>5.)break;}return clamp(res,0.,1.);}
vec3 brdf(vec3 n,vec3 v,vec3 l,vec3 alb,float rough,float metal){
 vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nh=max(dot(n,h),0.),nv=max(dot(n,v),.001),a=rough*rough,a2=a*a;
 float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));float k=(rough+1.)*(rough+1.)/8.;float G=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k);
 vec3 F0=mix(vec3(.04),alb,metal);vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,v),0.),5.);
 return ((1.-F)*(1.-metal)*alb/PI+D*G*F/(4.*nv*max(nl,.001)))*nl;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uR)/uR.y;
 vec3 ro=uCam,fw=normalize(uLook-ro),rt=normalize(cross(fw,vec3(0,1,0))),up=cross(rt,fw);
 vec3 rd=normalize(fw*uFov+uv.x*rt+uv.y*up);
 float t=0.;vec2 hit=vec2(-1.);
 for(int i=0;i<110;i++){vec3 p=ro+rd*t;vec2 h=map(p);if(h.x<.0012*t+.0008){hit=vec2(t,h.y);break;}t+=h.x*.92;if(t>70.)break;}
 vec3 col=vec3(.004,.006,.008);
 vec3 KL=normalize(vec3(-.55,.62,.75)),Lb=vec3(0.,.5,-20.);vec3 warm=vec3(1.,.84,.62);
 if(hit.x>0.){
  vec3 p=ro+rd*hit.x,n=nrm(p),v=-rd;float m=hit.y;
  vec3 alb=vec3(.5);float ro2=.5,me=1.,em=0.;vec3 emc=vec3(0.);
  if(m<1.5){vec2 pn=abs(fract(p.xy*vec2(.5,.62))-.5);float seam=smoothstep(.485,.497,max(pn.x,pn.y));alb=vec3(.07,.075,.08)*(.7+.6*fbm(p*3.))*(1.-.7*seam);ro2=.7-.3*seam;me=.3;}
  else if(m<2.5){alb=vec3(.42,.44,.47);ro2=.35+.25*fbm(p*9.);}
  else if(m<3.5||m>5.5&&m<6.5){vec3 q=dl(p);float rr=length(q.xy);
   float brushed=.5+.5*sin(rr*520.+fbm(q*6.)*8.);float scr=smoothstep(.72,.78,vn(vec3(rot(floor(fbm(q*2.)*6.))*q.xy*vec2(70.,2.5),q.z*3.)));
   alb=vec3(.56,.58,.61)*(.82+.1*brushed)*(1.-.25*fbm(q*4.));ro2=clamp(.3+.12*brushed-.18*scr+.25*fbm(q*5.),.12,.85);alb+=scr*.12;
   if(m>5.5){alb=vec3(.68,.7,.72);ro2=.22;}
   float sb=exp(-pow((p.y-uScan)/.012,2.))*step(.0,uScan+1.5)*step(uScan,1.5);em=sb*2.2;emc=vec3(.25,1.,.62);}
  else if(m<4.5){vec3 q=dl(p);alb=vec3(.62,.63,.6)*(.85+.15*fbm(q*12.));ro2=.26+.2*fbm(q*7.);}
  else if(m<5.5){em=3.;emc=mix(vec3(1.,.18,.14),vec3(.2,1.,.55),uOk);alb=vec3(0.);}
  else if(m<7.5){alb=vec3(.16,.15,.13)*(.8+.4*fbm(p*2.));ro2=.75;me=.15;}
  else {em=.85;emc=vec3(.86,.95,1.)*(.3+.7*uOpen);alb=vec3(0.);}
  float a=ao(p,n);
  vec3 c=brdf(n,v,KL,alb,ro2,me)*vec3(2.3,2.22,2.1)*shd(p+n*.01,KL,10.)*a;
  vec3 FL=normalize(vec3(.7,-.35,.6));c+=brdf(n,v,FL,alb,ro2,me)*vec3(.05,.5,.32)*.55*a;
  // light from the archive behind the door (only reaches what is past or in the opening)
  vec3 lv=Lb-p;float ld=length(lv);vec3 ll=lv/ld;c+=brdf(n,v,ll,alb,ro2,me)*warm*(6.*uOpen+.5)/(1.+ld*ld*.06)*a;
  // corridor/hall ambience + the hall's own overhead light
  if(p.z<-.6){c+=alb*warm*.05*(.3+uOpen)*a;}
  if(p.z<-11.){vec3 hv=vec3(0.,6.5,-30.)-p;float hd=length(hv);c+=brdf(n,v,hv/hd,alb,ro2,me)*vec3(.95,.9,.8)*22.*uOpen/(1.+hd*hd*.05)*a;c+=alb*vec3(.05,.07,.065)*uOpen*a;}
  c+=alb*vec3(.015,.02,.022)*a; c+=emc*em;
  col=c;
  col=mix(col,vec3(.01,.012,.014),1.-exp(-hit.x*.018));
 }
 // volumetric light through the opening seam + venting steam (in front of the wall)
 float tmax=hit.x>0.?hit.x:30.;float acc=0.,stm=0.;
 for(int i=0;i<14;i++){float s=(float(i)+fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5))/14.;float ts=s*min(tmax,9.);vec3 sp=ro+rd*ts;
  if(sp.z>0.){vec3 hp=sp+(Lb-sp)*(sp.z/(sp.z-Lb.z));float rh=length(hp.xy);float inOpen=1.-smoothstep(1.3,1.36,rh);
   float blocked=1.-smoothstep(1.27,1.31,length(hp.xy-vec2(uDoorX,0.)));acc+=inOpen*(1.-blocked)*(1.-rh/1.4)*exp(-sp.z*.35)*(.5+.9*vn(sp*2.5+vec3(0.,uT*.3,0.)));
   }}
 // steam: its own samples in the last 2.6 units before the wall, billowing off the seam
 if(uVent>0.){float tw=(-ro.z/rd.z);for(int i=0;i<10;i++){float ts=tw-2.6+2.6*(float(i)+.5)/10.;if(ts<0.)continue;vec3 sp=ro+rd*ts;
   float rise=sp.z*.45;float ring=exp(-pow((length(sp.xy-vec2(0.,rise))-1.42)/(.18+sp.z*.25),2.))*exp(-sp.z*.9);
   stm+=ring*smoothstep(.35,.75,fbm(sp*vec3(2.2,1.6,2.2)+vec3(0.,-uT*1.8,uT*.6)));}}
 col+=warm*acc/14.*(.03+.5*uOpen);
 col=mix(col,vec3(.66,.7,.72)+warm*.15*uOpen,clamp(stm/10.*uVent*3.2,0.,.72));
 // scan beam haze
 col+=vec3(.2,1.,.6)*exp(-pow((uv.y*1.-(uScan*.32-.02))/.006,2.))*.0;
 // grade: filmic, vignette, fade to UI
 col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 col*=1.-.55*dot(uv*.85,uv*.85);
 col=pow(col,vec3(.4545));
 col=mix(col,vec3(.012,.016,.02),uFade);
 gl_FragColor=vec4(col,1.);
}`;

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  // door roll with weight: eased travel, then a small settle
  const doorTravel = t => 2.95 * ease(seg(t, 4.6, 6.1)) - .07 * Math.sin(seg(t, 5.95, 6.6) * Math.PI);

  function compile(gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s) || 'shader'); } return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); return pr;
  }

  function play({ id = 'AGENT', sfx = {}, rm = false, host = document.body } = {}) {
    return new Promise(resolve => {
      const el = document.createElement('div'); el.className = 'v3-door'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<canvas></canvas><div class="v3-id"><b>${String(id).replace(/[<>&]/g, '')}</b><span>BIOMETRIC SCAN</span></div><button type="button" class="v3-skip">Skip</button>`;
      const cv = el.querySelector('canvas');
      let gl = null;
      try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); } catch {}
      if (!gl) { resolve(false); return; }
      let pr; try { pr = compile(gl); } catch (e) { resolve(false); return; }
      host.appendChild(el);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.useProgram(pr); const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      const L = n => gl.getUniformLocation(pr, n);
      const u = { R: L('uR'), T: L('uT'), DoorX: L('uDoorX'), Roll: L('uRoll'), Tum: L('uTum'), Scan: L('uScan'), Ok: L('uOk'), Vent: L('uVent'), Open: L('uOpen'), Fade: L('uFade'), Fov: L('uFov'), Cam: L('uCam'), Look: L('uLook'), Bolt: L('uBolt') };
      const dpr = Math.min(2, devicePixelRatio || 1);
      let scale = Math.min(1, 1.1 / dpr) * (innerWidth * innerHeight > 1.4e6 ? .7 : .9);
      const fit = () => { const w = Math.max(1, Math.round(innerWidth * dpr * scale)), h = Math.max(1, Math.round(innerHeight * dpr * scale)); cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); };
      fit(); addEventListener('resize', fit);
      const D = 7.8; let t0 = 0, raf = 0, done = false, last = 0, slow = 0, frames = 0; const fired = new Set();
      const cue = (k, at, f) => { if (!fired.has(k) && tNow >= at) { fired.add(k); try { f(); } catch {} } };
      let tNow = 0;
      const idEl = el.querySelector('.v3-id span');
      function uniforms(t) {
        const dol = ease(seg(t, 0, 1.3)), fly = ease(seg(t, 5.5, 7.6)), drift = Math.sin(t * .7) * .04;
        const asp = cv.width / cv.height, fitZ = Math.max(6.1, 1.82 * 1.55 / (.5 * asp) * .92), camZ = lerp(lerp(fitZ + 5.5, fitZ, dol), -24, fly), camY = lerp(.15, -.05, dol) + lerp(0, 1.35, fly) + drift, camX = lerp(.35, 0, dol) + drift * .6;
        const lookZ = lerp(0, -40, ease(seg(t, 5.4, 7.2)));
        const dx = doorTravel(t);
        gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, t);
        gl.uniform1f(u.DoorX, dx); gl.uniform1f(u.Roll, -dx / 1.3);
        gl.uniform1f(u.Tum, ease(seg(t, 2.0, 3.3)) * 2.4 + seg(t, 4.4, 6.1) * .6);
        gl.uniform1f(u.Scan, t > 3.0 && t < 3.95 ? lerp(1.35, -1.35, seg(t, 3.0, 3.9)) : -9.);
        gl.uniform1f(u.Ok, seg(t, 3.9, 4.1)); gl.uniform1f(u.Vent, Math.min(seg(t, 4.1, 4.5), 1 - seg(t, 5.6, 6.8)));
        gl.uniform1f(u.Open, ease(seg(t, 4.5, 6.2))); gl.uniform1f(u.Fade, seg(t, 7.45, 7.8)); gl.uniform1f(u.Fov, lerp(1.55, 1.25, fly));
        gl.uniform3f(u.Cam, camX, camY, camZ); gl.uniform3f(u.Look, 0, lerp(0, 1.0, fly), lookZ - 1);
        const b = []; for (let i = 0; i < 8; i++) b.push(ease(seg(t, .9 + i * .17, 1.25 + i * .17))); gl.uniform1fv(u.Bolt, b);
      }
      function frame(now) {
        if (done) return;
        if (!t0) t0 = now; const dt = last ? now - last : 16; last = now;
        tNow = rm ? 4.05 : typeof window.__v3at === 'number' ? window.__v3at : (now - t0) / 1000;
        // watchdog: average slow frames → lower internal resolution, bail to SVG if hopeless
        if (!rm && frames > 3 && typeof window.__v3at !== 'number') { if (dt > 26) slow++; else slow = Math.max(0, slow - 1); if (slow > 6) { slow = 0; if (scale > .42) { scale *= .78; fit(); } else if (tNow < 1.2) { finish(false); return; } } }
        frames++;
        uniforms(tNow); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!rm) {
          for (let i = 0; i < 8; i++) cue('b' + i, .9 + i * .17, () => sfx.bolt && sfx.bolt(i));
          cue('tum', 2.0, () => sfx.tumbler && sfx.tumbler());
          cue('scan', 3.0, () => { el.classList.add('bio'); sfx.scan && sfx.scan(); });
          cue('ok', 3.92, () => { el.classList.add('ok'); idEl.textContent = 'CLEARANCE VERIFIED'; });
          cue('hiss', 4.1, () => sfx.hiss && sfx.hiss());
          cue('open', 4.6, () => sfx.open && sfx.open());
          cue('out', 6.6, () => el.classList.add('out'));
          if (tNow >= D) { finish(true); return; }
          raf = requestAnimationFrame(frame);
        }
      }
      function finish(ok) {
        if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', fit);
        el.classList.add('gone');
        setTimeout(() => { try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} el.remove(); }, ok === false ? 0 : 520);
        resolve(ok !== false);
      }
      el.querySelector('.v3-skip').addEventListener('click', () => finish(true));
      if (rm) { el.classList.add('bio', 'ok'); idEl.textContent = 'CLEARANCE VERIFIED'; requestAnimationFrame(frame); setTimeout(() => finish(true), 1100); }
      else raf = requestAnimationFrame(frame);
    });
  }

  const css = `.v3-door{position:fixed;inset:0;z-index:5;background:#030405;overflow:hidden;transition:opacity .5s ease}
.v3-door canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.v3-door.gone{opacity:0;pointer-events:none}
.v3-id{position:absolute;left:50%;bottom:calc(12% + env(safe-area-inset-bottom));transform:translateX(-50%);text-align:center;font:700 12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.32em;color:#9dffd0;opacity:0;transition:opacity .35s ease;text-shadow:0 0 14px rgba(60,255,160,.55)}
.v3-id b{display:block;font-size:15px;color:#e9fff4}
.v3-id span{display:block;color:#7cffc0}
.v3-door.bio .v3-id{opacity:1}
.v3-door.ok .v3-id span{color:#7dffc8}
.v3-door.out .v3-id{opacity:0}
.v3-skip{position:absolute;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));padding:9px 16px;border-radius:999px;border:1px solid rgba(200,210,220,.28);background:rgba(10,12,14,.55);color:#dfe6ec;font:600 11px/1 ui-monospace,monospace;letter-spacing:.18em;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.PSVaultDoor3D = { play };
})();
