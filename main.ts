// Spreadsheet.
import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=c=>({e:c}),e=v=>v&&typeof v=='object'&&typeof v.e=='string',F=x=>isFinite(x)?x:E('#NUM!'),K=v=>v===null?3:typeof v=='number'?0:typeof v=='string'?1:2,H=v=>e(v)?v:Math.trunc(v),C=(a,l,h)=>a.length>=l&&a.length<=h,Y=(v,t)=>v===null?typeof t=='number'?0:typeof t=='string'?'':false:v;
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function N(v){if(typeof v=='number')return v;if(v===null)return 0;if(e(v))return v;if(typeof v=='boolean')return+v;const m=NR.exec(v);return m?+m[1]/(m[2]?100:1):E('#VALUE!');}
function T(v){if(typeof v=='string')return v;if(v===null)return '';if(e(v))return v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return ''+ +v.toPrecision(15);}
function B(v){if(typeof v=='boolean')return v;if(e(v))return v;if(v===null)return false;if(typeof v=='number')return!!v;return{TRUE:true,FALSE:false}[v.toUpperCase()]??E('#VALUE!');}
function Z(a,b){a=Y(a,b);b=Y(b,a);const x=K(a),y=K(b);if(x!=y)return x<y?-1:1;if(x==1){const s=a.toLowerCase(),t=b.toLowerCase();return(s>t)-(s<t);}return(a>b)-(a<b);}
function D(y,m,d){y-=m<=2?1:0;const q=~~(y/400),o=y-q*400;return q*146097+o*365+~~(o/4)-~~(o/100)+~~((153*(m>2?m-3:m+9)+2)/5)+d-1-719468;}
function G(z){z+=719468;const q=~~(z/146097),o=z-q*146097,y=~~((o-~~(o/1460)+~~(o/36524)-~~(o/146096))/365),d=o-(365*y+~~(y/4)-~~(y/100)),p=~~((5*d+2)/153),m=p+(p<10?3:-9);return[y+q*400+(m<=2?1:0),m,d-~~((153*p+2)/5)+1];}
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function L(s){const t=[];let m;TK.lastIndex=0;while(TK.lastIndex<s.length&&(m=TK.exec(s)))t.push(m[1]?['n',+m[1]]:m[2]?['s',m[2].slice(1,-1).replace(/""/g,'"')]:m[3]?['r',m[3].replaceAll('$','')]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]]);return t;}
function P(s){const t=L(s);let i=0;const o=v=>t[i]&&t[i][0]=='o'&&t[i][1]==v;const b=(n,x)=>()=>{let a=n();while(t[i]&&t[i][0]=='o'&&x.includes(t[i][1])){const p=t[i++][1];a=['b',p,a,n()]}return a};
const q=()=>{const z=t[i++];if(z[0]=='n'||z[0]=='s')return['l',z[1]];if(z[0]=='r'){const p=z[1].split(':'),g=y=>[y.charCodeAt(0)-64,+y.slice(1)],a=g(p[0]),h=g(p[1]||p[0]);return[p.length==1?'r':'g',Math.min(a[0],h[0]),Math.min(a[1],h[1]),Math.max(a[0],h[0]),Math.max(a[1],h[1])];}if(z[0]=='w'){if(o('(')){i++;const a=[];if(!o(')')){a.push(k());while(o(',')){i++;a.push(k())}}i++;return['f',z[1],...a];}if(z[1]=='TRUE'||z[1]=='FALSE')return['l',z[1]=='TRUE'];return['w',z[1]];}const a=k();i++;return a;};
const u=()=>{if(o('-')||o('+')){const z=t[i++][1];return['u',z,u()]}return q()};
const c=()=>{let a=u();while(o('%')){i++;a=['p',a]}return a};
const w=b(c,'^'),v=b(w,'*/'),m=b(v,'+-'),d=b(m,'&'),k=b(d,['=','<>','<','>','<=','>=']);
const r=k();return r;}
const S=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+v;
function W(text){
const M={};
for(const ln of text.split('\n')){if(!ln)continue;const p=ln.split('\t'),f=p[0],ct=p[1],c=f.charCodeAt(0)-64,r=+f.slice(1),g=ct[0]=='=';const x={f,c,r,a:g?P(ct.slice(1)):null,v:g?undefined:ct[0]=="'"?ct.slice(1):ct=='TRUE'?true:ct=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct};M[r*32+c]=x;}
const A=Object.values(M).filter(x=>x.a);
const w=(n,s)=>{if(n[0]=='r'||n[0]=='g'){for(const y of A)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])s.add(y.r*32+y.c);}else for(const c of n)if(Array.isArray(c))w(c,s);};
const Q=new Set();
for(const x of A){const k0=x.r*32+x.c,a=new Set([k0]);for(const k of a){const s=new Set();w(M[k].a,s);for(const d of s){if(d==k0)Q.add(k0);a.add(d);}}}
const V=(c,r)=>{const k=r*32+c,x=M[k];if(!x)return null;if(!x.a)return x.v;if(Q.has(k))return E('#CIRC!');if(x.v===undefined)x.v=X(x.a)??0;return x.v;};
const R2=n=>n[0]=='g'||n[0]=='r'?n.slice(1):null;
const A2=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));return o;};
const M2=a=>{const o=[];for(const x of a){const q=R2(x);if(q){for(const v of A2(q)){if(e(v))return v;if(typeof v=='number')o.push(v);}}else{const v=N(X(x));if(e(v))return v;o.push(v);}}return o;};
const L2=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(e(x)||K(x)!=K(v))continue;const o=Z(x,v);if(t==0){if(o==0)return k;}else if(o*t<=0)f=k;else break;}return f;};
const J=a=>H(N(X(a)));
const Q2=(a,f)=>{const x=M2(a);return e(x)?x:f(x);};
function d(a,l){if(!C(a,1,2))return E('#VALUE!');const t=T(X(a[0]));if(e(t))return t;const n=a.length==2?J(a[1]):1;if(e(n))return n;if(n<0)return E('#VALUE!');return l?t.slice(0,n):n==0?'':t.slice(-n);}
function p(a,k){if(!C(a,1,1))return E('#VALUE!');let n=N(X(a[0]));if(e(n))return n;n=~~n;if(n<61||n>2958465)return E('#NUM!');return G(n-25569)[k];}
const Z2={
SUM:a=>Q2(a,x=>F(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>Q2(a,x=>x.length?F(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')),
MIN:a=>Q2(a,x=>x.length?Math.min(...x):0),
MAX:a=>Q2(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=R2(x);if(q){for(const v of A2(q))if(typeof v=='number')n++;}else{const v=X(x);if(typeof v=='number'||typeof v=='boolean')n++;else if(typeof v=='string'&&!e(N(v)))n++;}}return n;},
IF:a=>{if(!C(a,2,3))return E('#VALUE!');const c=B(X(a[0]));if(e(c))return c;return c?X(a[1]):a.length==3?X(a[2]):false;},
VLOOKUP:a=>{if(!C(a,3,4))return E('#VALUE!');const v=X(a[0]);if(e(v))return v;if(v===null)return E('#N/A');const q=R2(a[1]);if(!q)return E('#VALUE!');const c=J(a[2]);if(e(c))return c;const y=a.length==4?B(X(a[3])):true;if(e(y))return y;if(c<1)return E('#VALUE!');if(c>q[2]-q[0]+1)return E('#REF!');const k=L2(v,A2([q[0],q[1],q[0],q[3]]),+y);if(k<0)return E('#N/A');return V(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(!C(a,2,3))return E('#VALUE!');const q=R2(a[0]);if(!q)return E('#VALUE!');let r=J(a[1]);if(e(r))return r;let c=1;if(a.length==3){c=J(a[2]);if(e(c))return c;}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return E('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E('#REF!');return V(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(!C(a,2,3))return E('#VALUE!');const v=X(a[0]);if(e(v))return v;if(v===null)return E('#N/A');const q=R2(a[1]);if(!q)return E('#VALUE!');let t=a.length==3?J(a[2]):1;if(e(t))return t;if(q[1]!=q[3]&&q[0]!=q[2])return E('#N/A');const k=L2(v,A2(q),t);return k<0?E('#N/A'):k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=R2(x);for(const v of q?A2(q):[X(x)]){if(e(v))return v;s+=T(v);}}return s;},
LEFT:a=>d(a,1),
RIGHT:a=>d(a,0),
LEN:a=>{if(!C(a,1,1))return E('#VALUE!');const t=T(X(a[0]));return e(t)?t:t.length;},
DATE:a=>{if(!C(a,3,3))return E('#VALUE!');const p=a.map(J),z=p.find(e);if(z)return z;if(p[0]<1900||p[0]>9999)return E('#NUM!');const m=p[0]*12+p[1]-1,y=~~(m/12),s=D(y,m-y*12+1,1)+p[2]-1+25569;if(s<61||s>2958465)return E('#NUM!');return s;},
YEAR:a=>p(a,0),
MONTH:a=>p(a,1),
DAY:a=>p(a,2),
};
function U(op,a,b){
if(e(a))return a;if(e(b))return b;
if(op=='&')return T(a)+T(b);
if(op=='='||op=='<>'||op=='<'||op=='>'||op=='<='||op=='>='){const o=Z(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;}
const x=N(a);if(e(x))return x;const y=N(b);if(e(y))return y;
if(op=='/')return y==0?E('#DIV/0!'):F(x/y);
if(op=='^'){if(x==0&&y==0)return E('#NUM!');if(x==0&&y<0)return E('#DIV/0!');const z=x**y;return z!=z?E('#NUM!'):F(z);}
return F(op=='+'?x+y:op=='-'?x-y:x*y);
}
function X(n){
switch(n[0]){
case 'l':return n[1];
case 'r':return V(n[1],n[2]);
case 'g':return E('#VALUE!');
case 'w':return E('#NAME?');
case 'u':{const v=X(n[2]);if(n[1]=='+')return v;const x=N(v);return e(x)?x:-x;}
case 'p':{const x=N(X(n[1]));return e(x)?x:x/100;}
case 'f':return Object.hasOwn(Z2,n[1])?Z2[n[1]](n.slice(2)):E('#NAME?');
case 'b':return U(n[1],X(n[2]),X(n[3]));
}
}
return A.map(x=>x.f+'\t'+S(V(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',W(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
