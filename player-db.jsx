import { useState, useCallback, useMemo, useEffect, useRef } from "react";
const ID=()=>Math.random().toString(36).substr(2,9);
const SK="kushiro_player_db";
const hasWS=typeof window!=="undefined"&&window.storage&&typeof window.storage.get==="function";
const Sto={
  async load(){try{if(hasWS){const r=await window.storage.get(SK);return r?JSON.parse(r.value):null;}const r=localStorage.getItem(SK);return r?JSON.parse(r):null;}catch{return null;}},
  async save(d){try{const j=JSON.stringify({...d,_ts:new Date().toISOString()});if(hasWS)await window.storage.set(SK,j);else localStorage.setItem(SK,j);return true;}catch{return false;}},
};
const FD={"佐藤":"さとう","鈴木":"すずき","高橋":"たかはし","田中":"たなか","伊藤":"いとう","渡辺":"わたなべ","山本":"やまもと","中村":"なかむら","小林":"こばやし","加藤":"かとう","吉田":"よしだ","山田":"やまだ","佐々木":"ささき","松本":"まつもと","井上":"いのうえ","木村":"きむら","林":"はやし","斎藤":"さいとう","清水":"しみず","山口":"やまぐち","森":"もり","阿部":"あべ","池田":"いけだ","橋本":"はしもと","山崎":"やまざき","石川":"いしかわ","中島":"なかじま","前田":"まえだ","藤田":"ふじた","小川":"おがわ","後藤":"ごとう","岡田":"おかだ","長谷川":"はせがわ","村上":"むらかみ","近藤":"こんどう","石井":"いしい","遠藤":"えんどう","坂本":"さかもと","藤井":"ふじい","福田":"ふくだ","西村":"にしむら","太田":"おおた","三浦":"みうら","藤原":"ふじわら","松田":"まつだ","岡本":"おかもと","中川":"なかがわ","原田":"はらだ","小野":"おの","田村":"たむら","竹内":"たけうち","金子":"かねこ","和田":"わだ","中山":"なかやま","石田":"いしだ","上田":"うえだ","森田":"もりた","柴田":"しばた","酒井":"さかい","工藤":"くどう","横山":"よこやま","宮崎":"みやざき","宮本":"みやもと","内田":"うちだ","高木":"たかぎ","安藤":"あんどう","谷口":"たにぐち","大野":"おおの","丸山":"まるやま","今井":"いまい","藤本":"ふじもと","武田":"たけだ","杉山":"すぎやま","増田":"ますだ","平野":"ひらの","久保":"くぼ","松井":"まつい","千葉":"ちば","岩崎":"いわさき","桜井":"さくらい","木下":"きのした","松尾":"まつお","野村":"のむら","新井":"あらい","渡部":"わたなべ","佐野":"さの","杉本":"すぎもと","山下":"やました","永井":"ながい","北村":"きたむら","本田":"ほんだ","飯田":"いいだ","秋山":"あきやま","市川":"いちかわ","小松":"こまつ","黒田":"くろだ","水野":"みずの","菊池":"きくち","片山":"かたやま","大久保":"おおくぼ","川崎":"かわさき","小池":"こいけ","五十嵐":"いがらし","青木":"あおき","福島":"ふくしま","白石":"しらいし","浅野":"あさの","安田":"やすだ","広瀬":"ひろせ","石原":"いしはら","小島":"こじま","上原":"うえはら","青山":"あおやま","大谷":"おおたに","高野":"たかの","成田":"なりた","野田":"のだ","栗原":"くりはら","北川":"きたがわ"};
function lf(n){if(!n)return"";if(FD[n])return FD[n];for(let l=Math.min(4,n.length);l>=1;l--){const p=n.substring(0,l);if(FD[p])return FD[p];}return"";}
const GENDERS=[{v:"male",l:"男子"},{v:"female",l:"女子"}];
const CATS=[{v:"general",l:"一般"},{v:"high",l:"高校"},{v:"middle",l:"中学"},{v:"elementary",l:"小学"},{v:"senior",l:"シニア"}];
const EV_TYPES=["シングルス","ダブルス","団体戦","混合ダブルス"];
const PLACES=[{v:1,l:"優勝",e:"🥇",c:"#ca8a04"},{v:2,l:"準優勝",e:"🥈",c:"#6b7280"},{v:3,l:"3位",e:"🥉",c:"#b45309"}];
const initDB=()=>({players:[],_ts:""});
const Ic=({d,sz=18,c="currentColor"})=><svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
const I={Add:p=><Ic {...p} d="M12 5v14M5 12h14"/>,Search:p=><Ic {...p} d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/>,Ed:p=><Ic {...p} d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>,Del:p=><Ic {...p} d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>,Dl:p=><Ic {...p} d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>,Up:p=><Ic {...p} d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>,Usr:p=><Ic {...p} d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>,Cup:p=><Ic {...p} d="M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>,X:p=><Ic {...p} d="M18 6L6 18M6 6l12 12"/>,Ok:p=><Ic {...p} d="M20 6L9 17l-5-5"/>,List:p=><Ic {...p} d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>,Chart:p=><Ic {...p} d="M18 20V10M12 20V4M6 20v-6"/>};

const css=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}input,select,textarea,button{font-family:inherit}:root{--pri:#0f4c81;--pri-l:#2d7dd2;--pri-bg:#e8f2fc;--ok:#059669;--ok-bg:#ecfdf5;--err:#dc2626;--err-bg:#fef2f2;--gold:#ca8a04;--silver:#6b7280;--bronze:#b45309;--bg:#eef2f7;--card:#fff;--border:#dce3ec;--txt:#0f172a;--sub:#64748b;--radius:10px}body{font-family:'Zen Maru Gothic',system-ui,sans-serif;background:var(--bg);color:var(--txt)}input:focus,select:focus{outline:none;border-color:var(--pri-l)!important;box-shadow:0 0 0 3px rgba(45,125,210,.15)!important}button{transition:all .15s;cursor:pointer}button:active{transform:scale(.97)}button:hover{filter:brightness(.95)}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}.fi{animation:fi .3s ease-out}@keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;
const S={inp:{width:"100%",padding:"10px 14px",border:"2px solid var(--border)",borderRadius:"var(--radius)",fontSize:14,background:"#fff",color:"var(--txt)",fontWeight:500},bp:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,padding:"10px 22px",background:"linear-gradient(135deg,var(--pri),var(--pri-l))",color:"#fff",border:"none",borderRadius:"var(--radius)",fontSize:14,fontWeight:700,boxShadow:"0 2px 8px rgba(15,76,129,.25)"},bs:{display:"inline-flex",alignItems:"center",gap:5,padding:"8px 16px",background:"#fff",color:"var(--sub)",border:"2px solid var(--border)",borderRadius:"var(--radius)",fontSize:13,fontWeight:600},sm:{display:"inline-flex",alignItems:"center",gap:3,padding:"4px 10px",border:"none",borderRadius:6,fontSize:11,fontWeight:600}};
const Card=({title,icon,badge,right,accent,children})=><div className="fi" style={{background:"var(--card)",borderRadius:14,border:"1px solid var(--border)",padding:"16px 18px",marginBottom:12,boxShadow:"0 1px 3px rgba(0,0,0,.04)",borderTop:accent?`3px solid ${accent}`:undefined}}>{title&&<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,paddingBottom:8,borderBottom:"1px solid #f1f5f9"}}><span style={{color:accent||"var(--pri)"}}>{icon}</span><h3 style={{fontSize:14,fontWeight:800,flex:1}}>{title}</h3>{badge!=null&&<span style={{fontSize:10,fontWeight:800,padding:"3px 10px",borderRadius:20,background:accent?`${accent}15`:"var(--pri-bg)",color:accent||"var(--pri)"}}>{badge}</span>}{right}</div>}{children}</div>;
const Fld=({l,help,children})=><div style={{marginBottom:8}}>{l&&<label style={{display:"block",fontSize:11,fontWeight:700,color:"var(--sub)",marginBottom:3}}>{l}{help&&<span style={{fontWeight:400,color:"#94a3b8",marginLeft:4}}>{help}</span>}</label>}{children}</div>;
const Mdl=({children,onClose,w})=><div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(15,23,42,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:600,backdropFilter:"blur(4px)"}}><div onClick={e=>e.stopPropagation()} className="fi" style={{maxWidth:w||560,width:"100%",maxHeight:"92vh",overflowY:"auto",margin:"0 16px"}}>{children}</div></div>;
const Medal=({v})=>{const p=PLACES.find(x=>x.v===v);return p?<span title={p.l} style={{fontSize:16}}>{p.e}</span>:null;};

