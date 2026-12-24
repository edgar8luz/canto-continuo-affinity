// @id canto-continuo
// @title Canto Contínuo - Corner Smoothing
// @description Adjust radius and corner smoothing independently on vector shapes or selected nodes, with live preview.
// @author edgar8luz
// @version 0.2.2
// @updated 2026-12-24
// @affinity 3.3.4
// @changelog Added an English dialog and retained the Portuguese edition. Geometry unchanged.
// @changelog Updated the artwork and guides with a blue palette.
// @homepage https://github.com/edgar8luz/canto-continuo-affinity
// @github https://github.com/edgar8luz/canto-continuo-affinity
// @tags vector, corners, design, utility
/*
 * Canto Contínuo 0.2.2 beta · Affinity 3.3.4 · edgar8luz
 * SPDX-License-Identifier: MIT
 * Save in the Script Editor as CommonJS, with Run as module disabled.
 * No network, filesystem, AI or dynamic code generation permissions needed.
 * Geometry comes from the document paths. The result is a vector copy.
 */
/*
MIT License

Copyright (c) 2026 edgar8luz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
'use strict';
(function(){
const {Document}=require('/document.js');
const {Selection,SubSelectionType}=require('/selections.js');
const {CurveBuilder,PolyCurve,CurveNodeType}=require('/geometry.js');
const {PolyCurveNodeDefinition}=require('/nodes.js');
const {Dialog,DialogResult}=require('/dialog.js');
const {UnitType}=require('/units.js');
const {DocumentCommand,CompoundCommandBuilder,AddChildNodesCommandBuilder,InsertionMode}=require('/commands.js');
// Geometria em pixels do documento. Cada trecho é uma Bézier cúbica.
// Canto entre retas: transições de curvatura progressiva, arco e transição.
// Nenhum acesso a camadas, arquivos, rede ou serviços externos neste módulo.
function motorDeCantos(){
    const PI=Math.PI, EPS=1e-8;
    const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
    const times=(v,t)=>[t*v[0],t*v[1]], go=(p,u,d)=>add(p,times(u,d));
    const dot=(u,v)=>u[0]*v[0]+u[1]*v[1], cross=(u,v)=>u[0]*v[1]-u[1]*v[0];
    const len=u=>Math.hypot(u[0],u[1]), dist=(a,b)=>len(sub(a,b));
    const unit=u=>len(u)>EPS?times(u,1/len(u)):null;
    const angle=(u,v)=>Math.atan2(cross(u,v),dot(u,v));
    const rotate=(u,t)=>[u[0]*Math.cos(t)-u[1]*Math.sin(t),u[1]*Math.cos(t)+u[0]*Math.sin(t)];
    const mix=(a,b,t)=>go(a,sub(b,a),t);
    const line=(a,b)=>[a,mix(a,b,1/3),mix(a,b,2/3),b];
    const finite=v=>Number.isFinite(v[0])&&Number.isFinite(v[1]);
    function straight(c){
        const d=sub(c[3],c[0]),h=len(d);
        if(h<=EPS)return false;
        const a=sub(c[1],c[0]),b=sub(c[2],c[0]),tol=Math.max(1e-8,h*1e-9)*h;
        return Math.abs(cross(a,d))<=tol&&Math.abs(cross(b,d))<=tol&&
            dot(a,d)>=-tol&&dot(b,d)<=h*h+tol&&dot(a,d)<=dot(b,d)+tol;
    }
    function split(c,t){
        const a=mix(c[0],c[1],t), b=mix(c[1],c[2],t), d=mix(c[2],c[3],t);
        const e=mix(a,b,t), f=mix(b,d,t), p=mix(e,f,t);
        return [[c[0],a,e,p],[p,f,d,c[3]]];
    }
    function portion(e,a,b){
        if(a<=0&&b>=1)return e.c;
        if(e.isLine)return line(mix(e.c[0],e.c[3],a),mix(e.c[0],e.c[3],b));
        const c=b<1?split(e.c,b)[0]:e.c;
        return a>0?split(c,a/b)[1]:c;
    }
    function tangent(c,last){
        const a=last?3:0,d=last?-1:1;
        for(let j=1;j<=3;j++){
            let u=unit(times(sub(c[a+d*j],c[a]),d));
            if(u)return u;
        }
        return null;
    }
    function curvature(c,last){
        const a=last?3:0,d=last?-1:1;
        const v=times(sub(c[a+d],c[a]),d),acc=sub(c[a+2*d],c[a+d]);
        const L=len(v);
        return L<EPS?NaN:(2/3)*cross(v,acc)/(L*L*L);
    }
    // Integração de Gauss-Legendre para comprimento de arco e espiral de Euler.
    const X=[.1834346424956498,.525532409916329,.7966664774136267,.9602898564975363];
    const W=[.362683783378362,.3137066458778873,.2223810344533745,.1012285362903763];
    function integral(f,a,b){
        const mid=(a+b)/2,half=(b-a)/2;
        let z=0;
        for(let i=0;i<4;i++)z+=W[i]*(f(mid-X[i]*half)+f(mid+X[i]*half));
        return z*half;
    }
    function edge(c){
        if(c.length!==4||!c.every(finite))throw Error('Há coordenadas inválidas no traçado.');
        const isLine=straight(c);
        if(isLine)return {c,isLine,L:dist(c[0],c[3])};
        const d0=sub(c[1],c[0]), d1=sub(c[2],c[1]),d2=sub(c[3],c[2]);
        const speed=t=>{const z=1-t;return 3*Math.hypot(z*z*d0[0]+2*z*t*d1[0]+t*t*d2[0],z*z*d0[1]+2*z*t*d1[1]+t*t*d2[1])};
        const lengths=[0];
        for(let i=0;i<8;i++)lengths.push(lengths[i]+integral(speed,i/8,(i+1)/8));
        return {c,isLine,L:lengths[8],speed,lengths};
    }
    function arcT(e,s){
        if(s<=0)return 0;
        if(s>=e.L)return 1;
        if(e.isLine)return s/e.L;
        let k=0;
        while(k<7&&e.lengths[k+1]<s)k++;
        const x0=k/8;
        let lo=x0,hi=(k+1)/8;
        for(let i=0;i<31;i++){
            const m=(lo+hi)*.5;
            if(e.lengths[k]+integral(e.speed,x0,m)<s)lo=m;
            else hi=m;
        }
        return (lo+hi)/2;
    }
    // Ajusta as alças para casar tangentes e curvaturas nas duas extremidades.
    function fit(p,q,u,v,k0,k1,h,j){
        const a=cross(u,v), D=sub(q,p), L=len(D), b=cross(u,D), d=cross(D,v);
        if(!Number.isFinite(k0+k1)||L<EPS)return null;
        for(let it=0;it<15;it++){
            const f=1.5*k0*h*h+a*j-b,g=1.5*k1*j*j+a*h-d;
            if(Math.max(Math.abs(f),Math.abs(g))<2e-12*L)break;
            const h00=3*k0*h,h11=3*k1*j,det=h00*h11-a*a;
            if(Math.abs(det)<1e-15)return null;
            h-=(h11*f-a*g)/det;
            j-=(h00*g-a*f)/det;
            if(h<=0||j<=0||h>L||j>L)return null;
        }
        if(Math.abs(1.5*k0*h*h+a*j-b)+Math.abs(1.5*k1*j*j+a*h-d)>1e-8*L)return null;
        const c=[p,go(p,u,h),go(q,v,-j),q];
        if(dot(sub(c[2],c[1]),D)<-1e-9*L*L)return null;
        return c;
    }
    function spiral(beta,arcK){
        // Raio unitário. A fase cresce quadraticamente ao longo da transição.
        const C=t=>[2*beta*integral(x=>Math.cos(beta*x*x),0,t),2*beta*integral(x=>Math.sin(beta*x*x),0,t)];
        const v=t=>[Math.cos(beta*t*t),Math.sin(beta*t*t)];
        const stops=beta>1?[0,.69,1]:[0,1];
        let pieces=[];
        for(let i=1;i<stops.length;i++){
            let a=stops[i-1],b=stops[i],h=2*beta*(b-a)/3;
            let result=fit(C(a),C(b),v(a),v(b),a,b===1?arcK:b,h,h);
            if(!result)return null;
            pieces.push(result);
        }
        return {pieces,end:C(1)};
    }
    function profile(a,s){
        const beta=a*s/2, arc=a*(1-s), n=arc>1e-9?Math.ceil(arc/(PI/2)-1e-10):0;
        const step=n?arc/n:0,arcK=1-Math.pow(Math.sin(step/4),4);
        const transition=beta>1e-9?spiral(beta,arcK):{end:[0,0],pieces:[]};
        if(!transition)return null;
        const offset=transition.end[1]+Math.cos(beta);
        const along=offset*Math.tan(a/2);
        const trim=along+transition.end[0]-Math.sin(beta);
        const before=[-trim,0], after=times([Math.cos(a),Math.sin(a)],trim);
        const fromStart=p=>add(before,p);
        const fromEnd=p=>go(go(after,[Math.cos(a),Math.sin(a)],-p[0]),[-Math.sin(a),Math.cos(a)],p[1]);
        const parts=transition.pieces.map(c=>c.map(fromStart));
        let at=fromStart(transition.end);
        const center=[-along,offset], h=4/3*Math.tan(step/4);
        for(let i=0;i<n;i++){
            const t=beta+i*step, f=t+step;
            const end=i===n-1?fromEnd(transition.end):add(center,[Math.sin(f),-Math.cos(f)]);
            parts.push([at,go(at,[Math.cos(t),Math.sin(t)],h),go(end,[Math.cos(f),Math.sin(f)],-h),end]);
            at=end;
        }
        for(let i=transition.pieces.length-1;i>=0;--i)parts.push(transition.pieces[i].slice().reverse().map(fromEnd));
        return {trim,parts};
    }
    function prepare(raw,closed,chosen){
        if(!raw.length)throw Error('Há um traçado vazio.');
        const E=raw.map(edge),n=E.length;
        let joints=[],softCount=0,straightCount=0;
        for(let i=0;i<n;i++){
            const left=E[(i+n-1)%n],right=E[i];
            if(!i&&!closed)continue;
            if(dist(left.c[3],right.c[0])>1e-5)throw Error('O traçado tem um trecho desconectado.');
            if(chosen&&!chosen.has(i))continue;
            const u=tangent(left.c,true),v=tangent(right.c,false);
            if(!u||!v||Math.min(left.L,right.L)<1e-5)continue;
            const turn=angle(u,v);
            if(Math.abs(turn)<PI/90||Math.abs(turn)>PI*175/180)continue;
            const curved=!left.isLine||!right.isLine;
            if(curved)softCount++;else straightCount++;
            joints.push({i,u,v,turn,curved});
        }
        return {E,closed,joints,straightCount,softCount};
    }
    function connect(a,b,j,prof,s){
        const u=tangent(a,true)||j.u,v=tangent(b,false)||j.v;
        if(!u||!v)return null;
        const theta=angle(u,v),start=a[3],end=b[0];
        if(theta*j.turn<=0||Math.abs(theta-j.turn)>.54||Math.abs(theta)<.025||Math.abs(theta)>3.08)return null;
        const cr=cross(u,v),d=sub(end,start);
        const x=cross(d,v)/cr,y=cross(u,d)/cr;
        if(Math.min(x,y)<1e-7||Math.max(x,y)>2*Math.min(x,y))return null;
        if(j.curved)prof=profile(Math.abs(theta),s);
        if(!prof)return null;
        const corner=go(start,u,x);
        const f=Math.cos(theta),g=Math.sin(Math.abs(theta));
        // A transformação local também cobre cantos internos e espelhamentos.
        const map=p=>{
            const Y=p[1]/g, X=p[0]-f*Y;
            return go(go(corner,u,X*x/prof.trim),v,Y*y/prof.trim);
        };
        const out=prof.parts.map(c=>c.map(map));
        out[0][0]=start;out[out.length-1][3]=end;
        for(let k=1;k<out.length;k++)out[k][0]=out[k-1][3];
        if(j.curved&&s>0){
            const last=out.length-1;
            for(const k of [0,last]){
                const c=out[k];
                let repl=fit(c[0],c[3],tangent(c,false),tangent(c,true),
                    k===0?curvature(a,true):curvature(c,false),
                    k===last?curvature(b,false):curvature(c,true),
                    dist(c[0],c[1]),dist(c[2],c[3]));
                if(!repl)return null;
                out[k]=repl;
            }
        }
        return out;
    }
    function plan(path,s,curves){
        const n=path.E.length, joins=new Array(n).fill(null);
        let bound=Infinity,count=0,excluded=0;
        for(const j of path.joints){
            if(j.curved&&!curves)continue;
            let prof=profile(Math.abs(j.turn),s);
            if(!prof){excluded++;continue}
            joins[j.i]={j,prof};count++;
        }
        for(let i=0;i<n;i++){
            let A=joins[i],B=joins[(i+1)%n];
            const sum=(A?A.prof.trim:0)+(B?B.prof.trim:0);
            if(sum>0)bound=Math.min(bound,path.E[i].L/sum);
        }
        return {path,joins,bound,count,excluded};
    }
    function render(job,r){
        const {joins,path}=job,E=path.E,n=E.length;
        if(!job.count||r<=0)return {closed:path.closed,cubics:E.map(e=>e.c),changed:false};
        // A margem mínima conserva a tangente quando dois cantos se encontram.
        const inner=E.map((e,i)=>{
            const q=joins[i],d=joins[(i+1)%n];
            const a=q?r*q.prof.trim:0,b=d?r*d.prof.trim:0;
            return portion(e,a?arcT(e,a):0,b?arcT(e,e.L-b):1);
        });
        const cubics=[];
        for(let i=0;i<n;i++){
            const m=(i+1)%n, joint=joins[m];
            if(!E[i].isLine||dist(inner[i][0],inner[i][3])>1e-7)cubics.push(inner[i]);
            if(!joint)continue;
            let newC=connect(inner[i],inner[m],joint.j,joint.prof,job.soft);
            if(!newC)return null;
            for(const c of newC)cubics.push(c);
        }
        return {closed:path.closed,cubics,changed:true};
    }
    function flatten(c,tol,samples,depth){
        const d=sub(c[3],c[0]),h=len(d);
        const err=Math.max(Math.abs(cross(d,sub(c[1],c[0]))),Math.abs(cross(d,sub(c[2],c[0]))));
        if(depth>=10||(h>EPS&&err<=h*tol&&dot(sub(c[2],c[1]),d)>=-tol*h)){
            samples.push(c[3]);return;
        }
        const halves=split(c,.5);
        flatten(halves[0],tol,samples,depth+1);flatten(halves[1],tol,samples,depth+1);
    }
    function polygon(cubics,tol){
        const pts=[cubics[0][0]];
        for(const c of cubics){
            if(straight(c))pts.push(c[3]);else flatten(c,tol,pts,0);
        }
        return pts;
    }
    function area(P){
        let z=0;
        for(let i=2;i<P.length;i++)z+=cross(sub(P[i-1],P[0]),sub(P[i],P[0]));
        return z/2;
    }
    function inside(p,P){
        let yes=false;
        for(let i=1;i<P.length;i++){
            const a=P[i-1],b=P[i];
            if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))yes=!yes;
        }
        return yes;
    }
    function cuts(a,b){
        const u=sub(a.q,a.p),v=sub(b.q,b.p),d=sub(b.p,a.p);
        const det=cross(u,v);
        if(Math.abs(det)<1e-13)return false;
        const t=cross(d,v)/det,s=cross(d,u)/det;
        return t>1e-8&&t<1-1e-8&&s>1e-8&&s<1-1e-8;
    }
    function safe(paths,before,tolerance){
        const after=paths.map(x=>polygon(x.cubics,tolerance));
        const edges=[];
        for(let k=0;k<paths.length;k++){
            const P=after[k],orig=before[k];
            if(paths[k].closed&&paths[k].changed){
                if(area(orig)*area(P)<=0)return false;
                for(let j=0;j<paths.length;j++)if(j!==k&&paths[j].closed&&
                    inside(before[j][0],orig)!==inside(after[j][0],P))return false;
            }
            for(let i=1;i<P.length;i++){
                const p=P[i-1],q=P[i];
                if(!finite(p)||!finite(q))return false;
                edges.push({k,i,p,q,min:Math.min(p[0],q[0]),max:Math.max(p[0],q[0]),
                    top:Math.min(p[1],q[1]),bottom:Math.max(p[1],q[1])});
            }
        }
        edges.sort((a,b)=>a.min-b.min);
        for(let i=0;i<edges.length;i++){
            const a=edges[i];
            for(let j=i+1;j<edges.length&&edges[j].min<=a.max;j++){
                const b=edges[j];
                if(a.top>b.bottom||b.top>a.bottom||(!paths[a.k].changed&&!paths[b.k].changed))continue;
                if(a.k===b.k&&Math.abs(a.i-b.i)<=1)continue;
                if(cuts(a,b))return false;
            }
        }
        return true;
    }
    function solve(paths,r,s,curves){
        if(!Number.isFinite(r)||!Number.isFinite(s)||r<0||s<0||s>1)throw Error('Confira o raio e a suavização.');
        let jobs=paths.map(p=>Object.assign(plan(p,s,curves),{soft:s}));
        let n=0,bound=r,excluded=0;
        for(const j of jobs){
            n+=j.count;excluded+=j.excluded;
            if(j.count)bound=Math.min(bound,j.bound*(j.joins.some(a=>a&&a.j.curved) ? .998 : 1));
        }
        const unchanged={count:0,excluded:n+excluded,actual:0,paths:null};
        if(!n||!r||bound<1e-5)return unchanged;
        const tol=Math.min(.06,Math.max(.0005,bound*.003));
        const original=paths.map(p=>polygon(p.E.map(e=>e.c),tol));
        let current=bound,fail=0;
        for(let k=0;k<9;k++){
            const proposed=jobs.map(j=>render(j,current));
            if(proposed.every(Boolean)&&safe(proposed,original,tol)){
                return {paths:proposed,count:n,actual:current,excluded,restricted:!!fail||current<r-1e-7};
            }
            fail++;current*=.72;
        }
        return unchanged;
    }
    return {prepare,solve,straight,line,curvature,profile,split,tangent,dist};
}

const engine=motorDeCantos();
const version='0.2.2';
const localizedError=e=>{
    const msg=String(e.message||e);
    return ({
        'Há coordenadas inválidas no traçado.':'The path contains invalid coordinates.',
        'Há um traçado vazio.':'An empty path was found.',
        'O traçado tem um trecho desconectado.':'The path contains a disconnected segment.',
        'Confira o raio e a suavização.':'Check the radius and smoothing.'
    })[msg]||msg;
};
const enumValue=e=>e!=null&&e.value!==undefined?e.value:e;
const xy=p=>[Number(p.x),Number(p.y)];
const pt=v=>Number(v.toFixed(2)).toString();
const amount=(n,s,p)=>n+' '+(n===1?s:p);
function message(lines){
    const win=Dialog.create('Canto Contínuo');
    win.initialWidth=460;
    const g=win.addColumn().addGroup('');
    for(const line of lines)g.addStaticText('',line).isFullWidth=true;
    win.runModal();
}
function selectionOf(item){
    const sub=item.getSubSelectionOfType(SubSelectionType.CurveNode);
    if(!sub||sub.isEmpty||sub.itemCount===0){
        if(item.subSelectionCount>0){
            const edge=item.getSubSelectionOfType(SubSelectionType.CurveEdge);
            if(edge&&!edge.isEmpty)throw Error('Select the end nodes instead of the segment.');
            throw Error('Partial selection without identifiable nodes. Use the Move Tool or reselect the nodes.');
        }
        return [];
    }
    const out=[];
    for(let k=0;k<sub.itemCount;k++){
        const point=sub.getItem(k);
        if(!point||!Number.isInteger(point.nodeID)||point.nodeID<0)
            throw Error('Could not identify a node. Reselect the nodes.');
        out.push(point);
    }
    if(!out.length)throw Error('Node selection unavailable. Reselect the corners.');
    return out;
}
function readAnchors(c,segments,ids){
    // Os identificadores incluem as alças. O ponto final de uma curva fechada
    // pode repetir o primeiro com outro identificador.
    const map=new Map(),on=enumValue(CurveNodeType.OnCurve);
    let anchor=0;
    for(let i=0;i<c.nodeCount;i++){
        const cn=c.getNode(i);
        if(enumValue(cn.type)!==on)continue;
        if(anchor>segments.length)throw Error('The path has ambiguous nodes.');
        const k=c.isClosed&&anchor===segments.length?0:anchor;
        const expected=k===segments.length?segments[k-1][3]:segments[k][0];
        if(cn.position&&engine.dist(xy(cn.position),expected)>1e-4)throw Error('Affinity reported an unexpected node position.');
        map.set(i,k);anchor++;
    }
    const out=new Set();
    for(const id of ids){
        if(!map.has(id))throw Error('Could not identify a point. Select the node, not its handles.');
        out.add(map.get(id));
    }
    return out;
}
function readOne(node,sel,byPoint){
    if(!node||(!node.isPolyCurveNode&&!node.isShapeNode)||node.isArtboardEnabled||node.pictureFrameEnabled)return null;
    if(node.isLocked||node.isVisible===false||node.firstChild||node.enclosures?.length>0)return null;
    if(node.isShapeNode&&!node.shape?.isPlainRectangle)return null;
    if((node.globalOpacity>=0&&node.globalOpacity<.99999)||(node.fillOpacity>=0&&node.fillOpacity<.99999))return null;
    if(node.layerEffectsInterface?.hasActiveEffects||node.brushFillInterface?.descriptorCount>1||node.lineStyleDescriptors?.length>1)return null;
    if(node.isPolyCurveNode&&node.curvesInterface.polyPolyCurves?.hasCorners)return null;
    const original=node.polyCurve;
    if(!original||!original.curveCount)throw Error('Convert a copy to curves and try again.');
    const pc=original.clone(),toPage=node.baseToSpreadTransform,toLocal=node.spreadToBaseTransform;
    if(!toPage||!toLocal)throw Error('The shape transform is unavailable.');
    pc.transform(toPage);
    let paths=[], straight=0, advanced=0, points=0;
    for(const it of sel)if(!Number.isInteger(it.curveID)||it.curveID<0||it.curveID>=pc.curveCount)throw Error('Could not identify the node path.');
    for(let i=0;i<pc.curveCount;i++){
        const c=pc.at(i);
        const pieces=c.beziers.toArray().map(b=>[b.start,b.c1,b.c2,b.end].map(xy));
        if(!pieces.length)throw Error('An empty path was found. Check for stray nodes.');
        const ids=sel.filter(t=>t.curveID===i).map(t=>t.nodeID);
        const keep=!byPoint?null:ids.length?readAnchors(c,pieces,ids):new Set();
        if(keep)points+=keep.size;
        const p=engine.prepare(pieces,c.isClosed,keep);
        straight+=p.straightCount;advanced+=p.softCount;
        paths.push(p);
    }
    return {node,pc,toPage,toLocal,paths,straight,advanced,points};
}
function gather(doc){
    const selection=doc.selection,entries=[];
    let byPoint=false;
    if(!selection||!selection.length)return null;
    for(let i=0;i<selection.length;i++){
        const item=selection.at(i),ids=selectionOf(item);
        if(ids.length)byPoint=true;
        entries.push({node:item.node,ids});
    }
    let straight=0,advanced=0,points=0,skipped=0,targets=[],extent=0,shortEdge=Infinity;
    for(const e of entries){
        if(byPoint&&!e.ids.length)continue;
        const t=readOne(e.node,e.ids,byPoint);
        if(!t||(!t.straight&&!t.advanced)){skipped++;continue}
        targets.push(t);straight+=t.straight;advanced+=t.advanced;points+=t.points;
        for(const path of t.paths){
            for(const edge of path.E)extent=Math.max(extent,edge.L);
            for(const j of path.joints){
                const n=path.E.length;
                if(j.curved&&t.straight)continue;
                shortEdge=Math.min(shortEdge,path.E[j.i].L,path.E[(j.i+n-1)%n].L);
            }
        }
    }
    return {targets,straight,advanced,points,byPoint,skipped,extent,shortEdge};
}
function buildCopy(t,result){
    const pc=PolyCurve.create();
    for(let i=0;i<result.paths.length;i++){
        const p=result.paths[i];
        if(!p.changed){pc.addCurve(t.pc.at(i).clone());continue}
        const cb=CurveBuilder.create();
        const start=p.cubics[0][0];
        cb.beginXY(start[0],start[1]);
        for(let k=0;k<p.cubics.length;k++){
            const c=p.cubics[k];
            if(engine.straight(c)){
                if(!p.closed||k!==p.cubics.length-1||engine.dist(c[3],start)>1e-7)cb.lineToXY(c[3][0],c[3][1]);
            }else cb.addBezierXY(c[1][0],c[1][1],c[2][0],c[2][1],c[3][0],c[3][1]);
        }
        if(p.closed)cb.close();
        pc.addCurve(cb.createCurve());
    }
    pc.transform(t.toLocal);
    const n=t.node;
    const def=PolyCurveNodeDefinition.create(pc,n.brushFillDescriptor,n.penFillDescriptor,
        n.lineStyleDescriptor,n.transparencyFillDescriptor);
    def.transform=t.toPage;
    def.userDescription=(n.userDescription||n.description||'Shape')+' · Canto Contínuo';
    const add=AddChildNodesCommandBuilder.create();
    add.setInsertionTarget(n);
    add.setInsertionMode(InsertionMode.Behind);
    add.forcePixelAlignment=false;
    add.addPolyCurveNode(def);
    return add;
}
function compound(doc,operations,preview){
    const b=CompoundCommandBuilder.create();
    for(let i=0;i<operations.length;i++){
        const op=operations[i];
        const insert=buildCopy(op.t,op.result);
        insert.clearCurrentSelection=!preview&&i===0;
        insert.appendCurrentSelection=!preview&&i>0;
        b.addCommand(insert.createCommand(!preview));
    }
    // Somente depois de preparar todas as cópias, oculta os originais
    // no mesmo comando reversível. Nunca apaga um objeto.
    const originals=Selection.create(doc,operations.map(o=>o.t.node));
    if(originals.length!==operations.length)throw Error('The selection changed. Reselect the shapes.');
    b.addCommand(DocumentCommand.createSetVisibility(originals,false));
    return b.createCommand();
}
function compute(data,r,s,curves){
    const ops=[];
    let count=0,limited=0,minR=r,missed=data.skipped;
    for(const t of data.targets){
        if(!curves&&!t.straight)continue;
        const result=engine.solve(t.paths,r,s,curves);
        if(!result.count){missed++;continue}
        ops.push({t,result});count+=result.count;
        if(result.restricted){minR=Math.min(minR,result.actual);limited++}
    }
    const status=[];
    if(!r)status.push('Radius is zero. Shape unchanged.');
    else if(!count&&data.advanced&&!curves)status.push('Enable curved joins to see the result.');
    else if(!count)status.push('No safe adjustment. Reduce the radius or choose other nodes.');
    else{
        status.push(amount(count,'corner','corners')+' in '+amount(ops.length,'shape','shapes'));
        if(limited)status.push((ops.length>1?'Smallest radius':'Applied radius')+': '+pt(minR)+' px');
        if(missed)status.push(amount(missed,'item unchanged','items unchanged'));
    }
    return {ops,status:status.join('  ·  ')};
}
function show(doc,data){
    const win=Dialog.create('Canto Contínuo');
    win.initialWidth=445;
    const column=win.addColumn();
    const group=column.addGroup(data.byPoint?'Selected nodes only':'All compatible corners');
    const choice=Math.min(data.shortEdge*.29,data.extent*.12);
    const first=choice>=5?Math.round(choice):Math.max(.01,Math.round(choice*100)/100);
    const radius=group.addUnitValueEditor('Radius',UnitType.Pixel,doc.units,first,0,Math.max(1,Math.ceil(data.extent)));
    radius.setPrecision(2);radius.showPopupSlider=true;
    const soft=group.addUnitValueEditor('Smoothing (%)',UnitType.Number,UnitType.Number,60,0,100);
    soft.setPrecision(0);soft.showPopupSlider=true;
    const include=data.advanced?group.addCheckBox('Include curved joins',false):null;
    const status=group.addStaticText('','Preview');
    status.isFullWidth=true;
    group.addStaticText('','The original will be hidden in the Layers panel.').isFullWidth=true;
    let busy=false,reason='',lastKey='',shown=null;
    const read=()=>[Number(radius.value),Number(soft.value)/100,!!(include&&include.value)];
    const update=()=>{
        if(busy)return true;
        busy=true;
        try{
            const input=read(),key=input.join('/');
            if(key===lastKey&&shown)return true;
            doc.clearPreviews();shown=null;
            const out=compute(data,...input);
            if(out.ops.length){
                if(doc.executeCommand(compound(doc,out.ops,true),true)===false)throw Error('Affinity could not create the preview.');
            }
            status.text=out.status;
            reason='';lastKey=key;shown=out;
            return true;
        }catch(e){
            reason=localizedError(e);shown=null;
            doc.clearPreviews();
            status.text='Preview unavailable. No changes will be applied.';
            return true;
        }finally{busy=false}
    };
    win.onControlValueChangedHandler=update;
    let ok=false;
    try{
        update();
        ok=enumValue(win.runModal())===enumValue(DialogResult.Ok);
        if(ok)update();
    }finally{
        busy=true;
        doc.clearPreviews();
    }
    if(!ok)return;
    if(reason||!shown)throw Error(reason||'Preview unavailable.');
    if(!shown.ops.length)return;
    if(doc.executeCommand(compound(doc,shown.ops,false),false)===false)throw Error('Could not finish. Check the Layers panel.');
    console.log('Canto Contínuo '+version+' · '+shown.status);
}
function main(){
    try{
        const doc=Document.current;
        if(!doc){message(['Open a document and select a shape.']);return}
        const data=gather(doc);
        if(!data){message(['Select a rectangle or a path drawn with the Pen Tool.','To change one corner only, select it with the Node Tool.']);return}
        if(!data.targets.length){
            message(data.byPoint?['Choose a node where the path changes direction.','Open endpoints and smooth joins stay unchanged.']:
                ['Select a path with corners or an unrounded rectangle.','Use a vector layer without masks or effects.','If needed, convert a copy of the shape to curves.']);return
        }
        show(doc,data);
    }catch(e){
        const detail=localizedError(e);
        console.log('Canto Contínuo '+version+' · '+String(e.stack||e));
        message(['Could not complete the adjustment.',detail.slice(0,64),detail.slice(64,128),'See the Script Editor log for details.'].filter(Boolean));
    }
}
main();
})();
