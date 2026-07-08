import { useState, useCallback, useMemo, useEffect, useRef } from "react";
/*═══════════════════════════════════════════════════════════════
  釧路卓球協会 — 選手マスターデータベース v2
  大会運営アプリ連動 · 戦績自動反映 · 一括登録対応
═══════════════════════════════════════════════════════════════*/
const ID=()=>Math.random().toString(36).substr(2,9);
const SK="kushiro_player_db";
const hasWS=typeof window!=="undefined"&&window.storage&&typeof window.storage.get==="function";
const Sto={
  async load(){try{if(hasWS){const r=await window.storage.get(SK);return r?JSON.parse(r.value):null;}return JSON.parse(localStorage.getItem(SK));}catch{return null;}},
  async save(d){try{const j=JSON.stringify({...d,_ts:new Date().toISOString()});if(hasWS)await window.storage.set(SK,j);else localStorage.setItem(SK,j);}catch{}},
};
const FD={"佐藤":"さとう","鈴木":"すずき","高橋":"たかはし","田中":"たなか","伊藤":"いとう","渡辺":"わたなべ","山本":"やまもと","中村":"なかむら","小林":"こばやし","加藤":"かとう","吉田":"よしだ","山田":"やまだ","佐々木":"ささき","松本":"まつもと","井上":"いのうえ","木村":"きむら","林":"はやし","斎藤":"さいとう","清水":"しみず","山口":"やまぐち","森":"もり","阿部":"あべ","池田":"いけだ","橋本":"はしもと","山崎":"やまざき","石川":"いしかわ","中島":"なかじま","前田":"まえだ","藤田":"ふじた","小川":"おがわ","後藤":"ごとう","岡田":"おかだ","長谷川":"はせがわ","村上":"むらかみ","近藤":"こんどう","石井":"いしい","遠藤":"えんどう","坂本":"さかもと","藤井":"ふじい","福田":"ふくだ","西村":"にしむら","太田":"おおた","三浦":"みうら","藤原":"ふじわら","松田":"まつだ","岡本":"おかもと","中川":"なかがわ","原田":"はらだ","小野":"おの","田村":"たむら","竹内":"たけうち","金子":"かねこ","和田":"わだ","中山":"なかやま","石田":"いしだ","上田":"うえだ","森田":"もりた","柴田":"しばた","酒井":"さかい","工藤":"くどう","横山":"よこやま","宮崎":"みやざき","宮本":"みやもと","内田":"うちだ","高木":"たかぎ","安藤":"あんどう","谷口":"たにぐち","大野":"おおの","丸山":"まるやま","今井":"いまい","藤本":"ふじもと","武田":"たけだ","杉山":"すぎやま","増田":"ますだ","平野":"ひらの","久保":"くぼ","松井":"まつい","千葉":"ちば","岩崎":"いわさき","桜井":"さくらい","木下":"きのした","松尾":"まつお","野村":"のむら","新井":"あらい","渡部":"わたなべ","佐野":"さの","杉本":"すぎもと","山下":"やました","永井":"ながい","北村":"きたむら","本田":"ほんだ","飯田":"いいだ","秋山":"あきやま","市川":"いちかわ","小松":"こまつ","黒田":"くろだ","水野":"みずの","菊池":"きくち","片山":"かたやま","大久保":"おおくぼ","川崎":"かわさき","小池":"こいけ","五十嵐":"いがらし","青木":"あおき","福島":"ふくしま","白石":"しらいし","浅野":"あさの","安田":"やすだ","広瀬":"ひろせ","石原":"いしはら","小島":"こじま","上原":"うえはら","青山":"あおやま","大谷":"おおたに","高野":"たかの","成田":"なりた","栗原":"くりはら","北川":"きたがわ"};
function lf(n){if(!n)return"";if(FD[n])return FD[n];for(let l=Math.min(4,n.length);l>=1;l--){const p=n.substring(0,l);if(FD[p])return FD[p];}return"";}
const GENDERS=[{v:"male",l:"男子"},{v:"female",l:"女子"}];
const CATS=[{v:"general",l:"一般"},{v:"high",l:"高校"},{v:"middle",l:"中学"},{v:"elementary",l:"小学"},{v:"senior",l:"シニア"}];
const PLACES=[{v:1,l:"優勝",e:"🥇",c:"#ca8a04"},{v:2,l:"準優勝",e:"🥈",c:"#6b7280"},{v:3,l:"3位",e:"🥉",c:"#b45309"}];
const EV_TYPES=["シングルス","ダブルス","団体戦","混合ダブルス"];
const initDB=()=>({players:[],_ts:""});
const Ic=({d,sz=18,c="currentColor"})=><svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
const I={Add:p=><Ic {...p} d="M12 5v14M5 12h14"/>,Ed:p=><Ic {...p} d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>,Del:p=><Ic {...p} d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>,Dl:p=><Ic {...p} d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>,Up:p=><Ic {...p} d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>,Ok:p=><Ic {...p} d="M20 6L9 17l-5-5"/>,Usr:p=><Ic {...p} d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>,X:p=><Ic {...p} d="M18 6L6 18M6 6l12 12"/>,Help:p=><Ic {...p} d="M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10Zm0-14.5c1.66 0 3 1.12 3 2.5 0 1.1-.68 1.76-1.88 2.38-.48.25-.88.5-1.06.84A1.42 1.42 0 0 0 12 14M12 17h.01"/>};