function PlayerForm({player,onSave,onClose}){
  const isE=!!player;
  const[p,setP]=useState(player||{id:ID(),name:"",furi:"",team:"",gender:"male",category:"general",note:"",achievements:[],appearances:0,createdAt:new Date().toISOString()});
  const[achEv,setAchEv]=useState("");const[achPl,setAchPl]=useState(1);const[achTn,setAchTn]=useState("");const[achYr,setAchYr]=useState(new Date().getFullYear());const[achType,setAchType]=useState("シングルス");
  const sf=(k,v)=>{const n={...p,[k]:v};if(k==="name"){const f=lf(v);if(f)n.furi=f;}setP(n);};
  const addA=()=>{if(!achEv.trim())return;setP(prev=>({...prev,achievements:[...prev.achievements,{id:ID(),event:achEv.trim(),place:achPl,tournament:achTn.trim(),year:achYr,type:achType}]}));setAchEv("");setAchTn("");};
  return<Mdl onClose={onClose} w={640}><div style={{background:"var(--card)",borderRadius:14,overflow:"hidden",border:"1px solid var(--border)"}}>
    <div style={{background:"linear-gradient(135deg,var(--pri),var(--pri-l))",color:"#fff",padding:"16px 20px"}}><div style={{fontSize:18,fontWeight:900}}>{isE?"選手情報 編集":"新規 選手登録"}</div></div>
    <div style={{padding:18}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <Fld l="選手名" help="苗字でふりがな自動"><input value={p.name} onChange={e=>sf("name",e.target.value)} style={S.inp} placeholder="苗字 名前"/></Fld>
        <Fld l="ふりがな"><input value={p.furi||""} onChange={e=>setP({...p,furi:e.target.value})} style={{...S.inp,color:"var(--sub)"}} placeholder="自動"/></Fld>
        <Fld l="所属"><input value={p.team||""} onChange={e=>setP({...p,team:e.target.value})} style={S.inp} placeholder="クラブ名"/></Fld>
        <Fld l="出場回数"><input type="number" min={0} value={p.appearances||0} onChange={e=>setP({...p,appearances:parseInt(e.target.value)||0})} style={S.inp}/></Fld>
        <Fld l="性別"><select value={p.gender} onChange={e=>setP({...p,gender:e.target.value})} style={S.inp}>{GENDERS.map(g=><option key={g.v} value={g.v}>{g.l}</option>)}</select></Fld>
        <Fld l="カテゴリ"><select value={p.category} onChange={e=>setP({...p,category:e.target.value})} style={S.inp}>{CATS.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}</select></Fld>
      </div>
      <Fld l="メモ"><input value={p.note||""} onChange={e=>setP({...p,note:e.target.value})} style={S.inp} placeholder="自由記入"/></Fld>
      <div style={{marginTop:14,padding:14,background:"#faf9f6",borderRadius:"var(--radius)",border:"1px solid #e8e4da"}}>
        <div style={{fontSize:13,fontWeight:800,marginBottom:8,display:"flex",alignItems:"center",gap:6}}><I.Cup sz={14} c="var(--gold)"/> 戦績 ({p.achievements.length})</div>
        {p.achievements.length>0&&<div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:10}}>
          {p.achievements.map(a=><div key={a.id} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 10px",background:"#fff",borderRadius:8,border:"1px solid var(--border)",fontSize:12}}>
            <Medal v={a.place}/><div style={{flex:1}}><span style={{fontWeight:700}}>{a.event}</span>{a.tournament&&<span style={{color:"var(--sub)",marginLeft:4}}>({a.tournament})</span>}</div>
            <span style={{fontSize:10,color:"var(--sub)"}}>{a.year}年 {a.type}</span>
            <span style={{fontWeight:800,color:PLACES.find(x=>x.v===a.place)?.c}}>{PLACES.find(x=>x.v===a.place)?.l}</span>
            <button style={{...S.sm,color:"var(--err)",padding:"2px 4px",background:"transparent"}} onClick={()=>setP(prev=>({...prev,achievements:prev.achievements.filter(x=>x.id!==a.id)}))}><I.X sz={10}/></button>
          </div>)}
        </div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:6}}>
          <Fld l="種目名"><input value={achEv} onChange={e=>setAchEv(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}} placeholder="例: 会長杯 男子" onKeyDown={e=>e.key==="Enter"&&addA()}/></Fld>
          <Fld l="大会名 (任意)"><input value={achTn} onChange={e=>setAchTn(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}} placeholder="例: 第10回会長杯"/></Fld>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:6,alignItems:"end"}}>
          <Fld l="順位"><select value={achPl} onChange={e=>setAchPl(parseInt(e.target.value))} style={{...S.inp,padding:"7px 10px",fontSize:12}}>{PLACES.map(o=><option key={o.v} value={o.v}>{o.e} {o.l}</option>)}</select></Fld>
          <Fld l="種別"><select value={achType} onChange={e=>setAchType(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}}>{EV_TYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></Fld>
          <Fld l="年"><input type="number" min={2000} max={2099} value={achYr} onChange={e=>setAchYr(parseInt(e.target.value)||new Date().getFullYear())} style={{...S.inp,padding:"7px 10px",fontSize:12}}/></Fld>
          <button style={{...S.sm,background:"var(--pri-bg)",color:"var(--pri)",padding:"8px 12px",marginBottom:8,borderRadius:"var(--radius)"}} onClick={addA}><I.Add sz={12}/> 追加</button>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:16}}><button style={{...S.bp,flex:1}} onClick={()=>{if(!p.name.trim())return;onSave(p);onClose();}}><I.Ok sz={14}/> {isE?"更新":"登録"}</button><button style={S.bs} onClick={onClose}>キャンセル</button></div>
    </div>
  </div></Mdl>;
}

