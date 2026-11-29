/* PROJECT SIGNAL — OTHER EARTHS renderer ("TECHNICOLOR"). One WebGL1 canvas.
   Art direction: space opera. Each world has its own palette, signature feature, night look and nebula backdrop (LOOK below),
   seeded by its science (star colour from Teff, tidal locking, likely surface) but led by beauty. The render label says so.
   BAKE   — once per world: 2048×1024 surface fields (R height, G detail, B ridges, A clouds), mipmapped.
   BAKEBG — once per world: 1024×512 nebula backdrop tinted to the world's palette and star.
   MAIN   — every frame: analytic anti-aliased planet, bump-lit terrain, layered moving clouds with soft shadows, crisp sun glint,
            a jewel-toned night side (blue-violet starlight, sibling fill, aurora curtains, warm twilight band, rim glow, speculative
            night glow), off-screen star light leak, bloom, ACES tone map and per-world colour grade. SURFACE mode: stand on the world.
   API: OEGL.create(canvas) → { setWorld(w), setView(v), setMode(m, o), pick(x, y), render(t), resize(), quality, setBloom(k), dispose() }
        OEGL.look(id) → palette metadata for the deck (names, swatches, streak colours). */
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
    float c=fbm(q*1.5,4);float h=fbm(q*2.1+c*1.1,8);
    float d=fbm(q*11.,5);float rid=1.-abs(fbm(q*4.2+2.,6)*2.-1.);
    float cl=fbm(n*3.+SEED*1.3+fbm(n*1.4+5.,3)*1.8,7);
    gl_FragColor=vec4(h,d,rid,cl);}`;
  const BAKEBG = `precision highp float;uniform vec2 R;uniform float SEED;uniform vec3 N1,N2,N3;${NOISE}
  void main(){vec2 uv=gl_FragCoord.xy/R;float lon=(uv.x-.5)*6.2831853,lat=(uv.y-.5)*3.1415927;
    vec3 d=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));vec3 q=d*2.2+SEED;
    vec3 w=vec3(fbm(q,4),fbm(q+4.1,4),fbm(q+8.3,4));float f=fbm(q*1.3+w*2.4,6);float g=fbm(q*2.6-w*1.7+3.,5);
    float band=exp(-pow(dot(d,normalize(vec3(.2,1.,.35)))/.42,2.));
    float neb=smoothstep(.48,.9,f)*(.35+.9*band);float dust=smoothstep(.5,.75,g);
    vec3 c=N1*neb*1.2+N2*smoothstep(.45,.9,g)*(.35+.8*band)*.9+N3*pow(smoothstep(.55,.95,f*g*1.9),2.)*1.4;
    c*=1.-dust*.55;c+=vec3(.012,.014,.022)*band;
    c=c*c*1.6;gl_FragColor=vec4(c*.42,1.);}`;
  const MAIN = `precision highp float;
  uniform vec2 R;uniform float T;uniform sampler2D TX;uniform sampler2D BG;
  uniform vec3 CP;uniform mat3 CM;uniform float FOV;uniform int MODE;
  uniform vec3 L;uniform vec3 SC;uniform float SANG;uniform float FLARE;uniform float SPIN;uniform float LOCK;
  uniform vec3 OCD,OCS,LND,LNH,VEG,ICE,CLC,ATC,NGT,AUR,GLW,SIBC,GRD;
  uniform float SEA,ICET,EYE,EYEN,CLOUD,ATM,VEGA,AURA,GLOWA,SAT,SIBS;uniform int FEAT;
  uniform vec4 SIB[7];uniform int NSIB;uniform vec4 HI;uniform float EXPO,BLOOM;uniform vec3 ALPHA;
  uniform float ELEV;uniform float AZ;uniform float GSEA,GICE;
  const float PI=3.14159265;
  ${NOISE}
  vec4 tex(vec3 n){float lon=atan(n.z,n.x),lat=asin(clamp(n.y,-1.,1.));return texture2D(TX,vec2(lon/(2.*PI)+.5,lat/PI+.5));}
  vec3 bgs(vec3 d){float lon=atan(d.z,d.x),lat=asin(clamp(d.y,-1.,1.));return texture2D(BG,vec2(lon/(2.*PI)+.5,lat/PI+.5)).rgb;}
  vec3 rotY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
  vec3 stars(vec3 d){vec3 c=vec3(0.);vec3 q=d*260.;vec3 i=floor(q);float h=h3(i);if(h>.982){vec3 f=fract(q)-.5;float s=smoothstep(.16,0.,length(f));c+=s*mix(vec3(.75,.85,1.),vec3(1.,.82,.65),h3(i+3.))*(h-.982)*70.;}
    vec3 q2=d*90.;vec3 i2=floor(q2);float h2=h3(i2+11.);if(h2>.993){vec3 f=fract(q2)-.5;float s=smoothstep(.1,0.,length(f));c+=s*vec3(1.)*(h2-.993)*260.;}
    return c;}
  vec3 starDisc(vec3 d,vec3 l,float ang){float c=dot(d,l),a=acos(clamp(c,-1.,1.));float disc=smoothstep(ang*1.03,ang*.97,a);
    float limb=disc*(.55+.45*sqrt(max(0.,1.-pow(a/ang,2.))));float cor=exp(-(a-ang)/(ang*1.8+.006))*step(ang,a)*.7+exp(-a/(ang*5.+.012))*.18;
    return SC*(limb*5.+cor*(1.+FLARE*3.+BLOOM*2.));}
  // the signature cloud systems
  float spiral(vec3 n,vec3 c,float rad,float arms,float tw,float spd){float d=acos(clamp(dot(n,c),-1.,1.));if(d>rad)return 0.;
    vec3 tx=normalize(cross(c,vec3(0.,1.,.001)));vec3 ty=cross(c,tx);float a=atan(dot(n,ty),dot(n,tx));float r=d/rad;
    float s=.5+.5*sin(arms*a+tw*log(r+.03)-T*spd);float arm=smoothstep(.35,.85,s)*smoothstep(1.,.35,r);
    return clamp(arm+smoothstep(.22,.06,r)*.9-smoothstep(.05,.0,r)*1.2,0.,1.);}
  float crack(vec3 p){vec3 i=floor(p),f=fract(p);float d1=8.,d2=8.;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z));vec3 o=vec3(h3(i+g),h3(i+g+7.1),h3(i+g+13.7));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
    return d2-d1;}
  float cloudAt(vec3 pn,vec3 lp){
    vec3 cn=rotY(pn,T*.014);float cv=tex(cn).a*.62+tex(rotY(pn,-T*.009+1.3)).a*.38;
    float c=smoothstep(.6-CLOUD*.12,.74-CLOUD*.1,cv);
    if(FEAT==10){float bands=.5+.5*sin(pn.y*16.+fbm(pn*3.,3)*3.);c=max(c*(.55+.7*bands),0.);
      c=max(c,spiral(pn,normalize(vec3(.6,.45,.66)),.55,2.,5.,.25));c=max(c,spiral(pn,normalize(vec3(-.7,-.3,.65)),.42,2.,5.5,.3));c=max(c,spiral(pn,normalize(vec3(-.2,.25,-.95)),.35,2.,6.,.35));}
    if(FEAT==2)c=max(c*.7,spiral(pn,lp,.95,2.,4.2,.12));
    return clamp(c,0.,1.);}
  // what covers the ground: albedo, wet (ocean), icy, glow (speculative night features)
  vec3 ground(vec3 pn,vec3 lp,vec4 t,out float wet,out float icy,out float glow,out float sea){
    float h=t.r*.82+t.g*.18;float s=dot(pn,lp);float fine=n3(pn*90.)*.5+n3(pn*210.)*.5;
    float sl=SEA;if(FEAT==6)sl=-1.;
    float land=smoothstep(sl,sl+.012,h);
    float cold;
    if(EYE>.5){float big=fbm(pn*2.3+7.,4)-.5;float edge=ICET+(FEAT==6?(t.g-.5)*.02:(t.g-.5)*EYEN*.9+(h-.5)*EYEN*1.4+big*EYEN*1.6);cold=smoothstep(edge-.01,edge-.05,s);
      if(FEAT!=6){float floe=smoothstep(.55,.62,fbm(pn*9.+3.,4))*smoothstep(edge+.25,edge,s)*smoothstep(edge-.12,edge,s);cold=max(cold,floe);}}
    else cold=smoothstep(ICET-.06,ICET+.03,abs(pn.y)+(t.g-.5)*.18+(h-.5)*.15);
    if(FEAT==6)land=0.;
    vec3 o=mix(OCD,OCS,smoothstep(sl-.14,sl,h));
    if(FEAT==6){float r=s;o=mix(OCD,OCS,smoothstep(ICET+.2,ICET+.01,r));o=mix(o,OCS*1.25,exp(-pow((r-ICET-.07)/.012,2.))*.6+exp(-pow((r-ICET-.16)/.01,2.))*.35);}
    float hl=smoothstep(sl,sl+.32,h);
    vec3 lc=mix(LND,LNH,hl)*(.82+.36*t.b)*(.8+.28*t.g+.18*fine);
    if(VEGA>0.){float v=VEGA*smoothstep(.55,.0,hl)*smoothstep(.3,.65,t.g+fine*.3)*(1.-cold);lc=mix(lc,VEG*(.75+.5*fine),v);}
    glow=0.;sea=1.-land;
    if(FEAT==8){float basin=smoothstep(.06,.0,abs(h-sl-.05)+(t.g-.5)*.05);lc=mix(lc,vec3(1.,.93,.94),basin*.85);
      float lake=smoothstep(.43,.36,t.g+(h-sl)*1.2+fine*.05)*land;lc=mix(lc,OCS*1.15,lake);sea=max(sea,lake);glow=lake;}
    if(FEAT==3){float can=smoothstep(.93,.99,t.b)*land;lc=mix(lc,LND*.35,can);glow=can;}
    vec3 c=mix(o,lc,land);wet=sea*(1.-cold);
    vec3 ic=ICE*(.72+.3*t.g+.1*fine)*(1.-.22*smoothstep(.55,.95,t.b))*mix(vec3(1.),vec3(.82,.9,1.05),smoothstep(.4,.7,fbm(pn*5.,3)));
    if(FEAT==5){float k=crack(pn*14.);float ln=smoothstep(.07,.0,k);ic=mix(ic,GLW*1.3,ln*.55);glow=max(glow,ln*cold);}
    if(FEAT==6)ic*=1.-.18*smoothstep(.9,.99,t.b);
    if(FEAT==1)ic=mix(ic,ICE*.7,smoothstep(.6,.9,t.b)*.5);
    icy=cold;c=mix(c,ic,cold);
    if(FEAT==4||FEAT==7||FEAT==9){float coast=exp(-pow((h-sl-.004)/.008,2.));glow=max(glow,coast*(1.-cold));}
    return c;}
  vec3 grade(vec3 c){c*=EXPO*(1.+BLOOM*.6);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,SAT);c=max(c,0.);
    c=c*mix(vec3(1.),GRD,.35)+NGT*.025*(1.-l);return pow(clamp(c,0.,1.),vec3(1./2.2));}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 rd=normalize(CM*vec3(uv*FOV,1.));vec3 ro=CP;vec3 col=vec3(0.);
    vec3 ln=normalize(L);vec3 lightc=mix(SC,vec3(1.),.55)*(1.+FLARE*.7);
    if(MODE==0){
      col=bgs(rd)*(1.+BLOOM)+stars(rd)+starDisc(rd,ln,SANG);
      if(ALPHA.z>0.)col+=vec3(1.,.95,.85)*smoothstep(.0035,.0,acos(clamp(dot(rd,normalize(ALPHA)),-1.,1.)))*ALPHA.z;
      // light leak from the star when it sits behind or beside the camera
      vec3 lc=vec3(dot(ln,CM[0]),dot(ln,CM[1]),dot(ln,CM[2]));vec2 sp=lc.xy/max(abs(lc.z),.15)/FOV;
      float leak=pow(max(0.,dot(normalize(uv+1e-4),normalize(sp+1e-4))),3.)*smoothstep(.15,.95,length(uv))*smoothstep(-.6,.6,-lc.z+.3);
      col+=SC*leak*leak*(.1+BLOOM*.4);
      for(int i=0;i<7;i++){if(i>=NSIB)break;vec3 sd=normalize(SIB[i].xyz);float a=acos(clamp(dot(rd,sd),-1.,1.));float r=max(SIB[i].w*SIBS,.0015);
        col+=SIBC*.08*exp(-a/(r*1.4))*step(r,a);
        if(a<r*1.05){float k=smoothstep(r,r*.96,a);vec3 pn=normalize(rd-sd*cos(a))*a/r;vec3 nn=normalize(-sd+pn*.95);float lit=max(0.,dot(nn,ln));
          vec3 sc=mix(SIBC,vec3(.75,.65,.55)+.25*h3(vec3(float(i))),.45)*(.9+.2*n3(nn*9.+float(i)));col=mix(col,sc*(.04+lit*1.1)+NGT*.03,k);}}
      // planet, with an analytic anti-aliased edge
      float b=dot(ro,rd);float c=dot(ro,ro)-1.;float perp=sqrt(max(0.,dot(ro,ro)-b*b));float px=FOV/R.y*max(-b,.5)*1.2;
      float cov=clamp((1.-perp)/px+.5,0.,1.);
      // atmosphere halo outside the limb (lit side bright, night side violet) + aurora above the poles
      if(ATM>0.){float above=perp-1.;float hal=exp(-max(above,0.)/(.008+.009*ATM))*step(0.,-b);vec3 pm=normalize(ro+rd*(-b));float lit=smoothstep(-.35,.5,dot(pm,ln));
        col+=(ATC*lightc*lit*.8+NGT*.45*(1.-lit))*hal*ATM*.6*(1.+BLOOM);
        if(AURA>0.){float al=abs(pm.y);float band=smoothstep(.55,.7,al)*smoothstep(.98,.82,al);float cur=pow(n3(vec3(atan(pm.z,pm.x)*7.,T*.15,0.)),3.)*(.4+.6*pow(n3(vec3(atan(pm.z,pm.x)*60.,T*.4,3.)),2.));
          col+=AUR*band*cur*exp(-max(above,0.)/.045)*AURA*(1.+FLARE*4.)*(1.-lit*.8)*1.3*step(0.,-b);}}
      if(cov>0.){
        float h=max(b*b-c,0.);float t=-b-sqrt(h);vec3 p=ro+rd*t;vec3 n=normalize(p);
        vec3 pn=LOCK>.5?n:rotY(n,SPIN);vec3 lp=LOCK>.5?ln:rotY(ln,SPIN);
        vec4 tx=tex(pn);float wet,icy,glw,sea;vec3 alb=ground(pn,lp,tx,wet,icy,glw,sea);
        // bump: terrain relief from the height field (land and ice only)
        vec3 ta=normalize(cross(vec3(0.,1.,0.),pn)+vec3(1e-4));vec3 tb=cross(pn,ta);float e=.0035;
        float h0=tx.r,ha=h0,hb=h0;float bk=(1.-wet)*(FEAT==6?.25:1.)*2.2;if(bk>.01){ha=tex(normalize(pn+ta*e)).r;hb=tex(normalize(pn+tb*e)).r;}
        vec3 bnp=normalize(pn-(ta*(ha-h0)+tb*(hb-h0))/e*bk*.012);vec3 nb=LOCK>.5?bnp:rotY(bnp,-SPIN);
        float dl=dot(nb,ln),dg=dot(n,ln);
        float day=smoothstep(-.06,.22,dg);float diff=max(0.,dl)*.9+max(0.,dg+.2)/1.2*.18;
        // cloud cover and its soft shadow on the ground
        float cl=0.,sh=0.;if(CLOUD>0.){cl=cloudAt(pn,lp);sh=smoothstep(.6-CLOUD*.12,.74-CLOUD*.1,tex(rotY(normalize(pn+lp*.025),T*.014)).a)*(FEAT==10||FEAT==2?max(.5,cl):1.);}
        vec3 dayc=alb*lightc*diff*(1.-sh*.45)+alb*ATC*.04*day;
        // crisp glint on water, sparkle on ice
        vec3 hv=normalize(ln-rd);float nh=max(0.,dot(n,hv));float fr=.04+.96*pow(1.-max(0.,dot(n,-rd)),5.);
        float gl=(pow(nh,1400.)*14.+pow(nh,260.)*.35+fr*.08)*wet;
        float spk=icy*step(.985,h3(floor(pn*900.)))*pow(nh,20.)*3.;if(FEAT==3)spk+=glw*step(.97,h3(floor(pn*700.)))*pow(nh,8.)*3.;
        dayc+=lightc*(gl+spk)*smoothstep(0.,.12,dg)*(1.-cl*.9);
        // night: jewel-toned starlight, sibling fill, speculative night glow, aurora
        vec3 fill=normalize(-ln+vec3(0.,.55,0.)+rd*.3);float fl=max(0.,dot(nb,fill));
        vec3 nightc=mix(alb,vec3(dot(alb,vec3(.33))),.3)*NGT*(.07+.42*fl)*(.6+.8*tx.g)+NGT*.006+alb*SIBC*.05*max(0.,dot(n,normalize(vec3(-ln.x,.4,-ln.z))));
        nightc*=1.-icy*.35;float flick=.75+.25*sin(T*1.7+n3(pn*30.)*12.);nightc+=GLW*glw*GLOWA*flick*1.2;
        if(AURA>0.&&day<.9){float al=abs(pn.y);float lon=atan(pn.z,pn.x);float wob=(n3(vec3(lon*3.,T*.1,1.))-.5)*.12;float band=smoothstep(.6,.72,al+wob)*smoothstep(.95,.8,al+wob);
          float cur=pow(n3(vec3(lon*7.,T*.15,0.)),3.)*(.35+.65*pow(n3(vec3(lon*70.,T*.4,2.)),2.));nightc+=AUR*band*cur*AURA*(1.+FLARE*4.)*1.4;}
        vec3 c2=mix(nightc,dayc,day);
        // clouds: lit tops, night-side moonless glow, lightning in storm worlds
        if(cl>0.){vec3 cc=CLC*lightc*(max(0.,dg)*.9+.12)*(.85+.15*tx.g);vec3 cn=CLC*NGT*.22*(.4+fl);
          if(FEAT==2||FEAT==10){float bolt=step(.996,h3(floor(pn*40.)+floor(T*6.)*17.))*(1.-day);cn+=GLW*bolt*2.;}
          c2=mix(c2,mix(cn,cc,day),cl*.92);}
        // warm twilight band along the terminator
        float tw=smoothstep(-.12,.03,dg)*smoothstep(.3,.02,dg);c2+=mix(mix(SC,vec3(1.,.5,.25),.55),ATC,.3)*alb*tw*.55*(.4+ATM)+mix(SC,vec3(1.,.5,.25),.5)*tw*tw*.035*ATM;
        // limb: atmosphere scattering on the day side, violet rim at night
        float mu=max(0.,dot(n,-rd));float rim=pow(1.-mu,3.2);
        c2=mix(c2,ATC*lightc*(.25+day),rim*.42*ATM*day)+NGT*rim*(1.-day)*.4*ATM;
        // tap highlight
        if(HI.w>0.){float d=acos(clamp(dot(n,normalize(HI.xyz)),-1.,1.));float ph=HI.w;float ring=exp(-pow((d-.04-ph*.25)/.012,2.))*(1.-ph);c2+=vec3(.55,1.,.9)*ring*1.4+vec3(.3,.9,.8)*exp(-d*d/.002)*(1.-ph)*.4;}
        col=mix(col,c2,cov);
      }
    } else {
      // SURFACE: stand on the world and look at its sky. Up = +y. Star at elevation ELEV, azimuth AZ.
      vec3 sd=normalize(vec3(cos(ELEV)*sin(AZ),sin(ELEV),cos(ELEV)*cos(AZ)));
      float up=rd.y;float day=smoothstep(-.14,.16,sd.y);float dusk=exp(-pow(sd.y/.14,2.));
      vec3 li=mix(SC,vec3(1.),.75);float tod=max(day,dusk*.8);
      vec3 zen=mix(NGT*.05,mix(ATC,NGT,.5)*.1*li,tod);vec3 hor=mix(NGT*.15,ATC*.32*li,tod);
      vec3 sky=mix(hor,zen,pow(max(up,0.),.55));
      float fs=pow(max(0.,dot(rd,sd)),6.);vec3 warm=mix(SC,vec3(1.,.55,.3),.45);sky+=mix(warm,ATC,.45)*fs*(.03+dusk*.3)*(1.-smoothstep(.15,.6,up)*.6)+warm*pow(max(0.,dot(rd,sd)),60.)*.3;
      sky=max(mix(vec3(dot(sky,vec3(.3,.5,.2))),sky,1.45),0.);
      col=sky+(stars(rd)+bgs(rd)*(2.6-AURA))*(1.-day*.96);
      if(AURA>0.){float lon=atan(rd.z,rd.x);float cur=pow(n3(vec3(lon*5.,T*.16,0.)),2.)*(.5+.5*n3(vec3(lon*40.,T*.5,1.)));float h2=smoothstep(.06,.25,up)*smoothstep(.75,.3,up)*(.6+.4*sin(lon*3.+T*.1));
        col+=AUR*cur*h2*AURA*AURA*(1.+FLARE*4.)*(1.-day*.9)*.8;}
      col+=starDisc(rd,sd,SANG)*mix(.6,1.,day);
      if(ALPHA.z>0.){vec3 ad=normalize(vec3(.6,.35,-.72));col+=vec3(1.,.95,.85)*smoothstep(.004,.0,acos(clamp(dot(rd,ad),-1.,1.)))*ALPHA.z*(1.-day*.6);}
      for(int i=0;i<7;i++){if(i>=NSIB)break;vec3 dd=normalize(SIB[i].xyz);float a=acos(clamp(dot(rd,dd),-1.,1.));float r=max(SIB[i].w*1.2*(FEAT==4?3.:1.),.004);col+=SIBC*.25*exp(-a/(r*.9))*(1.-day*.5);
        if(a<r){float k=smoothstep(r,r*.95,a);vec3 pn=normalize(rd-dd*cos(a))*a/r;vec3 nn=normalize(-dd+pn*.95);float lit=max(0.,dot(nn,sd));vec3 sc=mix(mix(SIBC,ATC,.35),vec3(.8,.7,.6),.3+.3*h3(vec3(float(i)*3.1)))*(.85+.3*n3(nn*7.+float(i)));col=mix(col,sc*(.16+lit*1.3)+NGT*.05,k*(1.-day*.15));}}
      float az=atan(rd.x,rd.z);float daz=atan(sin(az-AZ),cos(az-AZ));
      // per-world skyscape
      if(up>0.){vec2 q=rd.xz/(up+.06);float cw=0.;
        if(FEAT==2){float r=length(q);float an=atan(q.y,q.x);float sp=.5+.5*sin(2.*an+3.2*log(r+.05)-T*.08);cw=smoothstep(.45,.85,sp)*smoothstep(.15,1.2,r)*smoothstep(9.,2.,r)*(.6+.4*fbm(vec3(q*1.5,T*.02),4));}
        else if(FEAT==10){float tw=.07+.2*pow(n3(vec3(az*2.6,3.,1.)),2.);cw=smoothstep(tw,tw-.03,up)*smoothstep(.0,.02,up)*(.55+.45*fbm(vec3(az*14.,up*30.,T*.03),4));
          cw=max(cw,smoothstep(.55,.75,fbm(vec3(q.x*.5,q.y*3.,T*.01),4))*smoothstep(.25,.6,up));}
        else if(FEAT==8||FEAT==3){cw=0.;}
        else {cw=smoothstep(.62-CLOUD*.25,.82,fbm(vec3(q*.7+T*.01,2.),5))*smoothstep(.02,.25,up)*.85;}
        vec3 cc=mix(CLC*(.08+.55*tod)*mix(SC,vec3(1.),.6),NGT*.12,1.-tod)+warm*pow(max(0.,dot(rd,sd)),4.)*.35*tod;
        if(FEAT==2||FEAT==10){float bolt=step(.995,h3(vec3(floor(az*30.),floor(up*30.),floor(T*7.))))*(1.-day);cc+=GLW*bolt*1.5;}
        col=mix(col,cc,cw);}
      float ridge=GSEA>.5?.004:.02+.06*fbm(vec3(az*2.,0.,7.),5)+.02*fbm(vec3(az*9.,1.,3.),3);
      if(FEAT==3)ridge=.05+.38*smoothstep(.18,.75,abs(daz))*(.75+.25*fbm(vec3(az*6.,0.,2.),4))+.03*fbm(vec3(az*40.,0.,5.),3); // canyon walls, open toward the star
      if(FEAT==8)ridge=.012+.03*fbm(vec3(az*1.5,0.,4.),3);   // low dunes around a salt flat
      if(FEAT==6||FEAT==1&&GSEA<.5)ridge=.015+.05*pow(fbm(vec3(az*7.,0.,9.),4),2.)*2.;   // jagged pressure ridges
      float g=smoothstep(ridge+.003,ridge-.003,up);
      vec3 gc;
      if(GSEA>.5){ // sea to the horizon with a glitter path toward the star
        vec2 w=rd.xz/max(.015,-rd.y);vec3 wn=normalize(vec3((n3(vec3(w*3.,T*.4))-.5)*.25,1.,(n3(vec3(w*3.+5.,T*.4))-.5)*.25));
        vec3 rr=reflect(rd,wn);float fr=.03+.97*pow(1.-max(0.,-rd.y),5.);vec3 refl=mix(hor,zen,pow(max(rr.y,0.),.55));
        float glit=pow(max(0.,dot(rr,sd)),220.)*14.+pow(max(0.,dot(rr,sd)),24.)*.35;gc=mix(mix(OCD,OCS,.35)*li*(.08+.3*tod),refl,fr*.85)+warm*glit*(.3+tod);
        if(FEAT==1){float floe=smoothstep(.62,.66,fbm(vec3(w*.35,1.),4))*smoothstep(-.005,-.08,rd.y);gc=mix(gc,ICE*(li*(.06+.35*tod)+NGT*.2),floe);}
        if(FEAT==4){float reef=smoothstep(.6,.64,fbm(vec3(w*.25,4.),4))*smoothstep(-.01,-.15,rd.y);gc=mix(gc,mix(OCS,LNH,.5)*li*(.1+.4*tod),reef*.6);}
        float shore=smoothstep(-.02,-.006,rd.y)*(1.-day);gc+=GLW*GLOWA*shore*(.6+.4*sin(az*40.+T*2.))*.5;
      } else {
        float fl=fbm(vec3(rd.xz/max(.02,-rd.y)*1.4,2.),4);float near=smoothstep(-.02,-.3,rd.y);fl=mix(.5,fl,near);
        vec3 base=GICE>.5?ICE*(.85+.2*fl):mix(mix(LND,LNH,fl),VEG,VEGA*.85*smoothstep(.62,.38,fl));
        float em=0.;if(GICE>.5&&FEAT==5){float k=crack(vec3(rd.xz/max(.02,-rd.y)*2.,1.));em=smoothstep(.06,.0,k)*near;base=mix(base,GLW,em*.5);}
        if(GICE>.5&&FEAT==6)base=mix(base,OCS*.6,smoothstep(.95,.99,fbm(vec3(rd.xz/max(.02,-rd.y)*2.,4.),3))*near*.4);
        float spk=GICE>.5?step(.992,h3(floor(vec3(rd.xz/max(.02,-rd.y)*60.,1.))))*near*2.:0.;
        if(FEAT==8){float flat_=smoothstep(-.02,-.04,rd.y);vec3 rr=reflect(rd,vec3(0.,1.,0.));vec3 refl=mix(hor,zen,pow(max(rr.y,0.),.55));float lake=smoothstep(.56,.6,fbm(vec3(rd.xz/max(.02,-rd.y)*.4,6.),4));
          base=mix(base,vec3(1.,.95,.96),flat_*.85);gc=base*(li*(.04+.3*tod)+NGT*.15*(1.-tod));gc=mix(gc,refl*1.1,flat_*.45);gc=mix(gc,mix(OCS*li*(.1+.4*tod),refl,.35)+GLW*GLOWA*(1.-tod)*.25,lake*flat_);}
        else gc=base*(li*(.04+.3*tod)+NGT*.15*(1.-tod))+warm*spk*(.2+day)+GLW*em*.18;
        if(FEAT==3){float glow=smoothstep(.985,1.,fbm(vec3(rd.xz/max(.02,-rd.y)*1.2,8.),4)+.35)*(1.-tod);gc+=GLW*glow*.6;}
        gc=mix(gc,hor*.8,exp(-max(0.,-rd.y)*14.)*.55);}
      if(FEAT==7||FEAT==9||FEAT==4||FEAT==5){float sh;vec3 scol;
        if(FEAT==7){sh=.012+.05*pow(n3(vec3(az*60.,0.,1.)),3.)+.03*pow(n3(vec3(az*13.,0.,2.)),2.)+.02*step(.7,n3(vec3(az*140.,0.,3.)));scol=VEG*.6;}
        else if(FEAT==9){float fr=pow(max(0.,sin(az*23.+n3(vec3(az*5.,0.,1.))*6.)),8.)*.16+pow(max(0.,sin(az*41.+2.)),12.)*.08;sh=.008+fr*smoothstep(.3,.9,n3(vec3(az*2.,0.,4.)));scol=VEG*.9;}
        else if(FEAT==4){sh=.004+.03*smoothstep(.62,.78,n3(vec3(az*4.,0.,5.)))*(.6+.4*n3(vec3(az*30.,0.,1.)));scol=mix(LND,LNH,.4);}
        else {sh=.004+.035*smoothstep(.65,.8,n3(vec3(az*3.,0.,7.)));scol=ICE*.8;}
        float m=smoothstep(sh+.002,sh-.002,up)*step(-.002,up);vec3 lit=scol*(li*(.03+.35*tod*max(0.,dot(normalize(vec3(rd.x,0.,rd.z)),-normalize(vec3(sd.x,0.,sd.z)))*.5+.5))+NGT*.1*(1.-tod));
        lit+=warm*exp(-abs(up-sh)*300.)*.25*tod;col=mix(mix(col,gc,g),lit,m);g=0.;}
      float rim=exp(-abs(up-ridge)*240.)*day*.3;col=mix(col,gc,g)+SC*rim*smoothstep(.0,.5,dot(normalize(vec3(rd.x,0.,rd.z)),normalize(vec3(sd.x,0.,sd.z))));
    }
    col=grade(col);
    float vg=1.-.22*pow(length(uv)*.9,2.5);col*=vg;
    col+=(h3(vec3(gl_FragCoord.xy,T))-.5)/255.;
    gl_FragColor=vec4(col,1.);}`;

  /* blackbody → linear sRGB (approximation of the CIE colour of a Planck spectrum, Tanner Helland style, normalised) */
  function kelvin(t) { t /= 100; let r, g, b;
    if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307; }
    else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); b = 255; }
    const c = [r, g, b].map(v => Math.pow(Math.max(0, Math.min(255, v)) / 255, 2.2)); const m = Math.max(...c); return c.map(v => v / m); }

  /* Each world's identity. Colours are linear albedo / light; dominant hues never repeat. Science is the seed: eyeball worlds where
     locking is likely, spinning ones where it isn't; red-dwarf worlds lean to dark, infrared-tuned plant colours (Kiang 2007). */
  const LOOK = {
    'proxima-b': { name: 'Crimson & ember', feature: 'A ruby ocean under a huge flaring red sun, ringed by violet ice', night: 'Flare-driven aurora curtains', speculative: false,
      sw: ['#a3122c', '#ff5a3c', '#8d6bff'], FEAT: 1, EYE: 1, EYEN: .45, ICET: -.08, VIEW: .3, SEA: .5, CLOUD: .18, ATM: .9, VEGA: 0, AURA: 1.1, GLOWA: 0, SAT: 1.28, LOCK: 1,
      OCD: [.1, .003, .02], OCS: [.62, .04, .09], LND: [.1, .03, .03], LNH: [.55, .17, .07], VEG: [0, 0, 0], ICE: [.6, .46, 1], CLC: [1, .86, .84], ATC: [1, .32, .34], NGT: [.32, .1, .55], AUR: [.25, 1, .55], GLW: [0, 0, 0], GRD: [1.15, .9, .9], N1: [.55, .03, .1], N2: [.25, .04, .35], N3: [1, .45, .3] },
    'teegarden-b': { name: 'Lime & gold', feature: 'A planet-sized cloud vortex spinning forever beneath the star', night: 'Lightning in the vortex', speculative: true,
      sw: ['#9be01f', '#e8c23a', '#2a8f6f'], FEAT: 2, EYE: 0, ICET: .78, SEA: .55, CLOUD: .35, ATM: 1, VEGA: 0, AURA: .35, GLOWA: 1, SAT: 1.25, LOCK: 1,
      OCD: [.02, .1, .02], OCS: [.32, .72, .06], LND: [.32, .22, .05], LNH: [.8, .62, .22], VEG: [0, 0, 0], ICE: [.88, .97, .8], CLC: [.96, 1, .9], ATC: [.55, 1, .35], NGT: [.08, .2, .42], AUR: [.95, .4, 1], GLW: [.85, .9, 1], GRD: [1, 1.12, .85], N1: [.25, .5, .05], N2: [.04, .22, .2], N3: [.8, .9, .3] },
    'wolf-1069-b': { name: 'Amber & gold', feature: 'Glittering canyons cut through amber ice, around one warm sea', night: 'Geothermal glow along the canyons', speculative: true,
      sw: ['#f0a020', '#ffd27a', '#5a2a10'], FEAT: 3, EYE: 1, EYEN: .4, ICET: .42, VIEW: .5, SEA: .5, CLOUD: .15, ATM: .7, VEGA: 0, AURA: .5, GLOWA: 1, SAT: 1.22, LOCK: 1,
      OCD: [.01, .05, .08], OCS: [.06, .3, .35], LND: [.4, .22, .05], LNH: [.85, .58, .2], VEG: [0, 0, 0], ICE: [1, .7, .3], CLC: [1, .9, .75], ATC: [1, .65, .3], NGT: [.15, .1, .4], AUR: [.4, .75, 1], GLW: [1, .38, .05], GRD: [1.12, 1, .82], N1: [.6, .32, .04], N2: [.3, .07, .02], N3: [1, .75, .35] },
    'trappist-1e': { name: 'Turquoise & coral', feature: 'A jewel ocean world with its six sibling planets hanging huge in the sky', night: 'Bioluminescent coastlines', speculative: true,
      sw: ['#14d3c2', '#ff7a66', '#0a5a7a'], FEAT: 4, EYE: 0, ICET: .84, SEA: .6, CLOUD: .3, ATM: 1, VEGA: 0, AURA: .4, GLOWA: 1, SAT: 1.26, LOCK: 1,
      OCD: [0, .11, .15], OCS: [.04, .72, .62], LND: [.75, .24, .18], LNH: [1, .58, .46], VEG: [0, 0, 0], ICE: [.86, 1, 1], CLC: [1, 1, 1], ATC: [.3, .9, 1], NGT: [.1, .15, .5], AUR: [1, .45, .55], GLW: [.1, 1, .8], GRD: [.9, 1.1, 1.08], N1: [.04, .4, .45], N2: [.5, .14, .14], N3: [.5, 1, .9] },
    'trappist-1f': { name: 'Pearl & aquamarine', feature: 'A glowing sea open beneath the star, framed by crackled, luminous ice', night: 'Light glowing up through the ice cracks', speculative: true,
      sw: ['#e9e6f2', '#6ff2dc', '#9aa7c7'], FEAT: 5, EYE: 1, EYEN: .4, ICET: .38, VIEW: .5, SEA: .5, CLOUD: .2, ATM: .9, VEGA: 0, AURA: .45, GLOWA: 1, SAT: 1.12, LOCK: 1,
      OCD: [.02, .24, .25], OCS: [.3, .98, .86], LND: [.5, .55, .56], LNH: [.85, .9, .9], VEG: [0, 0, 0], ICE: [.95, .93, .92], CLC: [1, 1, 1], ATC: [.6, 1, .95], NGT: [.16, .2, .45], AUR: [.6, .8, 1], GLW: [.3, 1, .9], GRD: [1.02, 1.04, 1.06], N1: [.3, .45, .5], N2: [.38, .32, .45], N3: [.8, 1, .95] },
    'lhs-1140-b': { name: 'Ice-white & cobalt', feature: 'One vast round ocean staring out of a frozen shell', night: 'Starlit ice under polar aurora', speculative: false,
      sw: ['#f2f6ff', '#1d4fe0', '#8fb4ff'], FEAT: 6, EYE: 1, EYEN: 0, ICET: .5, VIEW: .62, SEA: .5, CLOUD: .12, ATM: .8, VEGA: 0, AURA: .55, GLOWA: 0, SAT: 1.2, LOCK: 1,
      OCD: [0, .02, .2], OCS: [.04, .26, .95], LND: [.5, .5, .55], LNH: [.9, .9, .95], VEG: [0, 0, 0], ICE: [.95, .97, 1], CLC: [1, 1, 1], ATC: [.45, .62, 1], NGT: [.12, .14, .52], AUR: [.3, .95, 1], GLW: [0, 0, 0], GRD: [.95, 1, 1.12], N1: [.05, .1, .45], N2: [.3, .35, .55], N3: [.6, .8, 1] },
    'toi-700-d': { name: 'Emerald & violet', feature: 'Continents dark with purple-black forests, tuned to a red star', night: 'Bioluminescent coastlines', speculative: true,
      sw: ['#10b46a', '#3b1252', '#a78bff'], FEAT: 7, EYE: 0, ICET: .8, SEA: .5, CLOUD: .3, ATM: 1, VEGA: 1, AURA: .5, GLOWA: 1, SAT: 1.24, LOCK: 1,
      OCD: [0, .1, .05], OCS: [.04, .62, .3], LND: [.18, .06, .24], LNH: [.52, .36, .58], VEG: [.1, .02, .15], ICE: [.9, .95, 1], CLC: [1, 1, 1], ATC: [.4, 1, .6], NGT: [.2, .1, .5], AUR: [.8, .3, 1], GLW: [.25, 1, .45], GRD: [.95, 1.12, 1], N1: [.04, .35, .15], N2: [.28, .05, .38], N3: [.6, .4, 1] },
    'kepler-1649c': { name: 'Rose & copper', feature: 'Pink deserts, white salt flats and brilliant cyan lakes', night: 'Lakes glowing faintly with life', speculative: true,
      sw: ['#ff8fb1', '#c26a3a', '#2ee6ff'], FEAT: 8, EYE: 0, ICET: .92, SEA: .3, CLOUD: .15, ATM: .8, VEGA: 0, AURA: .4, GLOWA: .7, SAT: 1.22, LOCK: 1,
      OCD: [0, .2, .3], OCS: [.08, .88, .98], LND: [.9, .32, .48], LNH: [.75, .34, .18], VEG: [0, 0, 0], ICE: [1, .94, .96], CLC: [1, .93, .95], ATC: [1, .55, .62], NGT: [.25, .1, .42], AUR: [.4, 1, .9], GLW: [.2, .95, 1], GRD: [1.1, .95, 1], N1: [.6, .18, .3], N2: [.4, .18, .07], N3: [1, .6, .7] },
    'kepler-186f': { name: 'Tangerine & magenta', feature: 'Warm seas edged with magenta-red flora', night: 'Bioluminescent magenta shores', speculative: true,
      sw: ['#ff8a1f', '#e0207a', '#5a1030'], FEAT: 9, EYE: 0, ICET: .8, SEA: .48, CLOUD: .3, ATM: 1, VEGA: 1, AURA: .4, GLOWA: 1, SAT: 1.26, LOCK: 0,
      OCD: [.1, .02, .05], OCS: [.85, .3, .08], LND: [.9, .45, .1], LNH: [1, .76, .42], VEG: [.75, .04, .38], ICE: [1, .9, .86], CLC: [1, .9, .86], ATC: [1, .52, .36], NGT: [.26, .08, .42], AUR: [.3, .6, 1], GLW: [1, .2, .7], GRD: [1.12, .96, .92], N1: [.6, .25, .04], N2: [.45, .04, .32], N3: [1, .6, .3] },
    'kepler-442b': { name: 'Deep sapphire', feature: 'Towering white storm spirals over bright cloud bands', night: 'Lightning inside the storms', speculative: true,
      sw: ['#0d2a9a', '#ffffff', '#4a7dff'], FEAT: 10, EYE: 0, ICET: .72, SEA: .58, CLOUD: .65, ATM: 1.1, VEGA: 0, AURA: .4, GLOWA: 1, SAT: 1.2, LOCK: 0,
      OCD: [0, .015, .16], OCS: [.04, .2, .75], LND: [.24, .3, .36], LNH: [.6, .6, .64], VEG: [0, 0, 0], ICE: [.95, .97, 1], CLC: [1, 1, 1], ATC: [.35, .55, 1], NGT: [.1, .12, .45], AUR: [.4, 1, .6], GLW: [.8, .85, 1], GRD: [.92, .98, 1.12], N1: [.03, .08, .38], N2: [.22, .1, .42], N3: [.5, .7, 1] },
  };
  for (const k in LOOK) { if (LOOK[k].EYEN == null) LOOK[k].EYEN = 0; if (LOOK[k].VIEW == null) LOOK[k].VIEW = .05; }
  const DEF = LOOK['kepler-442b'];
  const look = id => LOOK[id] || DEF;

  function create(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('no webgl');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pBake = prog(BAKE), pBg = prog(BAKEBG), pMain = prog(MAIN), U = {};
    gl.useProgram(pMain);
    ['R', 'T', 'TX', 'BG', 'CP', 'CM', 'FOV', 'MODE', 'L', 'SC', 'SANG', 'FLARE', 'SPIN', 'LOCK', 'OCD', 'OCS', 'LND', 'LNH', 'VEG', 'ICE', 'CLC', 'ATC', 'NGT', 'AUR', 'GLW', 'SIBC', 'GRD', 'SEA', 'ICET', 'EYE', 'EYEN', 'CLOUD', 'ATM', 'VEGA', 'AURA', 'GLOWA', 'SAT', 'SIBS', 'FEAT', 'SIB', 'NSIB', 'HI', 'EXPO', 'BLOOM', 'ALPHA', 'ELEV', 'AZ', 'GSEA', 'GICE'].forEach(k => U[k] = gl.getUniformLocation(pMain, k));
    // phones get a lighter surface field; the procedural detail in the shader keeps close zoom crisp either way
    const big = Math.min(screen.width, screen.height) > 500 && !/iPhone|Android.+Mobile/.test(navigator.userAgent);
    const TW = big ? 2048 : 1024, TH = TW / 2, BW = 1024, BH = 512;
    const target = (w, h, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f }; };
    let surf = null, sky = null;
    function bake(seed, lk) {
      if (!surf) { surf = target(TW, TH, true); sky = target(BW, BH, false); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, surf.f); gl.viewport(0, 0, TW, TH); gl.useProgram(pBake); gl.uniform2f(gl.getUniformLocation(pBake, 'R'), TW, TH); gl.uniform1f(gl.getUniformLocation(pBake, 'SEED'), seed); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sky.f); gl.viewport(0, 0, BW, BH); gl.useProgram(pBg); gl.uniform2f(gl.getUniformLocation(pBg, 'R'), BW, BH); gl.uniform1f(gl.getUniformLocation(pBg, 'SEED'), seed * 1.7 + 3);
      ['N1', 'N2', 'N3'].forEach(k => gl.uniform3fv(gl.getUniformLocation(pBg, k), lk[k])); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, surf.t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sky.t);
      gl.useProgram(pMain); gl.uniform1i(U.TX, 0); gl.uniform1i(U.BG, 1);
    }
    const st = { w: null, lk: DEF, view: { yaw: 0.05, pitch: 0.24, dist: 4.4 }, mode: 0, hi: null, flare: 0, flareNext: 0, quality: 1, elev: 0.06, az: 0, star: [1, 1, 1], bloom: 0 };
    let W = 1, H = 1;
    function resize() { const d = Math.min(window.devicePixelRatio || 1, 1.5) * st.quality; W = Math.max(1, Math.round(canvas.clientWidth * d)); H = Math.max(1, Math.round(canvas.clientHeight * d)); canvas.width = W; canvas.height = H; }
    function setWorld(w) {
      st.w = w; st.lk = look(w.id); st.star = kelvin(w.teff);
      st.lock = st.lk.LOCK; st.active = w.flare.v >= 0.7;
      let seed = 0; for (const ch of w.id) seed = (seed * 31 + ch.charCodeAt(0)) % 997; bake(seed / 37, st.lk);
      st.sang = Math.max(w.starAngle * Math.PI / 180 / 2, 0.0016) * 1.6; // drawn a little larger than true size, for drama (artistic)
      st.expo = 1.35;
    }
    function setView(v) { Object.assign(st.view, v); }
    function setMode(m, o = {}) { st.mode = m === 'surface' ? 1 : 0; if (o.elev != null) st.elev = o.elev; if (o.az != null) st.az = o.az; }
    function camera() { const { yaw, pitch, dist } = st.view; const cp = [Math.cos(pitch) * Math.sin(yaw) * dist, Math.sin(pitch) * dist, Math.cos(pitch) * Math.cos(yaw) * dist];
      const f = cp.map(v => -v / dist), up = [0, 1, 0]; let r = [up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
      const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; return { cp, f, r: r.map(v => -v), u }; }
    function surfaceCam() { const { yaw, pitch } = st.view; const f = [Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw)];
      let r = [f[2], 0, -f[0]]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl); const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; return { cp: [0, 0, 0], f, r: r.map(v => -v), u }; }
    // siblings: directions and angular radii from this planet, on circular coplanar orbits at true relative distances (motion ×2000)
    function siblings(t) {
      const w = st.w; const me = w.sibs.find(s => s.self); const out = [];
      const ang = (s, tt) => 2 * Math.PI * tt / (s.P * 86400) * 2000;
      const pm = [Math.cos(ang(me, t)) * me.a, 0, Math.sin(ang(me, t)) * me.a];
      for (const s of w.sibs) { if (s.self || !s.R) continue; const ps = [Math.cos(ang(s, t) + s.a * 9) * s.a, 0, Math.sin(ang(s, t) + s.a * 9) * s.a];
        const d = ps.map((v, i) => v - pm[i]), dl = Math.hypot(...d); const rad = s.R * 6371 / (dl * 1.496e8);
        const dir = d.map(v => v / dl); out.push([dir[0], dir[1] + 0.02, dir[2], rad]); }
      return { out: out.slice(0, 7), sd: pm.map(v => -v / me.a) };
    }
    const L = [0.86, 0.12, 0.5];
    let flareT = 0;
    function render(t) {
      if (!st.w) return; const now = t / 1000, lk = st.lk;
      gl.viewport(0, 0, W, H); gl.useProgram(pMain);
      const sib = siblings(now);
      const c = st.mode ? surfaceCam() : camera();
      gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, now); gl.uniform3fv(U.CP, c.cp);
      gl.uniformMatrix3fv(U.CM, false, [...c.r, ...c.u, ...c.f]); gl.uniform1f(U.FOV, st.mode ? 1.05 : 0.62); gl.uniform1i(U.MODE, st.mode);
      const rotTo = v => { const a = Math.atan2(L[2], L[0]) - Math.atan2(sib.sd[2], sib.sd[0]); const ca = Math.cos(a), sa = Math.sin(a); return [ca * v[0] - sa * v[2], v[1], sa * v[0] + ca * v[2]]; };
      let S = sib.out.map(v => [...rotTo(v), v[3]]);
      if (!st.mode && lk.FEAT === 4) { // TRAPPIST-1 e's signature: the siblings composed behind the planet, hanging huge (artistic placement)
        const P = [[-.55, .32, -.77], [.25, .55, -.8], [-.85, -.18, -.5], [.7, -.35, -.62], [-.2, -.6, -.78], [.55, .1, -.83]];
        S = S.map((s, i) => { const p = P[i % P.length], l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l, s[3] * 16]; });
      }
      if (st.mode) {
        S.forEach((s, i) => { let a = Math.atan2(s[2], s[0]) - Math.atan2(L[2], L[0]); a = Math.atan2(Math.sin(a), Math.cos(a)); const ea = st.az + (a >= 0 ? 1 : -1) * (0.1 + Math.min(Math.abs(a), Math.PI) * 0.1); const el = Math.max(st.elev, 0.05) + 0.1 + i * 0.05; s[0] = Math.sin(ea) * Math.cos(el); s[2] = Math.cos(ea) * Math.cos(el); s[1] = Math.sin(el); });
        gl.uniform1f(U.ELEV, st.elev); gl.uniform1f(U.AZ, st.az);
        const sea = lk.EYE ? (st.elev > 0.6 ? 1 : 0) : (lk.SEA >= 0.45 ? 1 : 0);
        gl.uniform1f(U.GSEA, sea); gl.uniform1f(U.GICE, !sea && (lk.EYE || lk.ICET < .3) ? 1 : 0);
      }
      const flat = new Float32Array(28); S.forEach((s, i) => flat.set(s, i * 4)); gl.uniform4fv(U.SIB, flat); gl.uniform1i(U.NSIB, S.length);
      gl.uniform1f(U.SIBS, st.mode ? 1 : (lk.FEAT === 4 ? 1 : 3));
      gl.uniform3fv(U.L, L); gl.uniform3fv(U.SC, st.star); gl.uniform1f(U.SANG, st.sang);
      if (st.active) { if (now > st.flareNext) { flareT = now; st.flareNext = now + 8 + Math.random() * 12; } const k = now - flareT; st.flare = k < 2.5 ? Math.exp(-k * 2.2) * (k < .12 ? k / .12 : 1) : 0; } else st.flare = 0;
      gl.uniform1f(U.FLARE, st.flare); gl.uniform1f(U.SPIN, st.lock ? 0 : now * 0.05); gl.uniform1f(U.LOCK, st.lock);
      ['OCD', 'OCS', 'LND', 'LNH', 'VEG', 'ICE', 'CLC', 'ATC', 'NGT', 'AUR', 'GLW', 'GRD'].forEach(k => gl.uniform3fv(U[k], lk[k]));
      ['SEA', 'ICET', 'EYE', 'EYEN', 'CLOUD', 'ATM', 'VEGA', 'AURA', 'GLOWA', 'SAT'].forEach(k => gl.uniform1f(U[k], lk[k])); gl.uniform1i(U.FEAT, lk.FEAT);
      gl.uniform3fv(U.SIBC, lk.FEAT === 4 ? [.75, .62, .55] : [.6, .55, .5]);
      const hi = st.hi; if (hi) { const k = (performance.now() - hi.t0) / 1600; if (k > 1) st.hi = null; gl.uniform4f(U.HI, hi.n[0], hi.n[1], hi.n[2], Math.min(1, k)); } else gl.uniform4f(U.HI, 0, 0, 0, 0);
      gl.uniform1f(U.EXPO, st.expo); gl.uniform1f(U.BLOOM, st.bloom); gl.uniform3fv(U.ALPHA, st.w.sky && st.w.sky.alpha ? [-0.4, 0.3, 0.9] : [0, 0, 0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // what did the user tap? ray–sphere on the CPU, classified by the same climate geometry as the shader
    function pick(x, y) {
      if (st.mode) return null; const c = camera(); const ux = (x * W - 0.5 * W) / H, uy = ((1 - y) * H - 0.5 * H) / H, fov = 0.62;
      const d0 = [c.r[0] * ux * fov + c.u[0] * uy * fov + c.f[0], c.r[1] * ux * fov + c.u[1] * uy * fov + c.f[1], c.r[2] * ux * fov + c.u[2] * uy * fov + c.f[2]]; const dl = Math.hypot(...d0); const rd = d0.map(v => v / dl);
      const b = c.cp[0] * rd[0] + c.cp[1] * rd[1] + c.cp[2] * rd[2], cc = c.cp[0] ** 2 + c.cp[1] ** 2 + c.cp[2] ** 2 - 1, h = b * b - cc; if (h < 0) return null;
      const t = -b - Math.sqrt(h), n = c.cp.map((v, i) => v + rd[i] * t); const ll = Math.hypot(...L); const s = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / ll;
      st.hi = { n, t0: performance.now() };
      const lk = st.lk, lockd = st.lock;
      let region;
      if (s < -0.08) region = { k: 'night', name: lockd ? 'Permanent night side' : 'Night side', d: (lockd ? 'The star never rises here. ' : 'Night, until the planet turns. ') + (lk.night ? `In this artistic view: ${lk.night.toLowerCase()}${lk.speculative ? ' (speculative)' : ''}.` : '') };
      else if (s < 0.1) region = { k: 'twilight', name: lockd ? 'The twilight band' : 'The terminator', d: lockd ? 'The star sits forever on the horizon. Some scientists think this ring of eternal dusk could be the most comfortable place for life.' : 'Dawn or dusk, sliding across the surface as the world spins.' };
      else if (s > 0.85) region = { k: 'substellar', name: 'Under the star', d: lk.EYE ? 'The substellar point: the star stands straight overhead, forever. In eyeball climates, this is where liquid water would gather.' : 'The star stands straight overhead — the warmest place on the planet.' };
      else region = { k: 'day', name: 'Day side', d: `Lit by the star. Signature here: ${lk.feature.charAt(0).toLowerCase() + lk.feature.slice(1)}.` };
      return region;
    }
    function dispose() { try { [surf, sky].forEach(o => { if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); } }); gl.deleteBuffer(buf); [pBake, pBg, pMain].forEach(p => gl.deleteProgram(p)); const e = gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); } catch {} }
    resize();
    return { setWorld, setView, setMode, pick, render, resize, dispose, kelvin, get view() { return st.view; }, get mode() { return st.mode; }, set quality(q) { st.quality = q; resize(); }, get quality() { return st.quality; }, setBloom(k) { st.bloom = k; }, setScenario() {} };
  }
  window.OEGL = { create, kelvin, look, LOOK };
})();