const css=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}input,select,textarea,button{font-family:inherit}:root{--pri:#0f4c81;--pri-l:#2d7dd2;--pri-bg:#e8f2fc;--ok:#059669;--ok-bg:#ecfdf5;--err:#dc2626;--err-bg:#fef2f2;--gold:#ca8a04;--silver:#6b7280;--bronze:#b45309;--bg:#eef2f7;--card:#fff;--border:#dce3ec;--txt:#0f172a;--sub:#64748b;--radius:12px}body{font-family:'Zen Maru Gothic',system-ui,sans-serif;background:var(--bg);color:var(--txt)}input:focus,select:focus,textarea:focus{outline:none;border-color:var(--pri-l)!important;box-shadow:0 0 0 3px rgba(45,125,210,.15)!important}button{transition:all .15s;cursor:pointer}button:active{transform:scale(.97)}button:hover{filter:brightness(.93)}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}.fi{animation:fi .25s ease-out}@keyframes fi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`;
const S={inp:{width:"100%",padding:"10px 14px",border:"2px solid var(--border)",borderRadius:"var(--radius)",fontSize:14,background:"#fff",color:"var(--txt)",fontWeight:500},bp:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,padding:"10px 22px",background:"linear-gradient(135deg,var(--pri),var(--pri-l))",color:"#fff",border:"none",borderRadius:"var(--radius)",fontSize:14,fontWeight:700,boxShadow:"0 2px 8px rgba(15,76,129,.25)"},bs:{display:"inline-flex",alignItems:"center",gap:5,padding:"8px 16px",background:"#fff",color:"var(--sub)",border:"2px solid var(--border)",borderRadius:"var(--radius)",fontSize:13,fontWeight:600},sm:{display:"inline-flex",alignItems:"center",gap:3,padding:"5px 12px",border:"none",borderRadius:8,fontSize:11,fontWeight:700}};
const Card=({title,icon,badge,right,accent,children})=><div className="fi" style={{background:"var(--card)",borderRadius:16,border:"1px solid var(--border)",padding:"18px 20px",marginBottom:14,boxShadow:"0 1px 4px rgba(0,0,0,.04)",borderTop:accent?`3px solid ${accent}`:undefined}}>{title&&<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,paddingBottom:10,borderBottom:"1px solid #f1f5f9"}}><span style={{color:accent||"var(--pri)"}}>{icon}</span><h3 style={{fontSize:15,fontWeight:800,flex:1}}>{title}</h3>{badge!=null&&<span style={{fontSize:10,fontWeight:800,padding:"3px 12px",borderRadius:20,background:accent?`${accent}15`:"var(--pri-bg)",color:accent||"var(--pri)"}}>{badge}</span>}{right}</div>}{children}</div>;
const Fld=({l,help,children})=><div style={{marginBottom:10}}>{l&&<label style={{display:"block",fontSize:11,fontWeight:700,color:"var(--sub)",marginBottom:4}}>{l}{help&&<span style={{fontWeight:400,color:"#94a3b8",marginLeft:4}}>{help}</span>}</label>}{children}</div>;
const Mdl=({children,onClose,w})=><div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(15,23,42,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:600,backdropFilter:"blur(4px)"}}><div onClick={e=>e.stopPropagation()} className="fi" style={{maxWidth:w||560,width:"100%",maxHeight:"92vh",overflowY:"auto",margin:"0 16px"}}>{children}</div></div>;
const Medal=({v})=>{const p=PLACES.find(x=>x.v===v);return p?<span title={p.l} style={{fontSize:15}}>{p.e}</span>:null;};
const Stat=({n,l,c,i})=><div className="fi" style={{textAlign:"center",padding:"14px 8px",background:"var(--card)",borderRadius:14,border:"1px solid var(--border)",boxShadow:"0 1px 4px rgba(0,0,0,.03)"}}><div style={{fontSize:11}}>{i}</div><div style={{fontSize:28,fontWeight:900,color:c,lineHeight:1.1}}>{n}</div><div style={{fontSize:9,color:"var(--sub)",fontWeight:700,marginTop:2}}>{l}</div></div>;
const WR=({w,l})=>{const t=w+l;if(!t)return<span style={{color:"#ccc"}}>−</span>;const r=Math.round(w/t*100);return<span style={{fontWeight:700}}><span style={{color:"var(--ok)"}}>{w}</span><span style={{color:"#cbd5e1",margin:"0 1px"}}>/</span><span style={{color:"var(--err)"}}>{l}</span><span style={{fontSize:9,color:"var(--sub)",marginLeft:3}}>{r}%</span></span>;};