function PlayerDetail({player,onClose,onEdit}){
  if(!player)return null;
  const w=player.achievements?.filter(a=>a.place===1).length||0,s=player.achievements?.filter(a=>a.place===2).length||0,t=player.achievements?.filter(a=>a.place===3).length||0;
  return<Mdl onClose={onClose} w={500}><div style={{background:"var(--card)",borderRadius:14,overflow:"hidden",border:"1px solid var(--border)"}}>
    <div style={{background:"linear-gradient(135deg,#071e35,var(--pri))",color:"#fff",padding:"28px 20px",textAlign:"center"}}>
      <div style={{fontSize:9,opacity:.5,letterSpacing:3}}>PLAYER PROFILE</div>
      <div style={{fontSize:26,fontWeight:900,marginTop:4}}>{player.name}</div>
      {player.furi&&<div style={{fontSize:11,opacity:.45,marginTop:2}}>{player.furi}</div>}
      <div style={{fontSize:12,opacity:.65,marginTop:6}}>{player.team||"所属なし"} · {GENDERS.find(g=>g.v===player.gender)?.l} · {CATS.find(c=>c.v===player.category)?.l}</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",textAlign:"center",padding:"16px 0",borderBottom:"1px solid var(--border)"}}>
      {[{n:player.appearances||0,l:"出場",c:"var(--pri)"},{n:w,l:"優勝",c:"var(--gold)"},{n:s,l:"準優勝",c:"var(--silver)"},{n:t,l:"3位",c:"var(--bronze)"}].map((x,i)=><div key={i}><div style={{fontSize:26,fontWeight:900,color:x.c}}>{x.n}</div><div style={{fontSize:10,color:"var(--sub)"}}>{x.l}</div></div>)}
    </div>
    {player.achievements?.length>0&&<div style={{padding:"12px 16px"}}><div style={{fontSize:12,fontWeight:800,marginBottom:8}}>戦績一覧</div>
      {[...player.achievements].sort((a,b)=>b.year-a.year).map(a=><div key={a.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 0",borderBottom:"1px solid #f1f5f9",fontSize:12}}>
        <Medal v={a.place}/><div style={{flex:1}}><span style={{fontWeight:700}}>{a.event}</span>{a.tournament&&<span style={{color:"var(--sub)"}}> ({a.tournament})</span>}</div>
        <span style={{fontSize:10,color:"var(--sub)"}}>{a.year}年 {a.type}</span><span style={{fontWeight:800,fontSize:11,color:PLACES.find(x=>x.v===a.place)?.c}}>{PLACES.find(x=>x.v===a.place)?.l}</span>
      </div>)}
    </div>}
    {player.note&&<div style={{padding:"0 16px 12px",fontSize:11,color:"var(--sub)"}}>📝 {player.note}</div>}
    <div style={{padding:"10px 16px",borderTop:"1px solid var(--border)",display:"flex",gap:6}}>
      <button style={{...S.bp,flex:1}} onClick={()=>{onClose();onEdit(player);}}><I.Ed sz={12}/> 編集</button><button style={S.bs} onClick={onClose}>閉じる</button>
    </div>
  </div></Mdl>;
}

function Stats({db}){
  const ps=db.players,totalAch=ps.reduce((s,p)=>s+(p.achievements?.length||0),0),wins=ps.reduce((s,p)=>s+(p.achievements?.filter(a=>a.place===1).length||0),0);
  const teams=[...new Set(ps.map(p=>p.team).filter(Boolean))];
  const top=[...ps].sort((a,b)=>(b.achievements?.length||0)-(a.achievements?.length||0)).filter(p=>p.achievements?.length>0).slice(0,8);
  return<Card title="統計ダッシュボード" icon={<I.Chart/>} accent="var(--pri)">
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))",gap:8,marginBottom:14}}>
      {[{n:ps.length,l:"登録選手",c:"var(--pri)"},{n:teams.length,l:"所属団体",c:"#7c3aed"},{n:totalAch,l:"入賞記録",c:"var(--gold)"},{n:wins,l:"優勝回数",c:"var(--ok)"}].map((s,i)=><div key={i} style={{textAlign:"center",padding:"14px 8px",background:`${s.c}0a`,borderRadius:"var(--radius)",border:`1px solid ${s.c}20`}}><div style={{fontSize:30,fontWeight:900,color:s.c}}>{s.n}</div><div style={{fontSize:10,color:"var(--sub)",fontWeight:700}}>{s.l}</div></div>)}
    </div>
    {top.length>0&&<><div style={{fontSize:11,fontWeight:800,color:"var(--sub)",marginBottom:6}}>🏆 入賞数ランキング</div>
      {top.map((p,i)=>{const w1=p.achievements.filter(a=>a.place===1).length,w2=p.achievements.filter(a=>a.place===2).length,w3=p.achievements.filter(a=>a.place===3).length;
        return<div key={p.id} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 0",borderBottom:"1px solid #f1f5f9",fontSize:12}}>
          <span style={{width:22,fontWeight:900,color:i<3?"var(--gold)":"var(--sub)",textAlign:"center"}}>{i+1}</span>
          <span style={{fontWeight:700,flex:1}}>{p.name}</span><span style={{color:"var(--sub)",fontSize:10}}>{p.team}</span>
          {w1>0&&<span style={{fontSize:10,color:"var(--gold)",fontWeight:800}}>🥇{w1}</span>}
          {w2>0&&<span style={{fontSize:10,color:"var(--silver)",fontWeight:800}}>🥈{w2}</span>}
          {w3>0&&<span style={{fontSize:10,color:"var(--bronze)",fontWeight:800}}>🥉{w3}</span>}
        </div>;})}</>}
  </Card>;
}

