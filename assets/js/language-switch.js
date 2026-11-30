(function(){
  "use strict";
  var root=document.getElementById("cnLangFx"); if(!root)return;
  var cv=root.querySelector(".mfx__cv"), ctx=cv.getContext?cv.getContext("2d"):null;
  var titleB=root.querySelector(".mfx__title b"), titleS=root.querySelector(".mfx__title span");
  var REDUCE=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ================= scene ================= */
  var VW=1000, VH=750;
  var TX=500, TY=530, TRX=440, TRY=168, TT=26;          /* the brass sedr */
  var DX=500, DY=520, DRX=318, DRY=122, DH=170;         /* the rice dome footprint + height */
  var CROWN=DY-DH, PX=DX, BASEY=CROWN+5, POLEH=292, POLETOP=BASEY-POLEH;
  var S=1, KEY="", L=null;

  /* ================= helpers ================= */
  function rng(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function clamp(x,a,b){return x<a?a:x>b?b:x}
  function lerp(a,b,t){return a+(b-a)*t}
  function mix(c1,c2,t){return [lerp(c1[0],c2[0],t),lerp(c1[1],c2[1],t),lerp(c1[2],c2[2],t)]}
  function rgb(c,a){return "rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+(a==null?1:a)+")"}
  function stops(gr,s){for(var i=0;i<s.length;i++)gr.addColorStop(s[i][0],s[i][1]);return gr}
  function E(t,a,b){return clamp((t-a)/(b-a),0,1)}
  function eOut(x){return 1-Math.pow(1-x,3)}
  function eOut5(x){return 1-Math.pow(1-x,5)}
  function eIn(x){return x*x}
  function eBack(x){var c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
  /* a canvas that is drawn in scene units (x,y,w,h = its box in the scene) */
  function layer(x,y,w,h){var c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w*S));c.height=Math.max(1,Math.ceil(h*S));
    var g=c.getContext("2d");g.setTransform(S,0,0,S,-x*S,-y*S);return {c:c,g:g,x:x,y:y,w:w,h:h}}
  function put(g,l){g.drawImage(l.c,l.x,l.y,l.w,l.h)}
  /* soft (blurred) shapes without ctx.filter: draw far away, keep only the shadow */
  function soft(g,blur,color,draw){g.save();g.translate(-6000,0);g.shadowColor=color;g.shadowBlur=blur*S;g.shadowOffsetX=6000*S;g.shadowOffsetY=0;g.fillStyle="#000";g.strokeStyle="#000";draw(g);g.restore()}
  function ell(g,x,y,rx,ry,rot){g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot||0,0,6.2832)}
  function blob(cx,cy,rx,ry,n,jit,R){var p=[],a0=R()*6.2832;for(var i=0;i<n;i++){var a=a0+i/n*6.2832,k=1+(R()*2-1)*jit;p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}return p}
  function path(g,p){var n=p.length;g.beginPath();g.moveTo(p[0][0],p[0][1]);for(var i=0;i<n;i++){var p0=p[(i-1+n)%n],p1=p[i],p2=p[(i+1)%n],p3=p[(i+2)%n];
    g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1])}g.closePath()}
  function star(g,x,y,n,r1,r2,rot){g.beginPath();for(var i=0;i<n*2;i++){var a=rot+i*Math.PI/n,r=i%2?r2:r1,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(i)g.lineTo(px,py);else g.moveTo(px,py)}g.closePath()}

  /* ================= rice dome geometry ================= */
  function zAt(r2){return r2<1?DH*Math.pow(1-r2,.62):0}
  function surf(u,v){return [DX+DRX*u,DY+DRY*v-zAt(u*u+v*v)]}
  var LIGHT=(function(){var x=-.5,y=.48,z=.72,l=Math.sqrt(x*x+y*y+z*z);return [x/l,y/l,z/l]})();
  function shadeAt(u,v){var r2=u*u+v*v,q=Math.max(.03,1-r2),d=-DH*.62*Math.pow(q,-.38)*2/DRX/.92,nx=-d*u,ny=-d*v,nz=1,l=Math.sqrt(nx*nx+ny*ny+nz*nz);
    return Math.max(0,(nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2])/l)}
  var R_DARK=[196,136,58],R_MID=[244,206,124],R_LITE=[255,246,216];
  function grain(g,x,y,ang,col,hl,sz){
    var c=Math.cos(ang),s=Math.sin(ang)*.5,rot=Math.atan2(s,c),len=Math.sqrt(c*c+s*s),rx=4.3*sz*(.5+.5*len),ry=1.6*sz;
    g.fillStyle=rgb(mix(col,[120,70,18],.55),.26);ell(g,x+.3,y+.7,rx,ry,rot);g.fill();
    g.fillStyle=rgb(col);ell(g,x,y,rx,ry,rot);g.fill();
    if(hl>0){g.fillStyle="rgba(255,252,238,"+hl.toFixed(2)+")";ell(g,x-.5*sz,y-.45*sz,rx*.58,ry*.4,rot);g.fill()}
  }
  function riceCol(b,R){var c=b<.62?mix(R_DARK,R_MID,b/.62):mix(R_MID,R_LITE,(b-.62)/.38),j=.96+R()*.07;c=[c[0]*j,c[1]*j,c[2]*j*(.97+R()*.05)];
    if(R()<.03)c=mix(c,[255,248,228],.4);return [clamp(c[0],0,255),clamp(c[1],0,255),clamp(c[2],0,255)]}

  /* ================= build: ornament halo ================= */
  function buildOrnament(){
    var o=layer(-400,-400,800,800),g=o.g,i,a;
    g.strokeStyle="#E9C985";
    g.globalAlpha=.5;g.lineWidth=2.4;g.setLineDash([.1,12]);g.lineCap="round";g.beginPath();g.arc(0,0,352,0,6.2832);g.stroke();g.setLineDash([]);
    g.globalAlpha=.28;g.lineWidth=.9;g.beginPath();g.arc(0,0,374,0,6.2832);g.stroke();
    g.globalAlpha=.18;g.lineWidth=.7;g.beginPath();g.arc(0,0,330,0,6.2832);g.stroke();g.beginPath();g.arc(0,0,392,0,6.2832);g.stroke();
    /* interlaced eight-fold star, very faint */
    g.globalAlpha=.07;g.lineWidth=1;
    for(i=0;i<2;i++){g.save();g.rotate(i*Math.PI/4);g.strokeRect(-232,-232,464,464);g.restore()}
    for(i=0;i<16;i++){a=i*Math.PI/8;g.save();g.rotate(a);g.beginPath();g.moveTo(330,0);g.lineTo(232,0);g.stroke();g.restore()}
    g.globalAlpha=.6;g.fillStyle="#E9C985";
    for(i=0;i<16;i++){a=i*Math.PI/8;var x=Math.cos(a)*374,y=Math.sin(a)*374;
      if(i%2){g.beginPath();g.arc(x,y,2,0,6.2832);g.fill()}else{star(g,x,y,8,8,3.4,a);g.fill()}}
    return o;
  }

  /* ================= build: the brass tray ================= */
  function trayEll(g,k,dy){g.beginPath();g.ellipse(TX,TY+(dy||0),TRX*k,TRY*k,0,0,6.2832)}
  function buildTray(R){
    var o=layer(0,300,1000,450),g=o.g,i,a,k;
    /* floor shadow */
    soft(g,34,"rgba(0,0,0,.72)",function(g){ell(g,TX+12,TY+TT+16,TRX*1.0,TRY*.8);g.fill()});
    soft(g,10,"rgba(0,0,0,.55)",function(g){ell(g,TX+4,TY+TT+6,TRX*.98,TRY*.92);g.fill()});
    /* side band */
    var sg=stops(g.createLinearGradient(TX-TRX,0,TX+TRX,0),[[0,"#2E1D06"],[.1,"#6A4914"],[.26,"#C99D50"],[.38,"#F7E3A6"],[.47,"#D8B062"],[.62,"#8E6522"],[.8,"#5B3E10"],[1,"#24170A"]]);
    g.beginPath();g.ellipse(TX,TY,TRX,TRY,0,0,Math.PI);g.lineTo(TX-TRX,TY+TT);g.ellipse(TX,TY+TT,TRX,TRY,0,Math.PI,0,true);g.closePath();g.fillStyle=sg;g.fill();
    /* foot ring grooves on the side */
    g.save();g.beginPath();g.ellipse(TX,TY,TRX,TRY,0,0,Math.PI);g.lineTo(TX-TRX,TY+TT);g.ellipse(TX,TY+TT,TRX,TRY,0,Math.PI,0,true);g.closePath();g.clip();
    g.lineWidth=1;g.strokeStyle="rgba(40,24,4,.45)";g.beginPath();g.ellipse(TX,TY+TT*.62,TRX,TRY,0,0,Math.PI);g.stroke();
    g.strokeStyle="rgba(255,236,180,.28)";g.beginPath();g.ellipse(TX,TY+TT*.62+1.2,TRX,TRY,0,0,Math.PI);g.stroke();
    g.restore();
    g.lineWidth=1.4;g.strokeStyle="rgba(30,18,3,.7)";g.beginPath();g.ellipse(TX,TY+TT,TRX,TRY,0,.05,Math.PI-.05);g.stroke();
    /* top face: polished brass */
    var tg=stops(g.createLinearGradient(TX-TRX,TY-TRY,TX+TRX*.7,TY+TRY*1.1),[[0,"#7A5518"],[.16,"#E9C987"],[.3,"#B8893C"],[.46,"#FFF1C6"],[.58,"#C49444"],[.76,"#E8C67C"],[.9,"#9A6E27"],[1,"#5E4012"]]);
    trayEll(g,1);g.fillStyle=tg;g.fill();
    /* brushed concentric rings */
    for(k=.3;k<1;k+=.0085){g.lineWidth=.9;g.strokeStyle=R()<.5?"rgba(255,244,210,"+(.03+R()*.05).toFixed(3)+")":"rgba(70,44,8,"+(.03+R()*.05).toFixed(3)+")";trayEll(g,k);g.stroke()}
    /* outer bevel */
    g.lineWidth=3;g.strokeStyle=stops(g.createLinearGradient(TX-TRX,TY-TRY,TX+TRX,TY+TRY),[[0,"rgba(255,248,220,.9)"],[.45,"rgba(255,240,200,.2)"],[.6,"rgba(60,36,6,.5)"],[1,"rgba(40,24,4,.8)"]]);trayEll(g,.992);g.stroke();
    /* groove + emboss rings */
    function emboss(k,w,dark,lite){g.lineWidth=w;g.strokeStyle="rgba(62,38,6,"+dark+")";trayEll(g,k,.9);g.stroke();g.strokeStyle="rgba(255,244,205,"+lite+")";trayEll(g,k-.004,-.5);g.stroke()}
    emboss(.958,2.2,.55,.55);emboss(.872,1.6,.45,.5);emboss(.846,3.2,.42,.45);
    /* engraved band: arches + diamonds */
    var N=64;
    for(i=0;i<N;i++){a=i/N*6.2832;var c=Math.cos(a),s=Math.sin(a),x=TX+TRX*.915*c,y=TY+TRY*.915*s,tx=-s*TRX,ty=c*TRY,tl=Math.sqrt(tx*tx+ty*ty),ux=tx/tl,uy=ty/tl,nx=-uy,ny=ux;
      var w=TRX*.915*6.2832/N*.36*(tl/TRX);
      g.lineWidth=1.1;
      [[.9,"rgba(66,40,6,.55)"],[-.6,"rgba(255,244,206,.55)"]].forEach(function(st){var o2=st[0];g.strokeStyle=st[1];g.beginPath();
        if(i%2){g.moveTo(x-ux*w+o2*.3,y-uy*w+o2);g.lineTo(x+nx*w*.55+o2*.3,y+ny*w*.55*.6+o2);g.lineTo(x+ux*w+o2*.3,y+uy*w+o2);g.lineTo(x-nx*w*.55+o2*.3,y-ny*w*.55*.6+o2);g.closePath()}
        else{g.arc(x+o2*.3,y+o2,Math.max(1,w*.22),0,6.2832)}
        g.stroke()});
    }
    /* basin */
    var bg=g.createRadialGradient(TX-60,TY-30,20,TX,TY,TRX*.85);stops(bg,[[0,"rgba(255,236,186,.10)"],[.7,"rgba(120,80,20,.08)"],[1,"rgba(60,36,6,.30)"]]);trayEll(g,.84);g.fillStyle=bg;g.fill();
    /* speculars */
    g.save();g.globalCompositeOperation="lighter";
    soft(g,9,"rgba(255,246,214,.7)",function(g){g.lineWidth=9;g.beginPath();g.ellipse(TX,TY,TRX*.93,TRY*.93,0,Math.PI*1.08,Math.PI*1.42);g.stroke()});
    soft(g,5,"rgba(255,250,230,.6)",function(g){g.lineWidth=4;g.beginPath();g.ellipse(TX,TY,TRX*.975,TRY*.975,0,Math.PI*.22,Math.PI*.48);g.stroke()});
    g.restore();
    g.lineWidth=1.3;g.strokeStyle="rgba(255,240,196,.75)";g.beginPath();g.ellipse(TX,TY+.6,TRX,TRY,0,.12,Math.PI-.12);g.stroke();
    return o;
  }

  /* ================= build: shrak bread + jameed ================= */
  function buildBread(R){
    var o=layer(90,330,820,370),g=o.g,k,p,a,rr;
    soft(g,12,"rgba(70,40,8,.55)",function(g){ell(g,TX,TY+8,378,150);g.fill()});
    /* two torn layers of shrak */
    p=blob(TX+4,TY+6,380,151,72,.03,R);path(g,p);g.fillStyle="#C99A5A";g.fill();
    p=blob(TX-2,TY+1,374,147,72,.028,R);path(g,p);
    g.fillStyle=stops(g.createRadialGradient(TX-90,TY-40,30,TX,TY,390),[[0,"#F6E2B8"],[.6,"#EBCB92"],[1,"#C9985A"]]);g.fill();
    g.lineWidth=1.2;g.strokeStyle="rgba(130,82,32,.55)";g.stroke();
    g.save();path(g,p);g.clip();
    for(k=0;k<170;k++){a=R()*6.2832;rr=.8+R()*.2;var x=TX+374*rr*Math.cos(a),y=TY+147*rr*Math.sin(a),s=1.5+R()*5.5;
      g.fillStyle="rgba("+(120+R()*30|0)+","+(66+R()*20|0)+",24,"+(.12+R()*.35).toFixed(2)+")";ell(g,x,y,s,s*.55,R()*3);g.fill()}
    g.restore();
    /* jameed soaking the bread */
    p=blob(TX,TY-1,352,136,40,.022,R);
    soft(g,6,"rgba(120,80,30,.35)",function(g){path(g,p);g.fill()});
    path(g,p);g.fillStyle=stops(g.createRadialGradient(TX-60,TY-40,20,TX,TY,360),[[0,"#FFFCF3"],[.62,"#F6ECD3"],[.9,"#EADBB8"],[1,"#D9C392"]]);g.fill();
    g.save();g.globalCompositeOperation="lighter";
    soft(g,4,"rgba(255,255,255,.75)",function(g){g.lineWidth=3;g.beginPath();g.ellipse(TX,TY+4,336,128,0,Math.PI*.18,Math.PI*.82);g.stroke()});
    g.restore();
    return o;
  }

  /* ================= build: the rice dome ================= */
  var SIL=null;
  function silPath(g){g.beginPath();g.moveTo(SIL[0][0],SIL[0][1]);for(var i=1;i<SIL.length;i++)g.lineTo(SIL[i][0],SIL[i][1]);g.ellipse(DX,DY,DRX,DRY,0,0,Math.PI);g.closePath()}
  function buildRice(R){
    var o=layer(150,300,700,380),g=o.g,k,a,u,v,i,j;
    /* grains spilled on the jameed */
    for(k=0;k<360;k++){a=R()*6.2832;var rr=1+Math.pow(R(),1.6)*.15;u=Math.cos(a)*rr;v=Math.sin(a)*rr;if(v<-.25&&R()<.75)continue;
      grain(g,DX+DRX*u,DY+DRY*v+1,R()*6.28,mix([250,234,182],[226,186,104],R()),.5,.95)}
    /* contact shadow of the dome */
    soft(g,16,"rgba(110,66,14,.6)",function(g){ell(g,DX,DY+6,DRX*1.02,DRY*1.05);g.fill()});
    /* silhouette */
    SIL=[];var n=181;
    for(i=0;i<n;i++){u=-1+2*i/(n-1);var vm=Math.sqrt(Math.max(0,1-u*u)),best=1e9;for(j=0;j<=48;j++){v=-vm+2*vm*j/48;var y=DY+DRY*v-zAt(u*u+v*v);if(y<best)best=y}SIL.push([DX+DRX*u,best])}
    silPath(g);g.fillStyle=stops(g.createLinearGradient(0,CROWN,0,DY+DRY),[[0,"#F6DC9C"],[.5,"#E6BD72"],[1,"#BC8642"]]);g.fill();
    /* thousands of grains, back to front */
    var pts=[];
    for(k=0;k<10500;k++){var r=Math.sqrt(R());a=R()*6.2832;pts.push([r*Math.cos(a),r*Math.sin(a)])}
    for(k=0;k<2800;k++){var r2=.55+R()*.45;a=R()*Math.PI;pts.push([r2*Math.cos(a),r2*Math.sin(a)])} /* extra on the visible front slope */
    pts.sort(function(p1,p2){return p1[1]-p2[1]});
    for(k=0;k<pts.length;k++){u=pts[k][0];v=pts[k][1];var q=u*u+v*v,P=surf(u,v),z=zAt(q),b=.24+.76*shadeAt(u,v);
      b*=.58+.42*clamp(z/DH*1.7,0,1);
      grain(g,P[0],P[1],R()*6.2832,riceCol(b,R),b>.75?.5:b>.5?.3:.12,.9+R()*.16)}
    /* volume: soft light + occlusion, clipped to the dome */
    g.save();silPath(g);g.clip();
    g.fillStyle=stops(g.createLinearGradient(0,DY-30,0,DY+DRY),[[0,"rgba(80,44,8,0)"],[1,"rgba(80,44,8,.32)"]]);g.fillRect(DX-DRX-5,CROWN-20,DRX*2+10,DH+DRY+40);
    g.fillStyle=stops(g.createLinearGradient(DX-DRX,0,DX+DRX,0),[[0,"rgba(80,44,8,.06)"],[.55,"rgba(80,44,8,0)"],[1,"rgba(80,44,8,.26)"]]);g.fillRect(DX-DRX-5,CROWN-20,DRX*2+10,DH+DRY+40);
    g.globalCompositeOperation="lighter";
    soft(g,40,"rgba(255,236,180,.22)",function(g){ell(g,DX-80,CROWN+70,170,60,-.15);g.fill()});
    g.restore();
    /* little glossy pools of jameed on the crown */
    for(k=0;k<7;k++){var d=Math.sqrt(R())*.55;a=R()*6.2832;var P2=surf(Math.cos(a)*d,Math.sin(a)*d*.9),w=14+R()*22;
      soft(g,3,"rgba(255,251,238,.35)",function(g){path(g,blob(P2[0],P2[1],w,w*.36,9,.25,R));g.fill()})}
    return o;
  }

  /* ================= build: lamb on the bone ================= */
  function drawBone(g,s,a,R){
    var len=s*(1.15+R()*.35),th=s*.15,x0=s*.4;
    g.save();g.scale(1,.66);g.rotate(a);
    soft(g,s*.07,"rgba(46,22,4,.6)",function(g){g.beginPath();if(g.roundRect)g.roundRect(x0,-th+s*.07,len,th*2,th);else g.rect(x0,-th+s*.07,len,th*2);g.fill();ell(g,x0+len,s*.07,th*1.6,th*1.9);g.fill()});
    var gr=stops(g.createLinearGradient(0,-th*1.7,0,th*1.7),[[0,"#FBF1DC"],[.3,"#EBD7B0"],[.7,"#C9AA78"],[1,"#8E7048"]]);
    g.fillStyle=gr;g.beginPath();if(g.roundRect)g.roundRect(x0,-th,len,th*2,th);else g.rect(x0,-th,len,th*2);g.fill();
    path(g,[[x0+len-th*.6,-th*1.35],[x0+len+th*1.2,-th*1.15],[x0+len+th*1.55,0],[x0+len+th*1.2,th*1.2],[x0+len-th*.6,th*1.3],[x0+len-th*.9,0]]);g.fill();
    g.strokeStyle="rgba(130,100,60,.45)";g.lineWidth=.8;g.stroke();
    g.fillStyle="rgba(190,160,115,.5)";ell(g,x0+len+th*.75,th*.15,th*.4,th*.55);g.fill();
    g.fillStyle="rgba(255,255,250,.75)";ell(g,x0+len*.5,-th*.48,len*.34,th*.2);g.fill();
    /* cooked meat still clinging where the bone leaves the piece */
    g.fillStyle="rgba(150,84,40,.85)";path(g,blob(x0+s*.12,0,s*.2,th*1.25,8,.3,R));g.fill();
    g.restore();
  }
  function buildMeat(R,s,hasBone){
    var o=layer(-s*2.1,-s*1.5,s*4.2,s*3),g=o.g,k,ry=.62,pts=blob(0,-s*.12,s,s*ry,13,.16,R),H=s*.36;
    var boneA=(R()<.5?-1:1)*(.15+R()*.45)+(R()<.5?0:Math.PI);
    soft(g,s*.16,"rgba(40,16,2,.72)",function(g){ell(g,s*.1,s*.32,s*1.02,s*.34);g.fill()});
    if(hasBone)drawBone(g,s,boneA,R);
    /* rounded body: stacked, slightly shrinking slices lit from the upper left */
    var N=18;
    for(k=0;k<=N;k++){var t=k/N,sc=1-.2*Math.pow(t,2.2),yy=H*(1-t)*.9;g.save();g.translate(0,yy);g.scale(sc,sc);path(g,pts);
      var c0=mix([88,40,14],[226,158,88],Math.pow(t,.8)),c1=mix([56,24,8],[160,92,44],Math.pow(t,.9));
      g.fillStyle=stops(g.createRadialGradient(-s*.35,-s*.3,s*.05,0,0,s*1.15),[[0,rgb(mix(c0,[255,222,170],t*.3))],[.55,rgb(c0)],[1,rgb(c1)]]);g.fill();g.restore()}
    var top=pts.map(function(p){return [p[0]*.86,p[1]*.86]});
    g.save();path(g,top);g.clip();
    /* muscle lobes with creases between them */
    var lobes=[];for(k=0;k<3;k++){var la=R()*6.2832,lr=R()*.42;lobes.push([Math.cos(la)*s*lr,Math.sin(la)*s*ry*lr,s*(.42+R()*.2)])}
    lobes.forEach(function(lb){var lp=blob(lb[0],lb[1],lb[2],lb[2]*ry,10,.2,R);
      soft(g,s*.07,"rgba(96,40,12,.28)",function(g){g.lineWidth=s*.04;g.beginPath();var q0=lp[0],q1=lp[3],q2=lp[6];g.moveTo(q0[0],q0[1]);g.quadraticCurveTo(q1[0],q1[1],q2[0],q2[1]);g.stroke()});
      path(g,lp);g.fillStyle=stops(g.createRadialGradient(lb[0]-lb[2]*.35,lb[1]-lb[2]*.3,1,lb[0],lb[1],lb[2]*1.1),[[0,"rgba(246,200,140,.4)"],[.6,"rgba(214,150,84,.18)"],[1,"rgba(150,86,46,0)"]]);g.fill()});
    /* pulled, tender fibres */
    var th=R()*3.14;
    for(k=0;k<110;k++){var px=(R()*2-1)*s,py=(R()*2-1)*s*ry,an=th+(R()-.5)*.7,ln=s*(.06+R()*.2),dark=R()<.6;
      g.lineCap="round";g.lineWidth=s*(.012+R()*.016);
      g.strokeStyle=dark?"rgba(120,56,20,"+(.12+R()*.14).toFixed(2)+")":"rgba(255,224,186,"+(.1+R()*.18).toFixed(2)+")";
      g.beginPath();g.moveTo(px-Math.cos(an)*ln,py-Math.sin(an)*ln*ry);g.quadraticCurveTo(px+(R()-.5)*ln*.4,py+(R()-.5)*ln*.4,px+Math.cos(an)*ln,py+Math.sin(an)*ln*ry);g.stroke()}
    /* caramelised patches */
    for(k=0;k<5;k++){var cx2=(R()*2-1)*s*.8,cy2=(R()*2-1)*s*ry*.8,cw=s*(.12+R()*.2);
      soft(g,s*.09,"rgba(130,66,26,"+(.16+R()*.18).toFixed(2)+")",function(g){path(g,blob(cx2,cy2,cw,cw*.6,8,.3,R));g.fill()})}
    /* soft fat layer */
    if(R()<.6){var fa=R()*6.2832,fxp=Math.cos(fa)*s*.8,fyp=Math.sin(fa)*s*ry*.8;
      soft(g,s*.06,"rgba(246,226,192,.55)",function(g){path(g,blob(fxp,fyp,s*.38,s*.17,10,.25,R));g.fill()})}
    /* rim occlusion */
    path(g,top);g.lineJoin="round";g.lineWidth=s*.3;g.strokeStyle="rgba(90,40,14,.12)";g.stroke();
    /* jameed glaze */
    for(k=0;k<3;k++){var gx=(R()*2-1)*s*.45,gy=(R()*2-1)*s*ry*.45,gw=s*(.12+R()*.18);
      soft(g,s*.05,"rgba(255,244,224,.2)",function(g){path(g,blob(gx,gy,gw,gw*.5,8,.3,R));g.fill()})}
    /* moist highlights, kept subtle */
    g.globalCompositeOperation="lighter";
    soft(g,s*.14,"rgba(255,220,170,.12)",function(g){ell(g,-s*.3,-s*.24,s*.4,s*.14,-.25);g.fill()});
    g.lineCap="round";
    for(k=0;k<5;k++){var hx=-s*(.05+R()*.6),hy=-s*ry*(.05+R()*.5),hl=s*(.05+R()*.12);g.lineWidth=s*(.012+R()*.012);g.strokeStyle="rgba(255,236,205,"+(.14+R()*.18).toFixed(2)+")";
      g.beginPath();g.moveTo(hx-hl,hy+hl*.2);g.quadraticCurveTo(hx,hy-hl*.3,hx+hl,hy);g.stroke()}
    g.restore();
    g.save();g.translate(0,H*.9);path(g,pts);g.restore();g.lineWidth=1;g.strokeStyle="rgba(60,24,8,.35)";g.stroke();
    return o;
  }
  var MEAT=[[-.5,-.36,56,1],[.02,-.62,52,0],[.52,-.38,58,0],[-.66,.1,62,1],[.68,.08,60,0],[-.3,.02,60,0],[.3,-.04,58,1],[-.44,.5,66,0],[.08,.44,70,1],[.56,.5,64,1]];
  function buildMeats(R){
    var arr=[];
    MEAT.forEach(function(m,i){var P=surf(m[0],m[1]);arr.push({x:P[0],y:P[1]+4,rot:-m[0]*.18,l:buildMeat(R,m[2]*.9*(1+m[1]*.07),!!m[3]),d:i})});
    arr.sort(function(a,b){return a.y-b.y});
    arr.forEach(function(m,i){m.d=i});
    return arr;
  }

  /* ================= build: almonds, pine nuts, parsley ================= */
  function sprite(sz,draw){var o=layer(-sz/2,-sz/2,sz,sz);draw(o.g);return o}
  function buildTops(R){
    var spr={
      alm:[0,1,2].map(function(i){return sprite(26,function(g){
        soft(g,1.8,"rgba(50,24,4,.6)",function(g){g.beginPath();g.moveTo(1,-5.6);g.bezierCurveTo(7.4,-4.8,6.6,6.4,1,8.4);g.bezierCurveTo(-4.6,6.4,-5.4,-4.8,1,-5.6);g.fill()});
        g.beginPath();g.moveTo(0,-7);g.bezierCurveTo(6.6,-6,6,5.4,0,7.4);g.bezierCurveTo(-6,5.4,-6.6,-6,0,-7);
        g.fillStyle=stops(g.createLinearGradient(-4,-6,4,6),[[0,["#F8DFA6","#F3D497","#FBE6B8"][i]],[.5,["#D89A55","#C98845","#E0AE6C"][i]],[1,["#9A5A26","#8A4E20","#A8692F"][i]]]);g.fill();
        g.lineWidth=.6;g.strokeStyle="rgba(100,54,18,.7)";g.stroke();
        g.strokeStyle="rgba(120,66,24,.35)";g.beginPath();g.moveTo(0,-5.5);g.quadraticCurveTo(1.3,0,0,5.5);g.stroke();
        g.fillStyle="rgba(255,248,226,.7)";ell(g,-1.7,-2,.9,3,.1);g.fill()})}),
      sliv:[0,1].map(function(i){return sprite(26,function(g){
        soft(g,1.2,"rgba(60,30,6,.5)",function(g){ell(g,.8,1.2,8,1.9,0);g.fill()});
        g.beginPath();g.moveTo(-8.5,.3);g.quadraticCurveTo(-2,-2.6,8.2,-.6);g.quadraticCurveTo(2,2.4,-8.5,.3);
        g.fillStyle=stops(g.createLinearGradient(0,-2,0,2),[[0,"#FFF2D0"],[.6,i?"#EBCB8C":"#F0D59E"],[1,"#BF8C4E"]]);g.fill();g.lineWidth=.5;g.strokeStyle="rgba(150,100,50,.6)";g.stroke()})}),
      pine:[0,1].map(function(i){return sprite(14,function(g){
        soft(g,1,"rgba(60,30,6,.5)",function(g){ell(g,.5,.8,3.6,2,0);g.fill()});
        g.beginPath();g.moveTo(-4,0);g.bezierCurveTo(-3.6,-2.4,2,-2.2,4.2,0);g.bezierCurveTo(2,2.2,-3.6,2.4,-4,0);
        g.fillStyle=stops(g.createLinearGradient(0,-2,0,2),[[0,"#FFF8E4"],[.7,i?"#EDD8A8":"#F3E1B8"],[1,"#CFAF76"]]);g.fill();
        g.fillStyle="rgba(140,96,48,.8)";ell(g,3.6,0,.8,.6);g.fill()})}),
      herb:[0,1,2].map(function(i){return sprite(10,function(g){
        g.fillStyle=["#2F6B2E","#4E8F3C","#6FAA4C"][i];g.beginPath();g.moveTo(-2.6,-.6);g.lineTo(-.4,-2.4);g.lineTo(2.4,-1);g.lineTo(1.8,1.6);g.lineTo(-1.2,2);g.closePath();g.fill();
        g.fillStyle="rgba(200,240,170,.4)";ell(g,-.4,-.8,.9,.4);g.fill()})})
    };
    var items=[],kinds=[["alm",64],["sliv",16],["pine",52],["herb",64]];
    kinds.forEach(function(kd){for(var i=0;i<kd[1];i++){var r=Math.pow(R(),.75)*.9,a=R()*6.2832,P=surf(r*Math.cos(a),r*Math.sin(a));
      if(Math.abs(P[0]-PX)<16&&Math.abs(P[1]-BASEY)<10)continue;
      var list=spr[kd[0]];items.push({s:list[(R()*list.length)|0],x:P[0],y:P[1]-2,rot:R()*6.2832,sc:(kd[0]==="herb"?.8+R()*.6:kd[0]==="alm"?1.05+R()*.3:1.15+R()*.3),spin:(R()<.5?-1:1)*(2+R()*3),d:R(),drop:90+R()*90})}});
    items.sort(function(a,b){return a.y-b.y});
    return items;
  }

  /* ================= build: steam, collar, dust ================= */
  function buildSteam(){var o=layer(-50,-150,100,170),g=o.g;
    soft(g,14,"rgba(255,250,240,.55)",function(g){g.lineCap="round";g.lineWidth=13;g.beginPath();g.moveTo(0,10);g.bezierCurveTo(-22,-25,22,-55,0,-85);g.bezierCurveTo(-16,-108,10,-122,2,-140);g.stroke()});
    return o}
  function buildCollar(R){var o=layer(PX-30,BASEY-16,60,30),g=o.g,k;
    soft(g,4,"rgba(90,50,10,.45)",function(g){ell(g,PX+2,BASEY+3,16,5);g.fill()});
    for(k=0;k<46;k++){var a=R()*6.2832,r=Math.sqrt(R()),x=PX+Math.cos(a)*r*15,y=BASEY+Math.sin(a)*r*5-(1-r)*4;
      grain(g,x,y,R()*6.28,mix(R_MID,R_LITE,.3+R()*.6),.5,.9)}
    return o}
  function buildDot(){var o=layer(-16,-16,32,32),g=o.g,gr=stops(g.createRadialGradient(0,0,0,0,0,16),[[0,"rgba(255,236,190,1)"],[.25,"rgba(240,200,120,.55)"],[1,"rgba(233,190,110,0)"]]);g.fillStyle=gr;g.fillRect(-16,-16,32,32);return o}

  /* ================= the flags (vector, drawn on canvas) ================= */
  var FLAG=null, FLW=236;
  function buildFlag(lang){
    var W=FLW,H=lang==="ar"?Math.round(W/2):Math.round(W/1.9),o=layer(0,0,W,H),g=o.g,i;
    if(lang==="ar"){
      g.fillStyle="#0B0B0B";g.fillRect(0,0,W,H/3+.6);g.fillStyle="#FFFFFF";g.fillRect(0,H/3,W,H/3+.6);g.fillStyle="#007A3D";g.fillRect(0,2*H/3,W,H/3);
      g.fillStyle="#CE1126";g.beginPath();g.moveTo(0,0);g.lineTo(W/2,H/2);g.lineTo(0,H);g.closePath();g.fill();
      g.fillStyle="#FFFFFF";star(g,H*.309,H/2,7,H*.075,H*.075*.46,-Math.PI/2);g.fill();
    }else{
      var sh=H/13;for(i=0;i<13;i++){g.fillStyle=i%2?"#FFFFFF":"#B22234";g.fillRect(0,i*sh,W,sh+.6)}
      var cw=H*.76,ch=sh*7;g.fillStyle="#3C3B6E";g.fillRect(0,0,cw,ch);g.fillStyle="#FFFFFF";
      for(var row=0;row<9;row++){var nn=row%2?5:6;for(var k=0;k<nn;k++){var x=cw/12*(row%2?2*k+2:2*k+1),y=ch/10*(row+1);star(g,x,y,5,H*.0308,H*.0308*.382,-Math.PI/2);g.fill()}}
    }
    /* woven fabric texture */
    g.globalAlpha=.035;g.fillStyle="#FFF";for(i=0;i<H;i+=1.4)g.fillRect(0,i,W,.45);g.globalAlpha=1;
    /* hem at the hoist */
    g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,0,5,H);g.fillStyle="rgba(255,255,255,.12)";g.fillRect(5,0,1,H);
    FLAG={c:o.c,w:W,h:H,lang:lang};
  }
  var NST=84, XS=new Float32Array(NST+1), ZS=new Float32Array(NST+1);
  function drawFlag(fg,tw,grow,unf){
    var F=FLAG,W=F.w,H=F.h,x0=PX+3,y0=POLETOP+8,du=1/NST,i,u;
    var amp=W*.085*grow;
    for(i=0;i<=NST;i++){u=i*du;ZS[i]=amp*Math.pow(u,1.1)*(Math.sin(9.2*u-6.6*tw)+.32*Math.sin(17*u-10.4*tw+1.7))}
    XS[0]=0;var dxw=W*du*unf;for(i=0;i<NST;i++){var dz=ZS[i+1]-ZS[i];XS[i+1]=XS[i]+dxw*dxw/Math.sqrt(dxw*dxw+dz*dz)}
    var sw=F.c.width/NST;
    for(i=0;i<NST;i++){u=(i+.5)*du;
      var dy=H*(.045*grow*u*Math.sin(7.4*u-6.6*tw+.9))+H*.05*u*u*(1.2-grow),sy=1-.035*u*grow*(1+Math.cos(9.2*u-6.6*tw)),w=XS[i+1]-XS[i]+.9,yy=y0+dy+H*(1-sy)*.5,hh=H*sy,xx=x0+XS[i];
      fg.drawImage(F.c,Math.min(i*sw,F.c.width-sw),0,sw,F.c.height,xx,yy,w,hh);
    }
    /* light & shade of the folds, as one smooth gradient over the cloth */
    var tot=XS[NST]||1,gr=fg.createLinearGradient(x0,0,x0+tot,0);
    for(i=0;i<NST;i+=2){var sl=clamp((ZS[i+1]-ZS[i])/dxw*2.4,-1,1);
      gr.addColorStop(XS[i]/tot,sl<0?"rgba(255,246,226,"+(-sl*.3).toFixed(3)+")":"rgba(18,6,0,"+(sl*.46).toFixed(3)+")")}
    fg.save();fg.globalCompositeOperation="source-atop";fg.fillStyle=gr;fg.fillRect(x0-2,y0-H,tot+6,H*3);fg.restore();
  }
  function drawPole(g){
    var top=POLETOP,bot=BASEY+8;
    g.fillStyle=stops(g.createLinearGradient(PX-3.4,0,PX+3.4,0),[[0,"#5A3D10"],[.3,"#F8E6AE"],[.55,"#C99A48"],[1,"#4E340C"]]);
    g.fillRect(PX-3.2,top,6.4,bot-top);
    g.fillStyle="rgba(255,252,236,.6)";g.fillRect(PX-1.6,top+6,.9,bot-top-10);
    /* finial */
    g.fillStyle=stops(g.createLinearGradient(PX-6,0,PX+6,0),[[0,"#6E4C16"],[.4,"#FFF1C4"],[1,"#7A5618"]]);g.fillRect(PX-5.5,top-3,11,5);
    var fg=stops(g.createRadialGradient(PX-3,top-14,1,PX,top-11,10),[[0,"#FFFBE6"],[.3,"#F2D38C"],[.75,"#B5842F"],[1,"#5E3F10"]]);
    g.fillStyle=fg;g.beginPath();g.arc(PX,top-11,9,0,6.2832);g.fill();
    g.fillStyle="#E9C985";g.beginPath();g.moveTo(PX,top-29);g.lineTo(PX+2.4,top-19);g.lineTo(PX-2.4,top-19);g.closePath();g.fill();
    /* rings holding the flag */
    g.strokeStyle="#E9C985";g.lineWidth=1.6;ell(g,PX+1,top+11,4.6,2.2);g.stroke();ell(g,PX+1,top+8+FLAG.h-4,4.6,2.2);g.stroke();
  }

  /* ================= build all ================= */
  var DUST=[];
  function build(){
    if(!ctx)return false;
    var cssW=cv.clientWidth||Math.min(880,innerWidth*.94),dpr=Math.min(2,window.devicePixelRatio||1),key=Math.round(cssW)+"@"+dpr;
    if(L&&KEY===key)return true;
    S=Math.max(.35,cssW*dpr/VW);KEY=key;
    cv.width=Math.round(VW*S);cv.height=Math.round(VH*S);
    var R=rng(20261122);
    L={orn:buildOrnament(),tray:buildTray(R),bread:buildBread(R),rice:buildRice(R),meats:buildMeats(R),tops:buildTops(R),steam:buildSteam(),collar:buildCollar(R),dot:buildDot(),
       fl:layer(PX-20,POLETOP-40,330,250),bake:null};
    /* the mansaf is served complete: rice, lamb, almonds, pine nuts & parsley are baked once into one still image */
    L.bake=layer(20,180,960,570);drawPlate(L.bake.g,1e9);
    L.fg=layer(0,0,VW,VH); /* the falling flag is drawn here, then softly faded at the top edge so it never appears with a hard cut */
    DUST=[];for(var i=0;i<54;i++)DUST.push({x:R()*VW,y:R()*VH,r:.6+Math.pow(R(),3)*3.4,sp:6+R()*20,ph:R()*6.28,a:.25+R()*.6,dr:(R()-.5)*8});
    FLAG=null;
    return true;
  }

  /* ================= choreography ================= */
  var T={tray:[80,1000],bread:[420,940],rice:[560,1350],meat:1080,meatStep:80,meatDur:540,tops:1760,topsSpan:620,topDur:460,pole:2420,fall:460,unf:820,title:3050,apply:1250,end:5600};
  function drawPlate(g,t){
    var p,a,i;
    p=eOut5(E(t,T.tray[0],T.tray[1]));
    if(p>0){g.save();g.globalAlpha=Math.min(1,p*1.8);g.translate(TX,TY);var sc=.82+.18*p;g.scale(sc,sc);g.translate(-TX,-TY+(1-p)*170);put(g,L.tray);g.restore()}
    a=E(t,T.bread[0],T.bread[0]+220);
    if(a>0){p=eBack(E(t,T.bread[0],T.bread[1]));g.save();g.globalAlpha=a;g.translate(TX,TY);g.scale(.55+.45*p,.55+.45*p);g.translate(-TX,-TY);put(g,L.bread);g.restore()}
    a=E(t,T.rice[0],T.rice[0]+200);
    if(a>0){p=E(t,T.rice[0],T.rice[1]);var qy=eBack(p),qx=.72+.28*eOut(p);g.save();g.globalAlpha=a;g.translate(DX,DY+DRY*.5);g.scale(qx,Math.max(.02,qy));g.translate(-DX,-(DY+DRY*.5));put(g,L.rice);g.restore()}
    for(i=0;i<L.meats.length;i++){var m=L.meats[i],st=T.meat+m.d*T.meatStep,f=E(t,st,st+T.meatDur);if(f<=0)continue;
      var y=0,sx=1,sy=1,al=Math.min(1,f*4);
      if(f<.58){var k=f/.58;y=-280*(1-k*k)}else{var k2=(f-.58)/.42,sq=Math.exp(-k2*4.5)*Math.cos(k2*9);sy=1-.15*sq;sx=1+.08*sq}
      g.save();g.globalAlpha=al;g.translate(m.x,m.y+y);g.rotate(m.rot*(f<.58?1.6:1));g.scale(sx,sy);put(g,m.l);g.restore()}
    var tp=L.tops;
    for(i=0;i<tp.length;i++){var it=tp[i],s0=T.tops+it.d*T.topsSpan,f2=E(t,s0,s0+T.topDur);if(f2<=0)continue;
      var yy=0;if(f2<.7){var kk=f2/.7;yy=-it.drop*(1-kk*kk)}else{var k3=(f2-.7)/.3;yy=-7*Math.sin(k3*Math.PI)*(1-k3*.4)}
      g.save();g.globalAlpha=Math.min(1,f2*5);g.translate(it.x,it.y+yy);g.scale(it.sc,it.sc*.8);g.rotate(it.rot+(1-eOut(f2))*it.spin);put(g,it.s);g.restore()}
  }
  function sweep(g,t,t0,dur,alpha){
    var f=E(t,t0,t0+dur);if(f<=0||f>=1)return;
    var x=-260+f*1520;
    g.save();trayEll(g,1);g.clip();g.globalCompositeOperation="lighter";g.translate(x,0);g.transform(1,0,-.45,1,0,0);
    g.fillStyle=stops(g.createLinearGradient(-110,0,110,0),[[0,"rgba(255,240,200,0)"],[.5,"rgba(255,240,200,"+alpha+")"],[1,"rgba(255,240,200,0)"]]);g.fillRect(-110,TY-TRY,220,TRY*2+40);g.restore();
  }
  /* Flag-only choreography (real milliseconds):
       0-450      the finished mansaf settles in softly (no pieces falling)
       380-1180   the flag glides down from above and eases onto the crown of rice
       1180-2100  it settles without a bounce and the cloth unfurls into a calm wave */
  var FX={plate:450,drop0:380,land:1180,unf:920,calm:1500};
  function eIO(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function render(t,tw){
    var g=ctx;g.setTransform(S,0,0,S,0,0);g.clearRect(0,0,VW,VH);
    var gp=eOut(E(t,0,700)),i,LAND=FX.land;
    /* warm light behind the tray */
    g.globalAlpha=gp;
    g.fillStyle=stops(g.createRadialGradient(500,420,10,500,420,330),[[0,"rgba(255,200,120,.30)"],[.5,"rgba(214,140,66,.12)"],[1,"rgba(160,90,40,0)"]]);g.fillRect(0,0,VW,VH);
    /* slowly turning ornament */
    g.save();g.globalAlpha=gp*.85;g.translate(500,410);g.rotate(tw*.025);var os=.94+.06*gp;g.scale(os,os);put(g,L.orn);g.restore();
    /* the complete plate, already dressed */
    var pp=eOut(E(t,0,FX.plate));
    g.save();g.globalAlpha=Math.min(1,pp*1.4);g.translate(TX,TY);var ps=.965+.035*pp;g.scale(ps,ps);g.translate(-TX,-TY+(1-pp)*14);put(g,L.bake);g.restore();
    g.globalAlpha=1;
    sweep(g,t,LAND+120,1300,.26);
    /* gentle steam */
    var so=E(t,250,1100);
    if(so>0){for(i=0;i<3;i++){var ph=(tw*.22+i/3)%1,sx=[-100,12,118][i];
      g.save();g.globalAlpha=Math.sin(ph*Math.PI)*.32*so;g.translate(DX+sx+Math.sin(tw*1.1+i*2)*6,CROWN+40-ph*90+[30,0,30][i]);var ss=.75+ph*.5;g.scale(ss*(i===1?1:-1),ss);put(g,L.steam);g.restore()}}
    /* the flag: a single smooth descent, soft landing, calm unfurl */
    if(t>FX.drop0&&FLAG){
      var f=E(t,FX.drop0,LAND),fe=eIO(f)*.35+eOut(f)*.65,dropY=-(1-fe)*430,fa=eOut(E(t,FX.drop0,FX.drop0+300));
      var ws=t>LAND?(t-LAND)/1000:0,rot=t>LAND?.018*Math.exp(-ws*6)*Math.sin(ws*9):-.03*(1-fe);
      var unf=t<LAND?.42+.14*fe:.56+.44*eIO(E(t,LAND,LAND+FX.unf)),grow=t<LAND?1.12:lerp(1.12,1,eOut(E(t,LAND,LAND+FX.calm)));
      /* soft contact shadow growing on the rice as the pole comes down */
      var sh=eIO(E(t,FX.drop0+250,LAND));
      if(sh>0){g.save();g.globalAlpha=sh*.55;soft(g,6,"rgba(80,44,8,.7)",function(g){ell(g,PX+3,BASEY+3,10+16*(1-sh),3.6+5*(1-sh));g.fill()});g.restore()}
      var q=L.fg.g;q.setTransform(S,0,0,S,0,0);q.globalCompositeOperation="source-over";q.globalAlpha=1;q.clearRect(0,0,VW,VH);
      q.save();q.translate(PX,BASEY+dropY);q.rotate(rot);q.translate(-PX,-BASEY);
      var fl=L.fl;fl.g.setTransform(S,0,0,S,-fl.x*S,-fl.y*S);fl.g.clearRect(fl.x,fl.y,fl.w,fl.h);drawFlag(fl.g,tw,grow,unf);
      q.save();q.shadowColor="rgba(16,6,0,.38)";q.shadowBlur=16*S;q.shadowOffsetX=8*S;q.shadowOffsetY=14*S;put(q,fl);q.restore();
      drawPole(q);
      q.restore();
      if(t<LAND+50){q.globalCompositeOperation="destination-in";q.fillStyle=stops(q.createLinearGradient(0,0,0,36),[[0,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,1)"]]);q.fillRect(0,0,VW,VH);q.globalCompositeOperation="source-over"}
      g.save();g.globalAlpha=fa;put(g,L.fg);g.restore();
      if(t>LAND-30){
        var cf=eOut(E(t,LAND-30,LAND+380));g.save();g.globalAlpha=cf;g.translate(PX,BASEY);var cs=.6+.4*cf;g.scale(cs,cs);g.translate(-PX,-BASEY);put(g,L.collar);g.restore();
      }
    }
    /* a few slow motes of gold dust */
    g.globalCompositeOperation="lighter";
    for(i=0;i<DUST.length;i+=2){var d=DUST[i],yy=((d.y-tw*d.sp*.6)%VH+VH)%VH,xx=d.x+Math.sin(tw*.5+d.ph)*d.dr*3,al=gp*d.a*.45*(.6+.4*Math.sin(tw*1.4+d.ph));
      g.globalAlpha=al;var rr=d.r*3;g.drawImage(L.dot.c,xx-rr,yy-rr,rr*2,rr*2)}
    /* glints on the brass once the flag is planted */
    if(t>LAND+400){var gl=[[150,560,0],[842,486,.7],[640,690,1.4],[330,400,2.1]];
      for(i=0;i<gl.length;i++){var ph2=((tw+gl[i][2])%2.8)/2.8;if(ph2>.5)continue;var s2=Math.sin(ph2*2*Math.PI);
        g.globalAlpha=s2*.7;g.fillStyle="#FFF4D6";star(g,gl[i][0],gl[i][1],4,12*s2,1.6,ph2*1.6);g.fill()}}
    g.globalAlpha=1;g.globalCompositeOperation="source-over";
  }

  /* ================= public entry: called by setLang =================
     Calm choreography (~2.5s total):
       0-300ms   overlay opens as a circle from the tapped button
       ~320ms    new language is applied behind the now fully opaque overlay
       380-2100  the complete mansaf is shown; only the flag descends and unfurls
       >=2150ms  once fonts are ready, the overlay fades out in 340ms onto the page */
  var RT={cover:320,title:1250,min:2150,cap:3000,out:340};
  var busy=false,raf=0,skipFn=null,px=null,py=null,pt=0;
  document.addEventListener("pointerdown",function(e){px=e.clientX;py=e.clientY;pt=performance.now()},true);
  var FONTS={ar:["300 16px Tajawal","400 16px Tajawal","500 16px Tajawal","700 16px Tajawal","400 32px Amiri","700 32px Amiri"],
             en:["400 16px Montserrat","500 16px Montserrat","600 16px Montserrat","400 32px 'Playfair Display'","italic 400 32px 'Playfair Display'"]};
  var fontCache={};
  function fontsFor(to){
    if(fontCache[to])return fontCache[to];
    if(!document.fonts||!document.fonts.load)return Promise.resolve();
    var txt=to==="ar"?"أهلاً وسهلاً بكم في مطعم نصّار":"Welcome to Central Nassar";
    return fontCache[to]=Promise.all(FONTS[to].map(function(f){return document.fonts.load(f,txt).catch(function(){})}));
  }
  function stopScroll(e){if(busy){e.preventDefault();e.stopPropagation()}}
  root.addEventListener("wheel",stopScroll,{passive:false});
  root.addEventListener("touchmove",stopScroll,{passive:false});
  window.__cnLangFx=function(to,apply){
    if(busy)return;
    if(!ctx){apply();return}
    busy=true;
    var ok=false;
    titleB.className=to==="ar"?"ar":"";titleS.className=to==="ar"?"ar":"";
    titleB.textContent=to==="ar"?"أهلاً وسهلاً":"Welcome";
    titleS.textContent=to==="ar"?"العربية · سفرة أردنية من قلب عمّان":"English · a Jordanian table, from the heart of Amman";
    var near=px!=null&&performance.now()-pt<1500;
    root.style.setProperty("--mx",(near?px:innerWidth/2)+"px");root.style.setProperty("--my",(near?py:innerHeight/2)+"px");
    root.classList.remove("on","out","titled");
    try{ok=build();if(!FLAG||FLAG.lang!==to)buildFlag(to)}catch(e){ok=false}
    if(!ok){busy=false;apply();return}
    var fontsP=fontsFor(to);
    var D=REDUCE?{cover:0,title:0,min:320,cap:900,out:180}:RT;
    var applied=false,ready=false,paints=0,done=false,t0=0;
    function doApply(){
      if(applied)return;applied=true;
      try{apply()}catch(e){}
      var fr=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
      Promise.all([fontsP,fr]).then(function(){ready=true},function(){ready=true});
    }
    function finish(){
      if(done)return;done=true;doApply();root.classList.add("out");
      setTimeout(function(){cancelAnimationFrame(raf);root.classList.remove("on","out","titled");busy=false},D.out+40);
    }
    skipFn=finish;
    function tick(now){
      if(!t0)t0=now;
      var e=now-t0;
      if(e>=D.cover)doApply();
      if(applied)paints++;
      if(e>D.title)root.classList.add("titled");
      render(REDUCE?1e9:e,e/1000*1.25);
      if(e>D.cap||(e>D.min&&ready&&paints>2))finish();
      if(!done||root.classList.contains("on"))raf=requestAnimationFrame(tick);
    }
    render(0,0);
    void root.offsetWidth;root.classList.add("on");
    raf=requestAnimationFrame(tick);
    /* safety nets if frames are throttled (background tab) */
    setTimeout(doApply,D.cover+250);setTimeout(finish,D.cap+600);
  };
  /* debug/preview hook (harmless): render a given moment (real ms) */
  window.__cnLangFx.frame=function(to,ms){build();if(!FLAG||FLAG.lang!==to)buildFlag(to);root.classList.add("on");if(ms>RT.title)root.classList.add("titled");render(ms,ms/1000*1.25)};
  /* pre-build the artwork and warm both languages' fonts while idle, so the first switch is instant */
  (window.requestIdleCallback||function(cb){setTimeout(cb,1)})(function(){setTimeout(function(){
    try{if(!busy)build()}catch(e){}
    fontsFor("ar");fontsFor("en");
  },1200)});
  root.addEventListener("click",function(){if(skipFn&&busy)skipFn()});
  document.addEventListener("keydown",function(e){
    if(!busy)return;
    if(e.key==="Escape"&&skipFn){skipFn();return}
    if([" ","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].indexOf(e.key)>-1)e.preventDefault();
  });
})();