// ══ PLAYER FORM ══════════════════════════════════════════
function PlayerForm({player,onSave,onClose}){
  const isE=!!player;
  const[p,setP]=useState(player||{id:ID(),name:"",furi:"",team:"",gender:"male",category:"general",note:"",achievements:[],stats:{wins:0,losses:0,appearances:0},createdAt:new Date().toISOString()});
  const[achEv,setAchEv]=useState("");const[achPl,setAchPl]=useState(1);const[achTn,setAchTn]=useState("");const[achYr,setAchYr]=useState(new Date().getFullYear());const[achType,setAchType]=useState("シングルス");
  const sf=(k,v)=>{const n={...p,[k]:v};if(k==="name"){const f=lf(v);if(f)n.furi=f;}setP(n);};
  const addA=()=>{if(!achEv.trim())return;setP(prev=>({...prev,achievements:[...prev.achievements,{id:ID(),event:achEv.trim(),place:achPl,tournament:achTn.trim(),year:achYr,type:achType}]}));setAchEv("");setAchTn("");};
  return<Mdl onClose={onClose} w={620}><div style={{background:"var(--card)",borderRadius:16,overflow:"hidden",border:"1px solid var(--border)"}}>
    <div style={{background:"linear-gradient(135deg,var(--pri),var(--pri-l))",color:"#fff",padding:"18px 22px"}}><div style={{fontSize:18,fontWeight:900}}>{isE?"✏️ 選手情報 編集":"🏓 新規 選手登録"}</div></div>
    <div style={{padding:20}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Fld l="選手名" help="苗字でふりがな自動"><input value={p.name} onChange={e=>sf("name",e.target.value)} style={S.inp} placeholder="苗字 名前" autoFocus/></Fld>
        <Fld l="ふりがな"><input value={p.furi||""} onChange={e=>setP({...p,furi:e.target.value})} style={{...S.inp,color:"var(--sub)"}} placeholder="自動入力"/></Fld>
        <Fld l="所属"><input value={p.team||""} onChange={e=>setP({...p,team:e.target.value})} style={S.inp} placeholder="クラブ・学校名"/></Fld>
        <Fld l="性別 / カテゴリ"><div style={{display:"flex",gap:4}}><select value={p.gender} onChange={e=>setP({...p,gender:e.target.value})} style={{...S.inp,flex:1}}>{GENDERS.map(g=><option key={g.v} value={g.v}>{g.l}</option>)}</select><select value={p.category} onChange={e=>setP({...p,category:e.target.value})} style={{...S.inp,flex:1}}>{CATS.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}</select></div></Fld>
      </div>
      <Fld l="メモ"><input value={p.note||""} onChange={e=>setP({...p,note:e.target.value})} style={S.inp} placeholder="自由記入（任意）"/></Fld>
      {isE&&<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6,margin:"12px 0",textAlign:"center"}}>
        {[{n:p.stats?.appearances||0,l:"出場",c:"var(--pri)",i:"📋"},{n:p.stats?.wins||0,l:"勝",c:"var(--ok)",i:"✌️"},{n:p.stats?.losses||0,l:"敗",c:"var(--err)",i:"💔"},{n:p.achievements?.length||0,l:"入賞",c:"var(--gold)",i:"🏆"}].map((x,i)=><div key={i} style={{padding:8,background:`${x.c}08`,borderRadius:10,border:`1px solid ${x.c}20`}}><div style={{fontSize:9}}>{x.i}</div><div style={{fontSize:20,fontWeight:900,color:x.c}}>{x.n}</div><div style={{fontSize:9,color:"var(--sub)"}}>{x.l}</div></div>)}
      </div>}
      {/* Achievements */}
      <div style={{marginTop:10,padding:14,background:"#faf9f6",borderRadius:14,border:"1px solid #e8e4da"}}>
        <div style={{fontSize:13,fontWeight:800,marginBottom:8,display:"flex",alignItems:"center",gap:4}}>🏆 戦績 ({p.achievements?.length||0})</div>
        {p.achievements?.length>0&&<div style={{maxHeight:140,overflowY:"auto",marginBottom:8}}>
          {p.achievements.map(a=><div key={a.id} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",background:"#fff",borderRadius:8,border:"1px solid var(--border)",fontSize:11,marginBottom:3}}>
            <Medal v={a.place}/><span style={{fontWeight:700,flex:1}}>{a.event}</span>
            {a.tournament&&<span style={{color:"var(--sub)",fontSize:9}}>({a.tournament})</span>}
            <span style={{fontSize:9,color:"var(--sub)"}}>{a.year} {a.type}</span>
            <span style={{fontWeight:800,color:PLACES.find(x=>x.v===a.place)?.c,fontSize:10}}>{PLACES.find(x=>x.v===a.place)?.l}</span>
            <button style={{...S.sm,color:"var(--err)",padding:"1px 4px",background:"transparent"}} onClick={()=>setP(prev=>({...prev,achievements:prev.achievements.filter(x=>x.id!==a.id)}))}><I.X sz={9}/></button>
          </div>)}
        </div>}
        <div style={{fontSize:10,color:"var(--sub)",marginBottom:6}}>💡 大会運営アプリの試合結果からも自動で入賞が記録されます</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:5}}>
          <Fld l="種目名"><input value={achEv} onChange={e=>setAchEv(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}} placeholder="会長杯 男子" onKeyDown={e=>e.key==="Enter"&&addA()}/></Fld>
          <Fld l="大会名（任意）"><input value={achTn} onChange={e=>setAchTn(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}} placeholder="第10回会長杯"/></Fld>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 80px auto",gap:5,alignItems:"end"}}>
          <Fld l="順位"><select value={achPl} onChange={e=>setAchPl(parseInt(e.target.value))} style={{...S.inp,padding:"7px 10px",fontSize:12}}>{PLACES.map(o=><option key={o.v} value={o.v}>{o.e} {o.l}</option>)}</select></Fld>
          <Fld l="種別"><select value={achType} onChange={e=>setAchType(e.target.value)} style={{...S.inp,padding:"7px 10px",fontSize:12}}>{EV_TYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></Fld>
          <Fld l="年"><input type="number" min={2000} max={2099} value={achYr} onChange={e=>setAchYr(parseInt(e.target.value)||2026)} style={{...S.inp,padding:"7px 10px",fontSize:12}}/></Fld>
          <button style={{...S.sm,background:"var(--pri-bg)",color:"var(--pri)",padding:"8px 12px",marginBottom:10}} onClick={addA}><I.Add sz={11}/> 追加</button>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:16}}><button style={{...S.bp,flex:1,fontSize:15,padding:"12px 24px"}} onClick={()=>{if(!p.name.trim())return;onSave(p);onClose();}}><I.Ok sz={15}/> {isE?"更新する":"登録する"}</button><button style={{...S.bs,padding:"12px 20px"}} onClick={onClose}>キャンセル</button></div>
    </div>
  </div></Mdl>;
}

