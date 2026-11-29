/* PROJECT SIGNAL — OTHER EARTHS renderer. One WebGL1 canvas, two shaders:
   BAKE  — once per world: an equirectangular field (R height, G detail, B ridges, A cloud noise) from 3D fbm, seeded per world.
   MAIN  — every frame: ray–sphere planet lit by its own star (colour from Teff), scenario climate (ocean / ice / eyeball / dry /
           greenhouse), moving clouds, star-tinted atmosphere rim, ocean glints, crisp terminator, unlit night side (no cities),
           the host star at its true angular size with corona and flares, sibling planets as phased discs at their real angular
           sizes, and a SURFACE mode: standing on the world, looking at its sky.
   API: OEGL.create(canvas) → { setWorld(w, scen), setView(v), setMode(m, o), pick(x, y), render(t), resize(), quality, dispose() } */
(() => {
  'use strict';
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const NOISE = `
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
  const BAKE = `precision highp float;uniform vec2 R;uniform float SEED;${NOISE}
  void main(){vec2 uv=gl_FragCoord.xy/R;float lon=(uv.x-.5)*6.2831853,lat=(uv.y-.5)*3.1415927;
    vec3 n=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));vec3 q=n+SEED;
    float c=fbm(q*1.6,4);float h=fbm(q*2.2+c*.9,7);
    float d=fbm(q*9.,4);float rid=1.-abs(fbm(q*4.5+2.,5)*2.-1.);
    float cl=fbm(n*3.1+SEED*1.3+fbm(n*1.3+5.,3)*1.6,6);
    gl_FragColor=vec4(h,d,rid,cl);}`;
  const MAIN = `precision highp float;
  uniform vec2 R;uniform float T;uniform sampler2D TX;
  uniform vec3 CP;uniform mat3 CM;uniform float FOV;uniform int MODE;
  uniform vec3 L;uniform vec3 SC;uniform float SANG;uniform float FLARE;uniform float SPIN;uniform float LOCK;
  uniform vec3 OCD,OCS,LND,LNH,ICE,CLC,ATC;uniform float SEA,ICET,EYE,CLOUD,ATM,AIR,GREEN,DRY;
  uniform vec4 SIB[7];uniform vec3 SIBC;uniform int NSIB;uniform vec4 HI;uniform float EXPO;uniform vec3 ALPHA;
  uniform float ELEV;uniform float AZ;
  const float PI=3.14159265;
  ${NOISE}
  vec4 tex(vec3 n){float lon=atan(n.z,n.x),lat=asin(clamp(n.y,-1.,1.));return texture2D(TX,vec2(lon/(2.*PI)+.5,lat/PI+.5));}
  vec3 rotY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
  vec3 stars(vec3 d){vec3 c=vec3(0.);vec3 q=d*220.;vec3 i=floor(q);float h=h3(i);if(h>.985){vec3 f=fract(q)-.5;float s=smoothstep(.12,0.,length(f));c+=s*mix(vec3(.8,.85,1.),vec3(1.,.85,.7),h3(i+3.))*(h-.985)*60.;}
    float mw=pow(max(0.,1.-abs(dot(d,normalize(vec3(.3,.9,.2))))),6.);c+=vec3(.05,.055,.08)*mw*(.6+.8*fbm(d*6.,4));return c;}
  vec3 starDisc(vec3 d,vec3 l,float ang){float c=dot(d,l),a=acos(clamp(c,-1.,1.));float disc=smoothstep(ang*1.02,ang*.96,a);
    float limb=disc*(.55+.45*sqrt(max(0.,1.-pow(a/ang,2.))));float cor=exp(-(a-ang)/(ang*1.6+.004))*step(ang,a)*.55+exp(-a/(ang*7.+.02))*.25;
    return SC*(limb*4.+cor*(1.+FLARE*3.));}
  // climate: what covers the ground at normal n (planet frame), given starlight s=dot(n,L)
  vec3 ground(vec3 n,vec3 ln,out float wet,out float icy){
    vec4 t=tex(n);float h=t.r*.85+t.g*.15;float s=dot(n,ln);
    float sea=SEA+.03*sin(T*.05);float land=smoothstep(sea,sea+.02,h);
    float cold=EYE>.5?smoothstep(ICET,ICET-.16,s+(t.g-.5)*.2+(h-.5)*.25):0.;
    if(EYE<.5)cold=smoothstep(ICET-.1,ICET+.04,abs(n.y)+(t.g-.5)*.22+(h-.5)*.18)*(1.-DRY);
    icy=clamp(cold+GREEN*0.-0.,0.,1.);
    vec3 o=mix(OCD,OCS,smoothstep(sea-.12,sea,h));
    float fine=n3(n*60.)*.5+n3(n*130.)*.5;
    vec3 l=mix(LND,LNH,smoothstep(sea,sea+.3,h))*(.8+.4*t.b)*(.8+.3*t.g+.2*fine);
    vec3 c=mix(o,l,land);wet=(1.-land)*(1.-icy);
    c=mix(c,ICE*(.9+.1*t.g),icy);return c;}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 rd=normalize(CM*vec3(uv*FOV,1.));vec3 ro=CP;vec3 col=vec3(0.);
    vec3 ln=normalize(L);
    if(MODE==0){
      col=stars(rd)*(1.-.0)+starDisc(rd,ln,SANG);
      if(ALPHA.z>0.)col+=vec3(1.,.95,.85)*smoothstep(.0035,.0,acos(clamp(dot(rd,normalize(ALPHA)),-1.,1.)))*ALPHA.z;
      for(int i=0;i<7;i++){if(i>=NSIB)break;vec3 sd=normalize(SIB[i].xyz);float a=acos(clamp(dot(rd,sd),-1.,1.));float r=max(SIB[i].w,.0012);
        if(a<r*1.3){float k=smoothstep(r,r*.85,a);vec3 pn=normalize(rd-sd*cos(a))*a/r;vec3 nn=normalize(-sd+pn*.9);float lit=max(0.,dot(nn,ln));col=mix(col,SIBC*(.03+lit),k);}}
      // planet
      float b=dot(ro,rd),c=dot(ro,ro)-1.,h=b*b-c;float atmR=1.+.03*ATM+.006;float ca=dot(ro,ro)-atmR*atmR,ha=b*b-ca;
      if(ha>0.&&ATM>0.&&AIR<.5){ // atmosphere shell (rim glow, tinted by the star)
        float tmid=-b;vec3 pm=ro+rd*max(tmid,0.);float alt=length(pm);float dens=exp(-max(0.,alt-1.)/(.006+.008*ATM))*step(0.,tmid)*step(0.,-h+.0)+0.;
        dens=exp(-max(0.,alt-1.)/(.006+.008*ATM))*step(0.,tmid);
        float lit=smoothstep(-.08,.4,dot(normalize(pm),ln));float fw=pow(max(0.,dot(rd,ln)),8.);
        col+=ATC*mix(SC,vec3(1.),.4)*dens*lit*(.5+1.4*fw)*ATM*.75;}
      if(h>0.){
        float t=-b-sqrt(h);vec3 p=ro+rd*t;vec3 n=normalize(p);vec3 pn=LOCK>.5?n:rotY(n,SPIN);vec3 lp=LOCK>.5?ln:rotY(ln,SPIN);
        float wet,icy;vec3 alb=ground(pn,lp,wet,icy);
        float dl=dot(n,ln);float term=smoothstep(-.03,.08,dl);float diff=max(0.,dl);
        vec3 lightc=mix(SC,vec3(dot(SC,vec3(.3,.5,.2))*1.25),.42)*(1.+FLARE*.8); // eye partly adapts to the star's colour
        vec3 c2=alb*lightc*(diff*.95+.04*term)+alb*.003;
        // ocean glint
        vec3 hv=normalize(ln-rd);float sp=pow(max(0.,dot(n,hv)),90.)*wet*term;c2+=lightc*sp*1.6;
        // clouds: drift, thicker toward the substellar point on locked worlds
        if(CLOUD>0.&&AIR<.5){vec3 cn=rotY(pn,T*.012);float cv=tex(cn).a*.6+tex(rotY(pn,-T*.008+1.3)).a*.4+(n3(cn*28.+T*.02)-.5)*.07+(n3(cn*70.)-.5)*.03;
          float conv=LOCK>.5?smoothstep(.55,1.,dot(pn,lp))*.16:0.;float lo=.62-CLOUD*.07-conv;float cm=smoothstep(lo,lo+.13,cv);float thick=smoothstep(lo,lo+.3,cv);
          vec3 cc=CLC*lightc*(diff*(.62+.38*thick)+.04)*term*(.78+.22*thick)+CLC*.002;c2=mix(c2,cc,cm*(.55+.35*thick));}
        // atmospheric haze toward the limb + red-shifted twilight band
        if(AIR<.5){float mu=max(0.,dot(n,-rd));float haze=pow(1.-mu,4.)*ATM;c2=mix(c2,ATC*lightc*smoothstep(-.1,.4,dl),haze*.42);
          float band=exp(-pow(dl/.05,2.))*ATM;c2+=vec3(1.,.45,.2)*SC*band*.035;}
        // tap highlight: a ring pulse at the touched point
        if(HI.w>0.){float d=acos(clamp(dot(n,normalize(HI.xyz)),-1.,1.));float ph=HI.w;float ring=exp(-pow((d-.04-ph*.25)/.012,2.))*(1.-ph);c2+=vec3(.55,1.,.9)*ring*1.4+vec3(.3,.9,.8)*exp(-d*d/.002)*(1.-ph)*.4;}
        col=c2;
      }
    } else {
      // SURFACE: stand on the ground and look at the sky. Up = +y. Star at elevation ELEV, azimuth AZ.
      vec3 sd=normalize(vec3(cos(ELEV)*sin(AZ),sin(ELEV),cos(ELEV)*cos(AZ)));
      float up=rd.y;float sunUp=sd.y;
      float day=AIR>.5?0.:smoothstep(-.12,.18,sunUp);
      vec3 zen=mix(vec3(.004,.006,.012),ATC*mix(SC,vec3(.6,.7,1.),.5)*.32,day);vec3 hor=mix(vec3(.01,.012,.02),mix(ATC,vec3(1.,.55,.3),.55)*SC*.9,day*.9+smoothstep(-.15,.05,sunUp)*(1.-day)*.6);
      vec3 sky=mix(hor,zen,pow(max(up,0.),.45));
      float fs=pow(max(0.,dot(rd,sd)),6.)*(1.-AIR);sky+=SC*vec3(1.,.6,.35)*fs*.6*(1.-day*.5);
      col=sky+stars(rd)*(1.-day*.97);
      col+=starDisc(rd,sd,SANG)*(AIR>.5?1.:mix(.6,1.,day));
      if(ALPHA.z>0.){vec3 ad=normalize(vec3(.6,.35,-.72));col+=vec3(1.,.95,.85)*smoothstep(.004,.0,acos(clamp(dot(rd,ad),-1.,1.)))*ALPHA.z*(1.-day*.6);}
      for(int i=0;i<7;i++){if(i>=NSIB)break;vec3 dd=normalize(SIB[i].xyz);float a=acos(clamp(dot(rd,dd),-1.,1.));float r=max(SIB[i].w*1.2,.004);col+=SIBC*.25*exp(-a/(r*.9))*(1.-day*.5);
        if(a<r*1.2){float k=smoothstep(r,r*.9,a);vec3 pn=normalize(rd-dd*cos(a))*a/r;vec3 nn=normalize(-dd+pn*.9);float lit=max(0.,dot(nn,sd));col=mix(col,SIBC*1.6*(.03+lit),k*(1.-day*.2));}}
      // horizon: a dark ridge line with a rim of starlight
      float az=atan(rd.x,rd.z);float ridge=.02+.06*fbm(vec3(az*2.,0.,7.),5)+.02*fbm(vec3(az*9.,1.,3.),3);
      float g=smoothstep(ridge+.004,ridge-.004,up);float fl=mix(.5,fbm(vec3(rd.xz/max(.02,-rd.y)*1.5,2.),4),smoothstep(-.03,-.25,rd.y));vec3 gc=mix(mix(LND,LNH,fl),ICE,ICET<.3||EYE>.5&&ICET<0.?.8:0.)*(.05+.35*day)*mix(SC,vec3(1.),.4)*(.6+.4*fl);
      float rim=exp(-abs(up-ridge)*240.)*day*.25;col=mix(col,gc,g)+SC*rim*smoothstep(.0,.5,dot(normalize(vec3(rd.x,0.,rd.z)),normalize(vec3(sd.x,0.,sd.z))));
    }
    col*=EXPO;col=col/(1.+col*.85);col=pow(col,vec3(1./2.2));
    col+=(h3(vec3(gl_FragCoord.xy,T))-.5)/255.;
    gl_FragColor=vec4(col,1.);}`;

  /* blackbody → linear sRGB (approximation of the CIE colour of a Planck spectrum, Tanner Helland style, normalised) */
  function kelvin(t) { t /= 100; let r, g, b;
    if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307; }
    else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); b = 255; }
    const c = [r, g, b].map(v => Math.pow(Math.max(0, Math.min(255, v)) / 255, 2.2)); const m = Math.max(...c); return c.map(v => v / m); }

  // scenario palettes (albedo in linear light). Grounded in each scenario's description — they are visualisations, not images.
  const PAL = {
    eyeball: { OCD: [.006, .02, .05], OCS: [.02, .07, .12], LND: [.07, .06, .05], LNH: [.22, .2, .18], ICE: [.85, .9, .95], CLC: [.9, .9, .92], ATC: [.35, .55, 1], SEA: .52, ICET: .22, EYE: 1, CLOUD: .2, ATM: .8, AIR: 0, DRY: 0 },
    ocean: { OCD: [.005, .02, .06], OCS: [.02, .08, .14], LND: [.09, .07, .05], LNH: [.26, .22, .17], ICE: [.85, .9, .95], CLC: [.92, .92, .95], ATC: [.4, .6, 1], SEA: .55, ICET: .72, EYE: 0, CLOUD: .45, ATM: 1, AIR: 0, DRY: 0 },
    dry: { OCD: [.12, .08, .06], OCS: [.18, .12, .08], LND: [.16, .1, .07], LNH: [.42, .3, .22], ICE: [.7, .68, .66], CLC: [.8, .75, .7], ATC: [.7, .5, .35], SEA: .0, ICET: 1.1, EYE: 0, CLOUD: 0, ATM: .15, AIR: 0, DRY: 1 },
    airless: { OCD: [.1, .1, .1], OCS: [.14, .13, .12], LND: [.12, .11, .1], LNH: [.34, .32, .3], ICE: [.6, .6, .6], CLC: [0, 0, 0], ATC: [0, 0, 0], SEA: .0, ICET: 1.1, EYE: 0, CLOUD: 0, ATM: 0, AIR: 1, DRY: 1 },
    frozen: { OCD: [.4, .5, .6], OCS: [.5, .6, .7], LND: [.3, .3, .32], LNH: [.6, .62, .65], ICE: [.88, .92, .97], CLC: [.9, .9, .92], ATC: [.45, .6, .95], SEA: .3, ICET: .0, EYE: 0, CLOUD: .25, ATM: .5, AIR: 0, DRY: 0 },
    snowball: { OCD: [.4, .5, .6], OCS: [.5, .6, .7], LND: [.4, .42, .45], LNH: [.75, .78, .82], ICE: [.9, .94, .98], CLC: [.92, .92, .94], ATC: [.5, .65, 1], SEA: .4, ICET: -2, EYE: 1, CLOUD: .3, ATM: .5, AIR: 0, DRY: 0 },
    greenhouse: { OCD: [.006, .02, .045], OCS: [.03, .07, .1], LND: [.1, .08, .06], LNH: [.3, .25, .2], ICE: [.85, .88, .9], CLC: [.95, .9, .82], ATC: [.85, .7, .5], SEA: .5, ICET: .82, EYE: 0, CLOUD: .8, ATM: 1.5, AIR: 0, DRY: 0 },
    rotating: { OCD: [.005, .02, .06], OCS: [.02, .08, .14], LND: [.08, .07, .05], LNH: [.27, .23, .18], ICE: [.86, .9, .95], CLC: [.92, .92, .95], ATC: [.42, .6, 1], SEA: .53, ICET: .68, EYE: 0, CLOUD: .55, ATM: 1, AIR: 0, DRY: 0 },
    ice: { OCD: [.35, .45, .55], OCS: [.45, .55, .65], LND: [.35, .36, .38], LNH: [.7, .72, .75], ICE: [.88, .92, .97], CLC: [.9, .9, .92], ATC: [.45, .62, 1], SEA: .35, ICET: .15, EYE: 0, CLOUD: .3, ATM: .7, AIR: 0, DRY: 0 },
  };

  function create(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('no webgl');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pBake = prog(BAKE), pMain = prog(MAIN), U = {};
    gl.useProgram(pMain); ['R', 'T', 'TX', 'CP', 'CM', 'FOV', 'MODE', 'L', 'SC', 'SANG', 'FLARE', 'SPIN', 'LOCK', 'OCD', 'OCS', 'LND', 'LNH', 'ICE', 'CLC', 'ATC', 'SEA', 'ICET', 'EYE', 'CLOUD', 'ATM', 'AIR', 'GREEN', 'DRY', 'SIB', 'SIBC', 'NSIB', 'HI', 'EXPO', 'ALPHA', 'ELEV', 'AZ'].forEach(k => U[k] = gl.getUniformLocation(pMain, k));
    const TW = 1024, TH = 512; let tex = null, fb = null;
    function bake(seed) {
      if (!tex) { tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, TW, TH); gl.useProgram(pBake); gl.uniform2f(gl.getUniformLocation(pBake, 'R'), TW, TH); gl.uniform1f(gl.getUniformLocation(pBake, 'SEED'), seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(pMain); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.TX, 0);
    }
    const st = { w: null, pal: PAL.ocean, view: { yaw: 0.2, pitch: 0.22, dist: 4.4 }, mode: 0, hi: null, flare: 0, flareNext: 0, quality: 1, elev: 0.06, az: 0, sib: [], star: [1, 1, 1], expo: 1.4 };
    let W = 1, H = 1, cam = null;
    function resize() { const d = Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.25 : 1.5) * st.quality; W = Math.max(1, Math.round(canvas.clientWidth * d)); H = Math.max(1, Math.round(canvas.clientHeight * d)); canvas.width = W; canvas.height = H; }
    function setWorld(w, scen) {
      st.w = w; st.scen = scen || w.scen[0].id; st.pal = PAL[st.scen] || PAL.ocean; st.star = kelvin(w.teff);
      st.lock = w.tidal.v === 'very likely' || w.tidal.v === 'likely' ? 1 : 0; st.active = w.flare.v >= 0.7;
      let seed = 0; for (const ch of w.id) seed = (seed * 31 + ch.charCodeAt(0)) % 997; bake(seed / 37);
      st.sang = Math.max(w.starAngle * Math.PI / 180 / 2, 0.0012); // angular radius (radians)
      st.expo = 1.15 / Math.pow(Math.max(0.25, w.S), 0.35);       // dimmer starlight is shown a little brighter, as an eye would adapt
    }
    function setView(v) { Object.assign(st.view, v); }
    function setMode(m, o = {}) { st.mode = m === 'surface' ? 1 : 0; if (o.elev != null) st.elev = o.elev; if (o.az != null) st.az = o.az; }
    function camera() { const { yaw, pitch, dist } = st.view; const cp = [Math.cos(pitch) * Math.sin(yaw) * dist, Math.sin(pitch) * dist, Math.cos(pitch) * Math.cos(yaw) * dist];
      const f = cp.map(v => -v / dist), up = [0, 1, 0]; let r = [up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
      const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; return { cp, f, r: r.map(v => -v), u }; }
    function surfaceCam() { const { yaw, pitch } = st.view; const f = [Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw)];
      let r = [f[2], 0, -f[0]]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl); const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; return { cp: [0, 0, 0], f, r: r.map(v => -v), u }; }
    // siblings: directions and angular radii from this planet, on circular coplanar orbits at true relative distances
    function siblings(t) {
      const w = st.w; const me = w.sibs.find(s => s.self); const out = [];
      const ang = (s, tt) => 2 * Math.PI * tt / (s.P * 86400) * 2000; // sped up so motion is visible (x2000)
      const pm = [Math.cos(ang(me, t)) * me.a, 0, Math.sin(ang(me, t)) * me.a];
      for (const s of w.sibs) { if (s.self || !s.R) continue; const ps = [Math.cos(ang(s, t) + s.a * 9) * s.a, 0, Math.sin(ang(s, t) + s.a * 9) * s.a];
        const d = ps.map((v, i) => v - pm[i]), dl = Math.hypot(...d); const rad = s.R * 6371 / (dl * 1.496e8);
        const dir = d.map(v => v / dl); out.push([dir[0], dir[1] + 0.02, dir[2], rad]); }
      // star direction from the planet (towards the origin)
      const sd = pm.map(v => -v / me.a);
      return { out: out.slice(0, 7), sd };
    }
    let flareT = 0;
    function render(t) {
      if (!st.w) return; const now = t / 1000;
      gl.viewport(0, 0, W, H); gl.useProgram(pMain);
      // a fixed lighting geometry in the planet frame (the substellar point stays put on locked worlds); siblings orbit around
      const sib = siblings(now);
      const L = [0.86, 0.12, 0.5]; // star direction in the orbit view
      const c = st.mode ? surfaceCam() : camera();
      gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, now); gl.uniform3fv(U.CP, c.cp);
      gl.uniformMatrix3fv(U.CM, false, [...c.r, ...c.u, ...c.f]); gl.uniform1f(U.FOV, st.mode ? 1.05 : 0.62); gl.uniform1i(U.MODE, st.mode);
      // rotate sibling directions into the same frame as L (L is the star; the orbit plane contains it)
      const rotTo = v => { const a = Math.atan2(L[2], L[0]) - Math.atan2(sib.sd[2], sib.sd[0]); const ca = Math.cos(a), sa = Math.sin(a); return [ca * v[0] - sa * v[2], v[1], sa * v[0] + ca * v[2]]; };
      const S = sib.out.map(v => { const d = rotTo(v); return [...d, v[3]]; });
      if (st.mode) { // in the surface view the sky is drawn around the observer: star at ELEV/AZ, siblings near the ecliptic
        const sdv = [Math.cos(st.elev) * Math.sin(st.az), Math.sin(st.elev), Math.cos(st.elev) * Math.cos(st.az)];
        S.forEach((s, i) => { let a = Math.atan2(s[2], s[0]) - Math.atan2(L[2], L[0]); a = Math.atan2(Math.sin(a), Math.cos(a)); const ea = st.az + (a >= 0 ? 1 : -1) * (0.1 + Math.min(Math.abs(a), Math.PI) * 0.1); const el = st.elev + 0.1 + i * 0.05; s[0] = Math.sin(ea) * Math.cos(el); s[2] = Math.cos(ea) * Math.cos(el); s[1] = Math.sin(el); }); // simplified: siblings arc across this part of the sky
        gl.uniform1f(U.ELEV, st.elev); gl.uniform1f(U.AZ, st.az); }
      const flat = new Float32Array(28); S.forEach((s, i) => flat.set(s, i * 4)); gl.uniform4fv(U.SIB, flat); gl.uniform1i(U.NSIB, S.length); gl.uniform3fv(U.SIBC, [0.55, 0.5, 0.48]);
      gl.uniform3fv(U.L, L); gl.uniform3fv(U.SC, st.star); gl.uniform1f(U.SANG, st.sang);
      // flares: active stars brighten briefly now and then
      if (st.active) { if (now > st.flareNext) { flareT = now; st.flareNext = now + 9 + Math.random() * 14; } const k = now - flareT; st.flare = k < 2.5 ? Math.exp(-k * 2.2) * (k < .12 ? k / .12 : 1) : 0; } else st.flare = 0;
      gl.uniform1f(U.FLARE, st.flare); gl.uniform1f(U.SPIN, st.lock ? 0 : now * 0.05); gl.uniform1f(U.LOCK, st.lock);
      const p = st.pal; ['OCD', 'OCS', 'LND', 'LNH', 'ICE', 'CLC', 'ATC'].forEach(k => gl.uniform3fv(U[k], p[k])); ['SEA', 'ICET', 'EYE', 'CLOUD', 'ATM', 'AIR', 'DRY'].forEach(k => gl.uniform1f(U[k], p[k])); gl.uniform1f(U.GREEN, 0);
      const hi = st.hi; if (hi) { const k = (performance.now() - hi.t0) / 1600; if (k > 1) st.hi = null; gl.uniform4f(U.HI, hi.n[0], hi.n[1], hi.n[2], Math.min(1, k)); } else gl.uniform4f(U.HI, 0, 0, 0, 0);
      gl.uniform1f(U.EXPO, st.expo); gl.uniform3fv(U.ALPHA, st.w.sky && st.w.sky.alpha ? [-0.4, 0.3, 0.9] : [0, 0, 0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // what did the user tap? ray–sphere on the CPU, classified by the same climate geometry as the shader
    function pick(x, y) {
      if (st.mode) return null; const c = camera(); const ux = (x * W - 0.5 * W) / H, uy = ((1 - y) * H - 0.5 * H) / H, fov = 0.62;
      const d0 = [c.r[0] * ux * fov + c.u[0] * uy * fov + c.f[0], c.r[1] * ux * fov + c.u[1] * uy * fov + c.f[1], c.r[2] * ux * fov + c.u[2] * uy * fov + c.f[2]]; const dl = Math.hypot(...d0); const rd = d0.map(v => v / dl);
      const b = c.cp[0] * rd[0] + c.cp[1] * rd[1] + c.cp[2] * rd[2], cc = c.cp[0] ** 2 + c.cp[1] ** 2 + c.cp[2] ** 2 - 1, h = b * b - cc; if (h < 0) return null;
      const t = -b - Math.sqrt(h), n = c.cp.map((v, i) => v + rd[i] * t); const L = [0.86, 0.12, 0.5], ll = Math.hypot(...L); const s = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / ll;
      st.hi = { n, t0: performance.now() };
      const p = st.pal, lockd = st.lock;
      let region;
      if (s < -0.08) region = { k: 'night', name: lockd ? 'Permanent night side' : 'Night side', d: lockd ? 'The star never rises here. Without heat carried by air or ocean, this would be the coldest place on the planet.' : 'Night, until the planet turns.' };
      else if (s < 0.1) region = { k: 'twilight', name: lockd ? 'The twilight band' : 'The terminator', d: lockd ? 'The star sits forever on the horizon. Some scientists think this ring of eternal dusk could be the most comfortable place for life.' : 'Dawn or dusk, sliding across the surface as the world spins.' };
      else if (s > 0.85) region = { k: 'substellar', name: 'Under the star', d: p.EYE && !p.DRY ? 'The substellar point: the star stands straight overhead, forever. In eyeball climates, this is where liquid water would gather.' : 'The star stands straight overhead — the warmest place on the planet.' };
      else region = { k: 'day', name: 'Day side', d: p.AIR ? 'Bare rock in endless daylight.' : 'Lit by the star — in these models, the side where any surface water would be liquid.' };
      return region;
    }
    function dispose() { try { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); gl.deleteBuffer(buf); gl.deleteProgram(pBake); gl.deleteProgram(pMain); const e = gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); } catch {} }
    resize();
    return { setWorld, setView, setMode, pick, render, resize, dispose, kelvin, get view() { return st.view; }, get mode() { return st.mode; }, set quality(q) { st.quality = q; resize(); }, get quality() { return st.quality; }, setScenario(s) { st.scen = s; st.pal = PAL[s] || st.pal; } };
  }
  window.OEGL = { create, kelvin };
})();