export default function App(){
  const[db,setDb]=useState(initDB);const[toast,setToast]=useState(null);const[tab,setTab]=useState("list");
  const[search,setSearch]=useState("");const[fG,setFG]=useState("all");const[fC,setFC]=useState("all");const[fT,setFT]=useState("all");const[sortBy,setSortBy]=useState("name");
  const[showForm,setShowForm]=useState(false);const[formP,setFormP]=useState(null);const[detailP,setDetailP]=useState(null);
  const csvRef=useRef(null);const jsonRef=useRef(null);
  const flash=useCallback((m,t="info")=>{setToast({m,t});setTimeout(()=>setToast(null),2200);},[]);
  const persist=useCallback(async next=>{setDb(next);await Sto.save(next);},[]);
  useEffect(()=>{(async()=>{const d=await Sto.load();if(d?.players)setDb(d);})();},[]);

  const savePlayer=useCallback(p=>{const ex=db.players.find(x=>x.id===p.id);const ps=ex?db.players.map(x=>x.id===p.id?p:x):[...db.players,p];persist({...db,players:ps});flash(ex?`${p.name} を更新`:`${p.name} を登録`,"success");},[db,persist,flash]);
  const deletePlayer=useCallback(pid=>{if(!window.confirm("この選手を削除しますか？"))return;persist({...db,players:db.players.filter(p=>p.id!==pid)});flash("削除しました");},[db,persist,flash]);
  const deleteAll=useCallback(()=>{if(!window.confirm(`全${db.players.length}名を削除しますか？`))return;persist({...db,players:[]});flash("全選手を削除しました");},[db,persist,flash]);

  const importCSV=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>{const lines=ev.target.result.split("\n").filter(l=>l.trim());if(lines.length<2){flash("データなし","error");return;}const np=[...db.players];let c=0;lines.slice(1).forEach(line=>{const col=line.split(",").map(s=>s.trim().replace(/^"|"$/g,""));if(!col[0])return;const name=col[0],furi=col[1]||lf(name),team=col[2]||"",gender=col[3]==="女子"?"female":"male",cat=CATS.find(x=>x.l===col[4])?.v||"general",apps=parseInt(col[5])||0,note=col[6]||"";const ex=np.find(p=>p.name===name&&p.team===team);if(ex){ex.furi=ex.furi||furi;ex.appearances=Math.max(ex.appearances||0,apps);}else{np.push({id:ID(),name,furi,team,gender,category:cat,appearances:apps,note,achievements:[],createdAt:new Date().toISOString()});}c++;});persist({...db,players:np});flash(`${c}名 インポート`,"success");};reader.readAsText(file,"UTF-8");e.target.value="";};
  const exportCSV=()=>{const h="選手名,ふりがな,所属,性別,カテゴリ,出場回数,メモ,優勝,準優勝,3位";const rows=db.players.map(p=>{const w=p.achievements?.filter(a=>a.place===1).length||0,s=p.achievements?.filter(a=>a.place===2).length||0,t=p.achievements?.filter(a=>a.place===3).length||0;return`"${p.name}","${p.furi||""}","${p.team||""}","${GENDERS.find(g=>g.v===p.gender)?.l||""}","${CATS.find(c=>c.v===p.category)?.l||""}",${p.appearances||0},"${p.note||""}",${w},${s},${t}`;});const blob=new Blob(["\uFEFF"+[h,...rows].join("\n")],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`選手DB_${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url);};
  const exportJSON=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`player_db_${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);};
  const importJSON=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>{try{const data=JSON.parse(ev.target.result);if(!data.players){flash("データなし","error");return;}const merged=[...db.players];let added=0;data.players.forEach(p=>{const ex=merged.find(x=>x.name===p.name&&x.team===p.team);if(!ex){merged.push({...p,id:p.id||ID()});added++;}else{const newA=(p.achievements||[]).filter(a=>!(ex.achievements||[]).some(ea=>ea.event===a.event&&ea.year===a.year&&ea.place===a.place));ex.achievements=[...(ex.achievements||[]),...newA];ex.appearances=Math.max(ex.appearances||0,p.appearances||0);}});persist({...db,players:merged});flash(`${added}名追加 ${data.players.length-added}名マージ`,"success");}catch{flash("JSON読込失敗","error");}};reader.readAsText(file);e.target.value="";};

  const teams=useMemo(()=>[...new Set(db.players.map(p=>p.team).filter(Boolean))].sort(),[db.players]);
  const filtered=useMemo(()=>{let list=db.players;if(search){const q=search.toLowerCase();list=list.filter(p=>p.name.includes(q)||(p.furi||"").includes(q)||(p.team||"").includes(q));}if(fG!=="all")list=list.filter(p=>p.gender===fG);if(fC!=="all")list=list.filter(p=>p.category===fC);if(fT!=="all")list=list.filter(p=>p.team===fT);return[...list].sort((a,b)=>{if(sortBy==="name")return a.name.localeCompare(b.name,"ja");if(sortBy==="furi")return(a.furi||"").localeCompare(b.furi||"","ja");if(sortBy==="team")return(a.team||"").localeCompare(b.team||"","ja");if(sortBy==="appearances")return(b.appearances||0)-(a.appearances||0);if(sortBy==="achievements")return(b.achievements?.length||0)-(a.achievements?.length||0);return 0;});},[db.players,search,fG,fC,fT,sortBy]);

  return<div style={{minHeight:"100vh",background:"var(--bg)"}}>
    <style>{css}</style>
    <input type="file" ref={csvRef} accept=".csv" style={{display:"none"}} onChange={importCSV}/>
    <input type="file" ref={jsonRef} accept=".json" style={{display:"none"}} onChange={importJSON}/>
    <header style={{background:"linear-gradient(135deg,#071e35,#0f4c81)",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 12px rgba(0,0,0,.15)"}}>
      <div style={{maxWidth:1000,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#2d7dd2,#60a5fa)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🏓</div>
          <div><div style={{fontSize:14,fontWeight:900,color:"#fff"}}>選手データベース</div><div style={{fontSize:9,color:"rgba(255,255,255,.35)"}}>釧路卓球協会</div></div>
        </div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
          <button style={{...S.sm,background:"rgba(255,255,255,.12)",color:"#93c5fd"}} onClick={()=>csvRef.current?.click()}><I.Up sz={10}/> CSV読込</button>
          <button style={{...S.sm,background:"rgba(255,255,255,.12)",color:"#93c5fd"}} onClick={exportCSV}><I.Dl sz={10}/> CSV出力</button>
          <button style={{...S.sm,background:"rgba(255,255,255,.07)",color:"rgba(255,255,255,.45)"}} onClick={()=>jsonRef.current?.click()}><I.Up sz={10}/> JSON</button>
          <button style={{...S.sm,background:"rgba(255,255,255,.07)",color:"rgba(255,255,255,.45)"}} onClick={exportJSON}><I.Dl sz={10}/> JSON</button>
        </div>
      </div>
    </header>
    <nav style={{background:"#fff",borderBottom:"2px solid var(--border)"}}>
      <div style={{maxWidth:1000,margin:"0 auto",display:"flex"}}>
        {[{id:"list",label:"選手一覧",icon:<I.List sz={14}/>},{id:"stats",label:"統計",icon:<I.Chart sz={14}/>}].map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{flex:"0 0 auto",padding:"10px 20px",border:"none",borderBottom:tab===t.id?"3px solid var(--pri)":"3px solid transparent",background:"transparent",color:tab===t.id?"var(--pri)":"#94a3b8",fontWeight:tab===t.id?800:500,fontSize:12,display:"flex",alignItems:"center",gap:5}}>{t.icon} {t.label}</button>)}
      </div>
    </nav>
    <main style={{maxWidth:1000,margin:"0 auto",padding:12}}>
      {tab==="stats"&&<Stats db={db}/>}
      {tab==="list"&&<Card title="選手一覧" icon={<I.Usr/>} badge={`${filtered.length}/${db.players.length}`} accent="var(--pri)" right={<button style={S.bp} onClick={()=>{setFormP(null);setShowForm(true);}}><I.Add sz={14}/> 新規登録</button>}>
        <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:10,alignItems:"center"}}>
          <div style={{position:"relative",flex:"1 1 180px"}}><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="検索..." style={{...S.inp,fontSize:12,padding:"8px 12px 8px 34px"}}/><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}><I.Search sz={14} c="#94a3b8"/></span></div>
          <select value={fG} onChange={e=>setFG(e.target.value)} style={{...S.inp,width:"auto",padding:"8px 10px",fontSize:12}}><option value="all">全性別</option>{GENDERS.map(g=><option key={g.v} value={g.v}>{g.l}</option>)}</select>
          <select value={fC} onChange={e=>setFC(e.target.value)} style={{...S.inp,width:"auto",padding:"8px 10px",fontSize:12}}><option value="all">全カテゴリ</option>{CATS.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}</select>
          <select value={fT} onChange={e=>setFT(e.target.value)} style={{...S.inp,width:"auto",padding:"8px 10px",fontSize:12,maxWidth:140}}><option value="all">全所属</option>{teams.map(t=><option key={t} value={t}>{t}</option>)}</select>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{...S.inp,width:"auto",padding:"8px 10px",fontSize:12}}><option value="name">名前順</option><option value="furi">ふりがな順</option><option value="team">所属順</option><option value="appearances">出場回数順</option><option value="achievements">入賞数順</option></select>
        </div>
        <div style={{border:"1px solid var(--border)",borderRadius:"var(--radius)",overflow:"hidden"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 70px 80px 50px 40px 40px 40px 60px",padding:"8px 10px",fontSize:10,fontWeight:800,color:"var(--sub)",background:"#f8fafc",borderBottom:"2px solid var(--border)",gap:4}}>
            <div>選手名</div><div>ふりがな</div><div>所属</div><div style={{textAlign:"center"}}>出場</div><div style={{textAlign:"center"}}>🥇</div><div style={{textAlign:"center"}}>🥈</div><div style={{textAlign:"center"}}>🥉</div><div></div>
          </div>
          <div style={{maxHeight:480,overflowY:"auto"}}>
            {filtered.length===0&&<div style={{textAlign:"center",padding:30,color:"#94a3b8"}}>{db.players.length===0?"選手を登録してください":"条件に一致する選手がいません"}</div>}
            {filtered.map(p=>{const w=p.achievements?.filter(a=>a.place===1).length||0,s2=p.achievements?.filter(a=>a.place===2).length||0,t3=p.achievements?.filter(a=>a.place===3).length||0;
              return<div key={p.id} className="fi" onClick={()=>setDetailP(p)} style={{display:"grid",gridTemplateColumns:"1fr 70px 80px 50px 40px 40px 40px 60px",padding:"9px 10px",fontSize:12,alignItems:"center",borderBottom:"1px solid #f1f5f9",gap:4,cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div><div style={{fontWeight:700}}>{p.name}</div><div style={{fontSize:9,color:"#94a3b8"}}>{GENDERS.find(g=>g.v===p.gender)?.l} {CATS.find(c=>c.v===p.category)?.l}</div></div>
                <div style={{fontSize:10,color:"#94a3b8"}}>{p.furi||""}</div>
                <div style={{fontSize:11,color:"var(--sub)"}}>{p.team||"−"}</div>
                <div style={{fontWeight:700,textAlign:"center"}}>{p.appearances||0}</div>
                <div style={{fontWeight:800,textAlign:"center",color:w>0?"var(--gold)":"#e2e8f0"}}>{w||"−"}</div>
                <div style={{fontWeight:700,textAlign:"center",color:s2>0?"var(--silver)":"#e2e8f0"}}>{s2||"−"}</div>
                <div style={{fontWeight:700,textAlign:"center",color:t3>0?"var(--bronze)":"#e2e8f0"}}>{t3||"−"}</div>
                <div style={{display:"flex",gap:2}} onClick={e=>e.stopPropagation()}>
                  <button style={{...S.sm,background:"var(--pri-bg)",color:"var(--pri)"}} onClick={()=>{setFormP(p);setShowForm(true);}}><I.Ed sz={10}/></button>
                  <button style={{...S.sm,background:"var(--err-bg)",color:"var(--err)"}} onClick={()=>deletePlayer(p.id)}><I.Del sz={10}/></button>
                </div>
              </div>;})}
          </div>
        </div>
        {db.players.length>0&&<div style={{display:"flex",justifyContent:"flex-end",marginTop:8}}><button style={{...S.sm,background:"var(--err)",color:"#fff"}} onClick={deleteAll}><I.Del sz={10}/> 全選手削除</button></div>}
      </Card>}
    </main>
    {showForm&&<PlayerForm player={formP} onSave={savePlayer} onClose={()=>setShowForm(false)}/>}
    {detailP&&<PlayerDetail player={detailP} onClose={()=>setDetailP(null)} onEdit={p=>{setFormP(p);setShowForm(true);}}/>}
    {toast&&<div className="fi" style={{position:"fixed",bottom:16,left:"50%",transform:"translateX(-50%)",background:toast.t==="error"?"var(--err)":toast.t==="success"?"var(--ok)":"var(--pri)",color:"#fff",padding:"10px 24px",borderRadius:12,fontSize:13,fontWeight:700,boxShadow:"0 4px 20px rgba(0,0,0,.2)",zIndex:1000}}>{toast.m}</div>}
  </div>;
}