// ══ PLAYER DETAIL PROFILE ════════════════════════════════
function PlayerDetail({player,onClose,onEdit}){
  if(!player)return null;const st=player.stats||{};
  const w=player.achievements?.filter(a=>a.place===1).length||0,s=player.achievements?.filter(a=>a.place===2).length||0,t=player.achievements?.filter(a=>a.place===3).length||0;
  const wr=(st.wins||0)+(st.losses||0)>0?Math.round((st.wins||0)/((st.wins||0)+(st.losses||0))*100):null;
  return<Mdl onClose={onClose} w={480}><div style={{background:"var(--card)",borderRadius:16,overflow:"hidden",border:"1px solid var(--border)"}}>
    <div style={{background:"linear-gradient(135deg,#071e35,var(--pri))",color:"#fff",padding:"28px 22px",textAlign:"center"}}>
      <div style={{fontSize:9,opacity:.5,letterSpacing:3}}>PLAYER PROFILE</div>
      <div style={{fontSize:26,fontWeight:900,marginTop:4}}>{player.name}</div>
      {player.furi&&<div style={{fontSize:11,opacity:.4,marginTop:2}}>{player.furi}</div>}
      <div style={{fontSize:12,opacity:.6,marginTop:8}}>{player.team||"−"} · {GENDERS.find(g=>g.v===player.gender)?.l} · {CATS.find(c=>c.v===player.category)?.l}</div>
      {wr!==null&&<div style={{marginTop:10,display:"inline-block",padding:"4px 16px",borderRadius:20,background:"rgba(255,255,255,.15)",fontSize:13,fontWeight:800}}>勝率 {wr}%</div>}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",textAlign:"center",padding:"16px 8px",borderBottom:"1px solid var(--border)"}}>
      {[{n:st.appearances||0,l:"出場",c:"var(--pri)",i:"📋"},{n:st.wins||0,l:"勝利",c:"var(--ok)",i:"✌️"},{n:st.losses||0,l:"敗北",c:"var(--err)",i:"💔"},{n:w,l:"優勝",c:"var(--gold)",i:"🥇"},{n:s+t,l:"入賞",c:"var(--bronze)",i:"🏅"}].map((x,i)=><div key={i}><div style={{fontSize:10}}>{x.i}</div><div style={{fontSize:22,fontWeight:900,color:x.c}}>{x.n}</div><div style={{fontSize:9,color:"var(--sub)"}}>{x.l}</div></div>)}
    </div>
    {player.achievements?.length>0&&<div style={{padding:"12px 16px",maxHeight:200,overflowY:"auto"}}>
      <div style={{fontSize:12,fontWeight:800,marginBottom:6}}>戦績一覧</div>
      {[...player.achievements].sort((a,b)=>b.year-a.year).map(a=><div key={a.id} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 0",borderBottom:"1px solid #f1f5f9",fontSize:11}}>
        <Medal v={a.place}/><span style={{fontWeight:700,flex:1}}>{a.event}</span>
        {a.tournament&&<span style={{fontSize:9,color:"var(--sub)"}}>({a.tournament})</span>}
        <span style={{fontSize:9,color:"var(--sub)"}}>{a.year} {a.type}</span>
        <span style={{fontWeight:800,color:PLACES.find(x=>x.v===a.place)?.c}}>{PLACES.find(x=>x.v===a.place)?.l}</span>
      </div>)}
    </div>}
    {player.note&&<div style={{padding:"0 16px 10px",fontSize:11,color:"var(--sub)"}}>📝 {player.note}</div>}
    <div style={{padding:"12px 16px",borderTop:"1px solid var(--border)",display:"flex",gap:6}}>
      <button style={{...S.bp,flex:1}} onClick={()=>{onClose();onEdit(player);}}><I.Ed sz={13}/> 編集</button><button style={{...S.bs,flex:1}} onClick={onClose}>閉じる</button>
    </div>
  </div></Mdl>;
}

// ══ MAIN APP ═════════════════════════════════════════════
export default function App(){
  const[db,setDb]=useState(initDB);const[toast,setToast]=useState(null);const[tab,setTab]=useState("home");
  const[search,setSearch]=useState("");const[fG,setFG]=useState("all");const[fC,setFC]=useState("all");const[fT,setFT]=useState("all");const[sortBy,setSortBy]=useState("name");
  const[showForm,setShowForm]=useState(false);const[formP,setFormP]=useState(null);const[detailP,setDetailP]=useState(null);
  const[showBulk,setShowBulk]=useState(false);const[bulkTxt,setBulkTxt]=useState("");
  const csvRef=useRef(null);const jsonRef=useRef(null);
  const flash=useCallback((m,t="info")=>{setToast({m,t});setTimeout(()=>setToast(null),2200);},[]);
  const persist=useCallback(async next=>{setDb(next);await Sto.save(next);},[]);
  useEffect(()=>{(async()=>{const d=await Sto.load();if(d?.players)setDb(d);})();},[]);
  // Auto-reload to pick up changes from tournament app
  useEffect(()=>{const iv=setInterval(async()=>{const d=await Sto.load();if(d?.players&&d._ts!==db._ts)setDb(d);},5000);return()=>clearInterval(iv);},[db._ts]);

  const savePlayer=useCallback(p=>{const ex=db.players.find(x=>x.id===p.id);const ps=ex?db.players.map(x=>x.id===p.id?p:x):[...db.players,{...p,stats:p.stats||{wins:0,losses:0,appearances:0}}];persist({...db,players:ps});flash(ex?`${p.name} 更新`:`${p.name} 登録`,"success");},[db,persist,flash]);
  const deletePlayer=useCallback(pid=>{if(!window.confirm("この選手を削除しますか？"))return;persist({...db,players:db.players.filter(p=>p.id!==pid)});flash("削除しました");},[db,persist,flash]);
  const deleteAll=useCallback(()=>{if(!window.confirm(`全${db.players.length}名を削除しますか？\nこの操作は取り消せません。`))return;persist({...db,players:[]});flash("全選手を削除しました");},[db,persist,flash]);

  // ── Bulk import (text) ──
  const bulkImport=()=>{const lines=bulkTxt.split("\n").filter(l=>l.trim());if(!lines.length)return;const np=[...db.players];let c=0;
    lines.forEach(l=>{const cols=l.split(/[,\t、]/).map(s=>s.trim());if(!cols[0])return;const name=cols[0],team=cols[1]||"",furi=lf(name);
      if(!np.find(x=>x.name===name&&x.team===team)){np.push({id:ID(),name,furi,team,gender:"male",category:"general",note:"",achievements:[],stats:{wins:0,losses:0,appearances:0},createdAt:new Date().toISOString()});c++;}
    });persist({...db,players:np});flash(`${c}名を一括登録`,"success");setBulkTxt("");setShowBulk(false);};
  // ── CSV ──
  const importCSV=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>{const lines=ev.target.result.split("\n").filter(l=>l.trim());if(lines.length<2)return;const np=[...db.players];let c=0;lines.slice(1).forEach(line=>{const col=line.split(",").map(s=>s.trim().replace(/^"|"$/g,""));if(!col[0])return;const name=col[0],furi=col[1]||lf(name),team=col[2]||"",gender=col[3]==="女子"?"female":"male",cat=CATS.find(x=>x.l===col[4])?.v||"general";if(!np.find(p=>p.name===name&&p.team===team)){np.push({id:ID(),name,furi,team,gender,category:cat,note:"",achievements:[],stats:{wins:0,losses:0,appearances:0},createdAt:new Date().toISOString()});}c++;});persist({...db,players:np});flash(`${c}名 CSV取込`,"success");};reader.readAsText(file,"UTF-8");e.target.value="";};
  const exportCSV=()=>{const h="選手名,ふりがな,所属,性別,カテゴリ,出場回数,勝,敗,優勝,準優勝,3位,メモ";const rows=db.players.map(p=>{const st=p.stats||{};return`"${p.name}","${p.furi||""}","${p.team||""}","${GENDERS.find(g=>g.v===p.gender)?.l||""}","${CATS.find(c=>c.v===p.category)?.l||""}",${st.appearances||0},${st.wins||0},${st.losses||0},${p.achievements?.filter(a=>a.place===1).length||0},${p.achievements?.filter(a=>a.place===2).length||0},${p.achievements?.filter(a=>a.place===3).length||0},"${p.note||""}"`;});const blob=new Blob(["\uFEFF"+[h,...rows].join("\n")],{type:"text/csv"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`選手マスター_${new Date().toISOString().slice(0,10)}.csv`;a.click();};
  // ── JSON ──
  const exportJSON=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`player_db_${new Date().toISOString().slice(0,10)}.json`;a.click();};
  const importJSON=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>{try{const data=JSON.parse(ev.target.result);if(!data.players)return;const merged=[...db.players];let added=0;data.players.forEach(p=>{const ex=merged.find(x=>x.name===p.name&&x.team===p.team);if(!ex){merged.push({...p,id:p.id||ID(),stats:p.stats||{wins:0,losses:0,appearances:0}});added++;}else{const nA=(p.achievements||[]).filter(a=>!(ex.achievements||[]).some(ea=>ea.event===a.event&&ea.year===a.year&&ea.place===a.place));ex.achievements=[...(ex.achievements||[]),...nA];}});persist({...db,players:merged});flash(`${added}名追加`,"success");}catch{flash("JSON読込失敗","error");}};reader.readAsText(file);e.target.value="";};

  const teams=useMemo(()=>[...new Set(db.players.map(p=>p.team).filter(Boolean))].sort(),[db.players]);
  const filtered=useMemo(()=>{let list=db.players;if(search){const q=search.toLowerCase();list=list.filter(p=>p.name.includes(q)||(p.furi||"").includes(q)||(p.team||"").includes(q));}if(fG!=="all")list=list.filter(p=>p.gender===fG);if(fC!=="all")list=list.filter(p=>p.category===fC);if(fT!=="all")list=list.filter(p=>p.team===fT);return[...list].sort((a,b)=>{if(sortBy==="name")return a.name.localeCompare(b.name,"ja");if(sortBy==="team")return(a.team||"").localeCompare(b.team||"","ja");if(sortBy==="wins")return(b.stats?.wins||0)-(a.stats?.wins||0);if(sortBy==="winrate"){const wr=p=>{const t=(p.stats?.wins||0)+(p.stats?.losses||0);return t?p.stats.wins/t:0;};return wr(b)-wr(a);}if(sortBy==="achievements")return(b.achievements?.length||0)-(a.achievements?.length||0);return 0;});},[db.players,search,fG,fC,fT,sortBy]);

  const totalW=db.players.reduce((s,p)=>s+(p.stats?.wins||0),0);
  const totalA=db.players.reduce((s,p)=>s+(p.achievements?.length||0),0);
  const totalChamp=db.players.reduce((s,p)=>s+(p.achievements?.filter(a=>a.place===1).length||0),0);
  const topWins=[...db.players].sort((a,b)=>(b.stats?.wins||0)-(a.stats?.wins||0)).slice(0,5).filter(p=>p.stats?.wins>0);
  const topAch=[...db.players].sort((a,b)=>(b.achievements?.length||0)-(a.achievements?.length||0)).slice(0,5).filter(p=>p.achievements?.length>0);

  return<div style={{minHeight:"100vh",background:"var(--bg)"}}>
    <style>{css}</style>
    <input type="file" ref={csvRef} accept=".csv" style={{display:"none"}} onChange={importCSV}/>
    <input type="file" ref={jsonRef} accept=".json" style={{display:"none"}} onChange={importJSON}/>

    {/* ── Header ── */}
    <header style={{background:"linear-gradient(135deg,#071e35,#0f4c81)",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 12px rgba(0,0,0,.15)"}}>
      <div style={{maxWidth:960,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:12,background:"linear-gradient(135deg,#2d7dd2,#60a5fa)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🏓</div>
          <div><div style={{fontSize:15,fontWeight:900,color:"#fff"}}>選手マスターDB</div><div style={{fontSize:9,color:"rgba(255,255,255,.35)"}}>釧路卓球協会 <span style={{color:"#86efac"}}>● 大会連動</span></div></div>
        </div>
      </div>
    </header>

    {/* ── Nav ── */}
    <nav style={{background:"#fff",borderBottom:"2px solid var(--border)"}}>
      <div style={{maxWidth:960,margin:"0 auto",display:"flex"}}>
        {[{id:"home",label:"ホーム",i:"🏠"},{id:"list",label:"選手一覧",i:"📋"},{id:"ranking",label:"ランキング",i:"🏆"}].map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{flex:"0 0 auto",padding:"11px 20px",border:"none",borderBottom:tab===t.id?"3px solid var(--pri)":"3px solid transparent",background:"transparent",color:tab===t.id?"var(--pri)":"#94a3b8",fontWeight:tab===t.id?800:500,fontSize:13,display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:14}}>{t.i}</span> {t.label}</button>)}
      </div>
    </nav>

    <main style={{maxWidth:960,margin:"0 auto",padding:"14px 12px"}}>

    {/* ══ HOME TAB ══ */}
    {tab==="home"&&<>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))",gap:8,marginBottom:14}}>
        <Stat n={db.players.length} l="登録選手" c="var(--pri)" i="🏓"/>
        <Stat n={teams.length} l="所属団体" c="#7c3aed" i="🏢"/>
        <Stat n={totalW} l="総勝利" c="var(--ok)" i="✌️"/>
        <Stat n={totalChamp} l="優勝" c="var(--gold)" i="🥇"/>
        <Stat n={totalA} l="入賞数" c="var(--bronze)" i="🏅"/>
      </div>

      {/* Quick actions */}
      <Card title="クイック操作" icon={<span>⚡</span>} accent="var(--pri)">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <button style={{...S.bp,fontSize:15,padding:"16px",borderRadius:14}} onClick={()=>{setFormP(null);setShowForm(true);}}><I.Add sz={16}/> 新規登録</button>
          <button style={{...S.bp,fontSize:15,padding:"16px",borderRadius:14,background:"linear-gradient(135deg,#059669,#34d399)"}} onClick={()=>setShowBulk(true)}><I.Up sz={16}/> 一括登録</button>
          <button style={{...S.bs,padding:"14px",borderRadius:14,fontSize:13}} onClick={()=>csvRef.current?.click()}><I.Up sz={13}/> CSV取込</button>
          <button style={{...S.bs,padding:"14px",borderRadius:14,fontSize:13}} onClick={exportCSV}><I.Dl sz={13}/> CSV出力</button>
        </div>
        <div style={{display:"flex",gap:4,marginTop:8}}>
          <button style={{...S.sm,background:"#f1f5f9",color:"var(--sub)",flex:1}} onClick={()=>jsonRef.current?.click()}><I.Up sz={10}/> JSON取込</button>
          <button style={{...S.sm,background:"#f1f5f9",color:"var(--sub)",flex:1}} onClick={exportJSON}><I.Dl sz={10}/> JSON出力</button>
          {db.players.length>0&&<button style={{...S.sm,background:"var(--err-bg)",color:"var(--err)"}} onClick={deleteAll}><I.Del sz={10}/> 全削除</button>}
        </div>
      </Card>

      {/* How it works */}
      {db.players.length===0&&<Card title="はじめかた" icon={<I.Help/>} accent="#7c3aed">
        <div style={{fontSize:13,lineHeight:1.9,color:"var(--txt)"}}>
          <div style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:10}}><span style={{background:"var(--pri)",color:"#fff",width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,flexShrink:0}}>1</span><div><b>選手を登録</b><br/><span style={{color:"var(--sub)",fontSize:12}}>「新規登録」で1名ずつ、または「一括登録」で複数名を一度に追加</span></div></div>
          <div style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:10}}><span style={{background:"var(--pri)",color:"#fff",width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,flexShrink:0}}>2</span><div><b>大会を運営</b><br/><span style={{color:"var(--sub)",fontSize:12}}>大会運営アプリ（v7）で試合を進行。結果は自動でこのDBに反映されます</span></div></div>
          <div style={{display:"flex",gap:8,alignItems:"flex-start"}}><span style={{background:"var(--pri)",color:"#fff",width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,flexShrink:0}}>3</span><div><b>戦績を確認</b><br/><span style={{color:"var(--sub)",fontSize:12}}>勝敗数・入賞回数・勝率がリアルタイムで集計。選手をタップでプロフィール表示</span></div></div>
        </div>
      </Card>}

      {topWins.length>0&&<Card title="勝利数ランキング" icon={<span>✌️</span>} accent="var(--ok)">
        {topWins.map((p,i)=><div key={p.id} onClick={()=>setDetailP(p)} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 0",borderBottom:"1px solid #f1f5f9",fontSize:12,cursor:"pointer"}}>
          <span style={{width:22,fontWeight:900,color:i<3?"var(--gold)":"var(--sub)",textAlign:"center"}}>{i+1}</span>
          <span style={{fontWeight:700,flex:1}}>{p.name}</span><span style={{fontSize:10,color:"var(--sub)"}}>{p.team}</span>
          <WR w={p.stats?.wins||0} l={p.stats?.losses||0}/>
        </div>)}
      </Card>}
    </>}

    {/* ══ LIST TAB ══ */}
    {tab==="list"&&<Card title="選手一覧" icon={<I.Usr/>} badge={`${filtered.length}/${db.players.length}`} accent="var(--pri)" right={<div style={{display:"flex",gap:3}}>
      <button style={{...S.sm,background:"var(--ok)",color:"#fff"}} onClick={()=>{setFormP(null);setShowForm(true);}}><I.Add sz={10}/> 登録</button>
      <button style={{...S.sm,background:"var(--pri-bg)",color:"var(--pri)"}} onClick={()=>setShowBulk(true)}><I.Up sz={10}/> 一括</button>
    </div>}>
      <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:10}}>
        <div style={{position:"relative",flex:"1 1 160px"}}><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 名前・所属で検索" style={{...S.inp,fontSize:12,padding:"8px 12px"}}/></div>
        <select value={fG} onChange={e=>setFG(e.target.value)} style={{...S.inp,width:"auto",padding:"8px",fontSize:11}}><option value="all">性別</option>{GENDERS.map(g=><option key={g.v} value={g.v}>{g.l}</option>)}</select>
        <select value={fC} onChange={e=>setFC(e.target.value)} style={{...S.inp,width:"auto",padding:"8px",fontSize:11}}><option value="all">カテゴリ</option>{CATS.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}</select>
        <select value={fT} onChange={e=>setFT(e.target.value)} style={{...S.inp,width:"auto",padding:"8px",fontSize:11,maxWidth:120}}><option value="all">所属</option>{teams.map(t=><option key={t} value={t}>{t}</option>)}</select>
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{...S.inp,width:"auto",padding:"8px",fontSize:11}}><option value="name">名前順</option><option value="team">所属順</option><option value="wins">勝利順</option><option value="winrate">勝率順</option><option value="achievements">入賞順</option></select>
      </div>
      <div style={{border:"1px solid var(--border)",borderRadius:12,overflow:"hidden"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 70px 65px 50px 50px 55px",padding:"8px 10px",fontSize:9,fontWeight:800,color:"var(--sub)",background:"#f8fafc",borderBottom:"2px solid var(--border)",gap:3}}>
          <div>選手名</div><div>所属</div><div style={{textAlign:"center"}}>勝敗</div><div style={{textAlign:"center"}}>出場</div><div style={{textAlign:"center"}}>🏆</div><div></div>
        </div>
        <div style={{maxHeight:460,overflowY:"auto"}}>
          {filtered.length===0&&<div style={{textAlign:"center",padding:28,color:"#94a3b8",fontSize:13}}>{db.players.length===0?<span>「<span style={{color:"var(--pri)",fontWeight:700}}>+ 登録</span>」または「<span style={{color:"var(--ok)",fontWeight:700}}>一括</span>」で選手を追加してください</span>:"条件に一致する選手がいません"}</div>}
          {filtered.map(p=>{const st=p.stats||{};const achN=p.achievements?.length||0;
            return<div key={p.id} className="fi" onClick={()=>setDetailP(p)} style={{display:"grid",gridTemplateColumns:"1fr 70px 65px 50px 50px 55px",padding:"9px 10px",fontSize:12,alignItems:"center",borderBottom:"1px solid #f1f5f9",gap:3,cursor:"pointer"}} onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background=""}>
              <div><div style={{fontWeight:700}}>{p.name}<span style={{fontSize:9,color:"#b0b8c4",marginLeft:4}}>{p.furi||""}</span></div><div style={{fontSize:9,color:"#94a3b8"}}>{GENDERS.find(g=>g.v===p.gender)?.l} {CATS.find(c=>c.v===p.category)?.l}</div></div>
              <div style={{fontSize:10,color:"var(--sub)"}}>{p.team||"−"}</div>
              <div style={{textAlign:"center"}}><WR w={st.wins||0} l={st.losses||0}/></div>
              <div style={{fontWeight:700,textAlign:"center"}}>{st.appearances||0}</div>
              <div style={{fontWeight:800,textAlign:"center",color:achN>0?"var(--gold)":"#e2e8f0"}}>{achN||"−"}</div>
              <div style={{display:"flex",gap:2}} onClick={e=>e.stopPropagation()}>
                <button style={{...S.sm,background:"var(--pri-bg)",color:"var(--pri)",padding:"3px 6px"}} onClick={()=>{setFormP(p);setShowForm(true);}}><I.Ed sz={9}/></button>
                <button style={{...S.sm,background:"var(--err-bg)",color:"var(--err)",padding:"3px 6px"}} onClick={()=>deletePlayer(p.id)}><I.Del sz={9}/></button>
              </div>
            </div>;})}
        </div>
      </div>
    </Card>}

    {/* ══ RANKING TAB ══ */}
    {tab==="ranking"&&<>
      <Card title="🥇 優勝回数ランキング" accent="var(--gold)">
        {topAch.length===0&&<div style={{textAlign:"center",padding:20,color:"#94a3b8",fontSize:12}}>大会結果がまだありません</div>}
        {topAch.map((p,i)=>{const w1=p.achievements.filter(a=>a.place===1).length,w2=p.achievements.filter(a=>a.place===2).length,w3=p.achievements.filter(a=>a.place===3).length;
          return<div key={p.id} onClick={()=>setDetailP(p)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 2px",borderBottom:"1px solid #f1f5f9",fontSize:12,cursor:"pointer"}}>
            <span style={{width:26,fontWeight:900,color:i===0?"var(--gold)":i===1?"var(--silver)":i===2?"var(--bronze)":"var(--sub)",textAlign:"center",fontSize:i<3?16:12}}>{i<3?["🥇","🥈","🥉"][i]:i+1}</span>
            <div style={{flex:1}}><span style={{fontWeight:700}}>{p.name}</span><span style={{fontSize:10,color:"var(--sub)",marginLeft:6}}>{p.team}</span></div>
            {w1>0&&<span style={{fontSize:11,fontWeight:800,color:"var(--gold)"}}>🥇×{w1}</span>}
            {w2>0&&<span style={{fontSize:11,fontWeight:800,color:"var(--silver)"}}>🥈×{w2}</span>}
            {w3>0&&<span style={{fontSize:11,fontWeight:800,color:"var(--bronze)"}}>🥉×{w3}</span>}
          </div>;})}
      </Card>
      <Card title="✌️ 勝利数ランキング" accent="var(--ok)">
        {topWins.length===0&&<div style={{textAlign:"center",padding:20,color:"#94a3b8",fontSize:12}}>大会結果がまだありません</div>}
        {topWins.map((p,i)=><div key={p.id} onClick={()=>setDetailP(p)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 2px",borderBottom:"1px solid #f1f5f9",fontSize:12,cursor:"pointer"}}>
          <span style={{width:26,fontWeight:900,color:i<3?"var(--ok)":"var(--sub)",textAlign:"center"}}>{i+1}</span>
          <span style={{fontWeight:700,flex:1}}>{p.name}</span><span style={{fontSize:10,color:"var(--sub)"}}>{p.team}</span>
          <WR w={p.stats?.wins||0} l={p.stats?.losses||0}/>
        </div>)}
      </Card>
    </>}

    </main>

    {/* ── Modals ── */}
    {showForm&&<PlayerForm player={formP} onSave={savePlayer} onClose={()=>setShowForm(false)}/>}
    {detailP&&<PlayerDetail player={detailP} onClose={()=>setDetailP(null)} onEdit={p=>{setFormP(p);setShowForm(true);}}/>}
    {showBulk&&<Mdl onClose={()=>setShowBulk(false)} w={520}><div style={{background:"var(--card)",borderRadius:16,overflow:"hidden",border:"1px solid var(--border)"}}>
      <div style={{background:"linear-gradient(135deg,#059669,#34d399)",color:"#fff",padding:"18px 22px"}}><div style={{fontSize:18,fontWeight:900}}>📋 一括選手登録</div><div style={{fontSize:12,opacity:.8,marginTop:2}}>1行に1名。名前と所属をカンマ区切り</div></div>
      <div style={{padding:18}}>
        <textarea value={bulkTxt} onChange={e=>setBulkTxt(e.target.value)} style={{...S.inp,height:220,resize:"vertical",fontSize:14,fontFamily:"monospace",lineHeight:1.8}} placeholder={"佐藤太郎, 釧路クラブ\n鈴木花子, 根室クラブ\n田中一郎, 十勝クラブ\n山田二郎\n高橋三郎, 北見クラブ"} autoFocus/>
        <div style={{fontSize:11,color:"var(--sub)",marginTop:6,lineHeight:1.6}}>💡 カンマ・タブ・「、」区切りに対応。所属は省略可能。同名同所属の選手は重複しません。</div>
        <div style={{display:"flex",gap:8,marginTop:14}}>
          <button style={{...S.bp,flex:1,fontSize:15,padding:"14px 24px",background:"linear-gradient(135deg,#059669,#34d399)"}} onClick={bulkImport}>
            <I.Ok sz={16}/> {bulkTxt.split("\n").filter(l=>l.trim()).length}名を登録
          </button>
          <button style={{...S.bs,padding:"14px 20px"}} onClick={()=>setShowBulk(false)}>キャンセル</button>
        </div>
      </div>
    </div></Mdl>}
    {toast&&<div className="fi" style={{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",background:toast.t==="error"?"var(--err)":toast.t==="success"?"var(--ok)":"var(--pri)",color:"#fff",padding:"12px 28px",borderRadius:14,fontSize:14,fontWeight:700,boxShadow:"0 4px 24px rgba(0,0,0,.2)",zIndex:1000}}>{toast.m}</div>}
  </div>;
}
