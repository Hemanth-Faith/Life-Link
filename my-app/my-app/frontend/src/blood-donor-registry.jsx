import { useState, useEffect, useCallback } from "react";

// ── Global CSS ────────────────────────────────────────────────────────────────
const makeGlobalStyles = (dark) => `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { width: 100%; min-height: 100vh; background: ${dark ? "#080810" : "#f5f0eb"}; transition: background 0.4s ease; }
  body { overflow-x: hidden; font-family: 'DM Sans', sans-serif; }
  select option { background: ${dark ? "#14141f" : "#fff"}; color: ${dark ? "#e8e0d8" : "#1a1a2e"}; }
  input::placeholder { color: ${dark ? "rgba(232,224,216,0.22)" : "rgba(60,40,40,0.3)"}; }
  input:focus, select:focus { border-color: rgba(180,30,45,0.6) !important; box-shadow: 0 0 0 3px rgba(180,30,45,0.12) !important; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(180,30,45,0.25); border-radius: 4px; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(22px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes scaleIn { from { opacity:0; transform:scale(0.93); } to { opacity:1; transform:scale(1); } }
  @keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(180,30,45,0.5);} 50%{box-shadow:0 0 0 8px rgba(180,30,45,0);} }
  @keyframes drip { 0%,100%{transform:rotate(-45deg) scale(1);} 50%{transform:rotate(-45deg) scale(1.08);} }
  @keyframes float { 0%,100%{transform:rotate(-45deg) translateY(0px);} 50%{transform:rotate(-45deg) translateY(-6px);} }
  @keyframes spin { from{transform:rotate(0deg);} to{transform:rotate(360deg);} }
  @keyframes emergencyFlash { 0%,100%{opacity:1;} 50%{opacity:0.65;} }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px) scale(0.96);} to{opacity:1;transform:translateY(0) scale(1);} }
  @keyframes statusPulse { 0%,100%{box-shadow:0 0 0 0 rgba(64,192,128,0.5);} 50%{box-shadow:0 0 0 6px rgba(64,192,128,0);} }
  @keyframes countIn { from{opacity:0;transform:translateY(8px) scale(0.85);} to{opacity:1;transform:translateY(0) scale(1);} }
  @keyframes slideInRight { from{opacity:0;transform:translateX(16px);} to{opacity:1;transform:translateX(0);} }

  .fade-up { animation: fadeUp 0.5s ease forwards; }
  .fade-in  { animation: fadeIn 0.4s ease forwards; }
  .scale-in { animation: scaleIn 0.35s ease forwards; }
  .s1{animation-delay:0.04s; opacity:0;} .s2{animation-delay:0.1s; opacity:0;}
  .s3{animation-delay:0.16s; opacity:0;} .s4{animation-delay:0.22s; opacity:0;}
  .s5{animation-delay:0.28s; opacity:0;} .s6{animation-delay:0.34s; opacity:0;}

  .donor-card { transition: transform 0.22s ease, box-shadow 0.22s ease !important; cursor:default; }
  .donor-card:hover { transform: translateY(-5px) !important; }

  .btn-p { transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease !important; }
  .btn-p:hover { transform:translateY(-2px) !important; filter:brightness(1.1) !important; }
  .btn-p:active { transform:translateY(0) !important; }

  .btn-s { transition: background 0.18s ease, border-color 0.18s ease !important; }
  .nav-btn { transition: all 0.18s ease !important; }

  .theme-btn { transition: all 0.2s ease !important; }
  .theme-btn:hover { transform: scale(1.05) !important; }
`;

function GlobalStyles({ dark }) {
  useEffect(() => {
    const id = "lifelink-gs";
    let el = document.getElementById(id);
    if (!el) { el = document.createElement("style"); el.id = id; document.head.appendChild(el); }
    el.textContent = makeGlobalStyles(dark);
  }, [dark]);
  return null;
}

// ── Constants ────────────────────────────────────────────────────────────────
const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const CITIES = ["Delhi","Mumbai","Bangalore","Chennai","Kolkata","Hyderabad","Pune","Ahmedabad","Jaipur","Lucknow","Surat","Nagpur","Indore","Bhopal","Patna","Vadodara","Coimbatore","Kochi","Chandigarh","Visakhapatnam","Uppal Kalan","Other"];
const CITY_COORDS = {
  "Delhi":[28.6139,77.209],"Mumbai":[19.076,72.8777],"Bangalore":[12.9716,77.5946],
  "Chennai":[13.0827,80.2707],"Kolkata":[22.5726,88.3639],"Hyderabad":[17.385,78.4867],
  "Pune":[18.5204,73.8567],"Ahmedabad":[23.0225,72.5714],"Jaipur":[26.9124,75.7873],
  "Lucknow":[26.8467,80.9462],"Uppal Kalan":[17.4053,78.5593],
};
const BG_COLORS = {"A+":"#c0392b","A-":"#e74c3c","B+":"#8e44ad","B-":"#9b59b6","AB+":"#16a085","AB-":"#1abc9c","O+":"#d35400","O-":"#e67e22"};

function hav(la1,lo1,la2,lo2){const R=6371,dL=(la2-la1)*Math.PI/180,dO=(lo2-lo1)*Math.PI/180,a=Math.sin(dL/2)**2+Math.cos(la1*Math.PI/180)*Math.cos(la2*Math.PI/180)*Math.sin(dO/2)**2;return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function ago(ts){const d=Date.now()-ts,m=Math.floor(d/60000);if(m<1)return"just now";if(m<60)return`${m}m ago`;const h=Math.floor(m/60);if(h<24)return`${h}h ago`;return`${Math.floor(h/24)}d ago`;}

// Removed hardcoded sample donors — keep SEEDS empty so UI shows real data only
const SEEDS = [];

// ── Theme tokens ──────────────────────────────────────────────────────────────
function tk(dark) {
  return {
    bg:         dark?"#080810":"#f5f0eb",
    card:       dark?"rgba(255,255,255,0.035)":"rgba(255,255,255,0.75)",
    input:      dark?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.85)",
    sel:        dark?"#0e0e1a":"#ffffff",
    nav:        dark?"rgba(8,8,16,0.9)":"rgba(245,240,235,0.93)",
    navBdr:     dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.08)",
    bdr:        dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.09)",
    bdrStrong:  dark?"rgba(255,255,255,0.14)":"rgba(0,0,0,0.14)",
    txt:        dark?"#e8e0d8":"#1e1010",
    muted:      dark?"rgba(232,224,216,0.45)":"rgba(30,16,16,0.45)",
    faint:      dark?"rgba(232,224,216,0.22)":"rgba(30,16,16,0.22)",
    head:       dark?"#f0e8e0":"#180808",
    acc:        "#e05060",
    accBg:      dark?"rgba(180,30,45,0.12)":"rgba(180,30,45,0.07)",
    accBdr:     dark?"rgba(180,30,45,0.28)":"rgba(180,30,45,0.22)",
    divider:    dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)",
    shadow:     dark?"rgba(0,0,0,0.45)":"rgba(0,0,0,0.1)",
    stat:       dark?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.65)",
    g1:         dark?"rgba(180,20,30,0.13)":"rgba(180,20,30,0.06)",
    g2:         dark?"rgba(180,20,30,0.07)":"rgba(180,20,30,0.03)",
    toggleBg:   dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.06)",
  };
}

// ── Primitives ────────────────────────────────────────────────────────────────
function Wrap({children}){ return <div style={{maxWidth:1120,margin:"0 auto",padding:"0 24px"}}>{children}</div>; }

function Inp({T,...p}){
  const {digitsOnly,onChange,maxLen,...rest} = p;
  const handle = (e)=>{
    let v = e && e.target ? e.target.value : e;
    if(digitsOnly) v = (v||"").toString().replace(/\D/g,'');
    if(maxLen) v = (v||"").toString().slice(0, maxLen);
    if(typeof onChange === 'function') onChange({target:{value:v}});
  };
  return <input inputMode={digitsOnly?"numeric":"text"} pattern={digitsOnly?"\\d*":undefined} maxLength={maxLen} onChange={handle} style={{padding:"10px 14px",borderRadius:8,background:T.input,border:`1px solid ${T.bdr}`,color:T.txt,fontSize:13.5,fontFamily:"'DM Sans',sans-serif",outline:"none",width:"100%",transition:"border 0.2s,box-shadow 0.2s"}} {...rest}/>;
}
function Sel({T,children,...p}){
  return <select style={{padding:"10px 14px",borderRadius:8,background:T.sel,border:`1px solid ${T.bdr}`,color:T.txt,fontSize:13.5,fontFamily:"'DM Sans',sans-serif",outline:"none",cursor:"pointer",width:"100%",transition:"border 0.2s,box-shadow 0.2s"}} {...p}>{children}</select>;
}
function Lbl({children,T}){ return <label style={{fontSize:10.5,letterSpacing:"0.1em",textTransform:"uppercase",color:T.muted,fontWeight:500}}>{children}</label>; }

function BtnP({children,onClick,style={}}){
  return <button className="btn-p" onClick={onClick} style={{padding:"11px 26px",borderRadius:9,background:"linear-gradient(135deg,#b41e2d,#7a0d18)",border:"none",color:"#f5ede8",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,fontWeight:500,boxShadow:"0 4px 20px rgba(180,30,45,0.3)",letterSpacing:"0.01em",...style}}>{children}</button>;
}
function BtnS({children,onClick,T,style={}}){
  return <button className="btn-s" onClick={onClick} style={{padding:"11px 26px",borderRadius:9,background:"transparent",border:`1px solid ${T.bdr}`,color:T.txt,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,fontWeight:400,...style}}>{children}</button>;
}

function SecHead({title,sub,T,style={}}){
  return (
    <div style={{marginBottom:28,...style}}>
      <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:T.head,marginBottom:6,letterSpacing:"-0.02em"}}>{title}</h2>
      {sub&&<p style={{fontSize:13.5,color:T.muted,fontStyle:"italic"}}>{sub}</p>}
    </div>
  );
}

function Card({children,T,style={}}){
  return (
    <div style={{background:T.card,border:`1px solid ${T.bdr}`,borderRadius:16,backdropFilter:"blur(14px)",boxShadow:`0 4px 24px ${T.shadow}`,...style}}>
      {children}
    </div>
  );
}

function BloodDrop({group,size=44,animate=false}){
  const col = BG_COLORS[group]||"#b41e2d";
  return (
    <div style={{width:size,height:size,borderRadius:"50% 50% 50% 0",background:`linear-gradient(135deg,${col},${col}99)`,transform:"rotate(-45deg)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 6px 20px ${col}55`,flexShrink:0,animation:animate?"float 3.5s ease-in-out infinite":"none"}}>
      <span style={{transform:"rotate(45deg)",fontSize:size*0.22,fontWeight:800,color:"#fff",lineHeight:1.1,textAlign:"center",letterSpacing:"-0.03em"}}>{group}</span>
    </div>
  );
}

function Empty({icon,msg,sub,T}){
  return (
    <div style={{textAlign:"center",padding:"64px 20px",color:T.muted,animation:"fadeIn 0.4s ease"}}>
      <div style={{fontSize:40,marginBottom:14}}>{icon}</div>
      <div style={{fontSize:15,fontStyle:"italic"}}>{msg}</div>
      {sub&&<div style={{fontSize:12,marginTop:8,color:T.faint}}>{sub}</div>}
    </div>
  );
}

// ── Donor Card ────────────────────────────────────────────────────────────────
function DCard({donor,showPhone,T,dark,index=0}){
  const [rev,setRev]=useState(false);
  const col=BG_COLORS[donor.bloodGroup]||"#b41e2d";
  return (
    <div className={`donor-card fade-up s${Math.min(index+1,6)}`}
      style={{background:T.card,border:`1px solid ${donor.available?`${col}28`:T.bdr}`,borderRadius:14,padding:22,position:"relative",overflow:"hidden",backdropFilter:"blur(10px)",boxShadow:dark?"0 4px 20px rgba(0,0,0,0.2)":"0 4px 16px rgba(0,0,0,0.07)"}}>
      {/* top line */}
      <div style={{position:"absolute",top:0,left:0,right:0,height:2.5,background:donor.available?`linear-gradient(90deg,${col},transparent)`:`linear-gradient(90deg,${T.divider},transparent)`}}/>
      {/* badge */}
      <div style={{position:"absolute",top:18,right:18}}><BloodDrop group={donor.bloodGroup} size={42}/></div>
      <div style={{paddingRight:54}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:700,color:T.head,marginBottom:3}}>{donor.name}</div>
        <div style={{fontSize:12,color:T.muted,fontStyle:"italic",marginBottom:12}}>{donor.city}{donor.pincode?` · ${donor.pincode}`:""} · {ago(donor.createdAt)}</div>
        {donor.dist!==undefined&&(
          <div style={{fontSize:12,color:T.muted,marginBottom:8,display:"flex",alignItems:"center",gap:5}}>
            <span>📍</span><span>{donor.dist<1?"< 1 km away":`~${Math.round(donor.dist)} km away`}</span>
          </div>
        )}
        <div style={{display:"flex",alignItems:"center",gap:7}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:donor.available?"#40c080":"#777",boxShadow:donor.available?"0 0 8px rgba(64,192,128,0.6)":"none",animation:donor.available?"statusPulse 2.5s ease-in-out infinite":"none"}}/>
          <span style={{fontSize:12,color:donor.available?"#40c080":T.muted}}>{donor.available?"Available to donate":"Not available"}</span>
        </div>
        {showPhone&&donor.available&&(
          <div style={{marginTop:14}}>
            {!rev?(
              <button onClick={()=>setRev(true)} style={{padding:"6px 14px",borderRadius:7,background:T.accBg,border:`1px solid ${T.accBdr}`,color:T.acc,cursor:"pointer",fontSize:12,fontWeight:500,fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s"}}>Reveal Contact</button>
            ):(
              <div style={{display:"inline-flex",alignItems:"center",gap:7,fontSize:13,color:T.txt,background:T.accBg,border:`1px solid ${T.accBdr}`,borderRadius:7,padding:"6px 12px",animation:"scaleIn 0.25s ease"}}>
                <span>📞</span><strong>{donor.phone}</strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App(){
  const [dark,setDark]=useState(true);
  const [tab,setTab]=useState("home");
  const [donors,setDonors]=useState([]);
  const [user,setUser]=useState(null);
  const [toast,setToast]=useState(null);
  const [loading,setLoading]=useState(true);
  const [emer,setEmer]=useState(false);
  const [signInOpen,setSignInOpen]=useState(false);
  const [signInPhone,setSignInPhone]=useState("");
  const [showSignOutModal,setShowSignOutModal]=useState(false);
  const T=tk(dark);

  useEffect(()=>{
    async function load(){
      try{
        let dr = null, ur = null, tr = null;
        if (window && window.storage && typeof window.storage.get === "function"){
          dr = await window.storage.get("bdr2_donors");
          ur = await window.storage.get("bdr2_user");
          tr = await window.storage.get("bdr2_theme");
        }

        // donors: prefer server list when available
        let serverDonors = null;
        try{
          const r = await fetch('/api/donors');
          if(r.ok){
            const docs = await r.json();
            serverDonors = docs.map(d=>({id:d._id||d.id,name:d.name,bloodGroup:d.bloodGroup,phone:d.phone,city:d.city,pincode:d.pincode,available:!!d.available,createdAt:d.createdAt?new Date(d.createdAt).getTime():Date.now()}));
          }
        }catch(e){/* no server */}

        if(serverDonors && serverDonors.length>=0){
          setDonors(serverDonors);
        } else if (dr && dr.value) {
          setDonors(JSON.parse(dr.value));
        } else {
          const ls = localStorage.getItem("bdr2_donors");
          setDonors(ls ? JSON.parse(ls) : SEEDS);
        }

        // user
        if (ur && ur.value) {
          setUser(JSON.parse(ur.value));
        } else {
          const u = localStorage.getItem("bdr2_user");
          if (u) setUser(JSON.parse(u));
        }

        // theme
        if (tr && tr.value) {
          setDark(JSON.parse(tr.value));
        } else {
          const t = localStorage.getItem("bdr2_theme");
          if (t) setDark(JSON.parse(t));
        }
      }catch(err){
        console.warn("load fallback:", err);
        // No fallback dummy donors — start with an empty list
        setDonors([]);
      }
      setLoading(false);
    }
    load();
  },[]);

  const saveDonors=useCallback(async(u)=>{
    setDonors(u);
    try{
      if (window && window.storage && typeof window.storage.set === "function"){
        await window.storage.set("bdr2_donors", JSON.stringify(u));
      } else {
        localStorage.setItem("bdr2_donors", JSON.stringify(u));
      }
    }catch(e){
      try{ localStorage.setItem("bdr2_donors", JSON.stringify(u)); }catch(_){}
    }
  },[]);

  const saveUser=useCallback(async(u)=>{
    setUser(u);
    try{
      if (window && window.storage && typeof window.storage.set === "function"){
        if (u) await window.storage.set("bdr2_user", JSON.stringify(u));
        else await window.storage.delete("bdr2_user");
      } else {
        if (u) localStorage.setItem("bdr2_user", JSON.stringify(u));
        else localStorage.removeItem("bdr2_user");
      }
    }catch(e){
      try{ if (u) localStorage.setItem("bdr2_user", JSON.stringify(u)); else localStorage.removeItem("bdr2_user"); }catch(_){}
    }
  },[]);

  const toggleTheme=async()=>{
    const n=!dark; setDark(n);
    try{
      if (window && window.storage && typeof window.storage.set === "function"){
        await window.storage.set("bdr2_theme", JSON.stringify(n));
      } else {
        localStorage.setItem("bdr2_theme", JSON.stringify(n));
      }
    }catch(e){ try{ localStorage.setItem("bdr2_theme", JSON.stringify(n)); }catch(_){} }
  };
  const toast2=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3800);};

  const stats={total:donors.length,avail:donors.filter(d=>d.available).length,cities:new Set(donors.map(d=>d.city)).size,groups:new Set(donors.map(d=>d.bloodGroup)).size};

  const appStyle={width:"100%",minHeight:"100vh",background:T.bg,color:T.txt,fontFamily:"'DM Sans',sans-serif",position:"relative",overflowX:"hidden",transition:"background 0.4s ease,color 0.3s ease"};

  if(loading) return(
    <div style={{...appStyle,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <GlobalStyles dark={dark}/>
      <div style={{textAlign:"center"}}>
        <div style={{width:52,height:52,borderRadius:"50% 50% 50% 0",background:"linear-gradient(135deg,#b41e2d,#7a0d18)",transform:"rotate(-45deg)",margin:"0 auto 20px",animation:"drip 1.5s ease-in-out infinite",boxShadow:"0 0 24px rgba(180,30,45,0.5)"}}/>
        <p style={{color:T.muted,fontStyle:"italic",fontSize:14}}>Loading LifeLink…</p>
      </div>
    </div>
  );

  return(
    <div style={appStyle}>
      <GlobalStyles dark={dark}/>
      {/* Ambient glows */}
      <div style={{position:"fixed",width:700,height:700,borderRadius:"50%",background:`radial-gradient(circle,${T.g1} 0%,transparent 70%)`,top:-280,right:-200,zIndex:0,pointerEvents:"none",transition:"background 0.4s"}}/>
      <div style={{position:"fixed",width:500,height:500,borderRadius:"50%",background:`radial-gradient(circle,${T.g2} 0%,transparent 70%)`,bottom:-150,left:-150,zIndex:0,pointerEvents:"none",transition:"background 0.4s"}}/>
      {/* Grain */}
      <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:dark?0.35:0.12,backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`}}/>

      {/* Nav */}
      <nav style={{position:"sticky",top:0,zIndex:100,borderBottom:`1px solid ${T.navBdr}`,backdropFilter:"blur(24px) saturate(180%)",background:T.nav,transition:"background 0.4s"}}>
        <div style={{maxWidth:1120,margin:"0 auto",padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between",height:66,gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer",flexShrink:0}} onClick={()=>setTab("home")}>
            <div style={{width:36,height:36,borderRadius:"50% 50% 50% 0",background:"linear-gradient(135deg,#b41e2d,#7a0d18)",transform:"rotate(-45deg)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 20px rgba(180,30,45,0.45)",animation:"drip 3s ease-in-out infinite"}}>
              <span style={{transform:"rotate(45deg)",fontSize:16}}>♥</span>
            </div>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:19,fontWeight:900,color:T.head,lineHeight:1,letterSpacing:"-0.01em"}}>LifeLink</div>
              <div style={{fontSize:9,color:T.faint,letterSpacing:"0.14em",textTransform:"uppercase"}}>Blood Registry</div>
            </div>
          </div>
          <div style={{display:"flex",gap:3,alignItems:"center",flexWrap:"wrap"}}>
            {["home","find","profile"].map((tb,i)=>(
              <button key={tb} className="nav-btn" onClick={()=>setTab(tb)}
                style={{padding:"7px 15px",borderRadius:8,border:`1px solid ${tab===tb?T.accBdr:"transparent"}`,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:tab===tb?500:400,background:tab===tb?T.accBg:"transparent",color:tab===tb?T.acc:T.muted}}>
                {["Home","Find Donor","Profile"][i]}
              </button>
            ))}
            <button
              className="theme-btn"
              onClick={toggleTheme}
              aria-label={dark?"Switch to light theme":"Switch to dark theme"}
              title={dark?"Switch to light":"Switch to dark"}
              style={{
                marginLeft:8,
                padding:8,
                width:40,
                height:36,
                borderRadius:10,
                border:`1px solid ${T.bdr}`,
                background:T.toggleBg,
                color:T.muted,
                cursor:"pointer",
                fontSize:16,
                display:"inline-flex",
                alignItems:"center",
                justifyContent:"center",
              }}
            >
              <span>{dark?"☀️":"🌙"}</span>
            </button>
            {user ? (
              <button className="nav-btn" onClick={()=>setShowSignOutModal(true)} style={{marginLeft:8,padding:"7px 12px",borderRadius:8,border:`1px solid ${T.bdr}`,background:"transparent",color:T.txt,cursor:"pointer",fontSize:13,fontFamily:"'DM Sans',sans-serif"}}>🔓 Sign Out</button>
            ) : (
              <button className="nav-btn" onClick={()=>setTab("login")} style={{marginLeft:8,padding:"7px 12px",borderRadius:8,border:`1px solid ${T.bdr}`,background:"transparent",color:T.txt,cursor:"pointer",fontSize:13,fontFamily:"'DM Sans',sans-serif"}}>🔐 Sign In</button>
            )}
          </div>
        </div>
      </nav>
      

      {/* Toast */}
      {toast&&(
        <div style={{position:"fixed",bottom:28,right:28,zIndex:9999,padding:"13px 20px",borderRadius:12,background:toast.type==="success"?(dark?"rgba(15,100,55,0.97)":"rgba(20,130,70,0.97)"):"rgba(180,30,45,0.97)",border:`1px solid ${toast.type==="success"?"rgba(64,192,128,0.35)":"rgba(224,80,96,0.35)"}`,color:"#f0e8e0",fontSize:13,backdropFilter:"blur(20px)",boxShadow:`0 12px 40px ${T.shadow}`,maxWidth:340,display:"flex",alignItems:"center",gap:10,animation:"toastIn 0.3s ease forwards"}}>
          <span style={{fontSize:18}}>{toast.type==="success"?"✓":"⚠"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Sign-out confirmation modal (in-app) */}
      {showSignOutModal && (
        <div style={{position:"fixed",inset:0,zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.35)"}}>
          <div style={{width:360,maxWidth:"92%",background:T.card,border:`1px solid ${T.bdr}`,borderRadius:12,padding:18,boxShadow:`0 12px 40px ${T.shadow}`,textAlign:"center"}}>
            <div style={{fontSize:16,fontWeight:700,color:T.head,marginBottom:8}}>Sign out</div>
            <div style={{color:T.muted,fontSize:14,marginBottom:16}}>Are you sure you want to sign out?</div>
            <div style={{display:"flex",justifyContent:"center",gap:10}}>
              <button onClick={()=>setShowSignOutModal(false)} className="nav-btn" style={{padding:"8px 12px",borderRadius:8,border:`1px solid ${T.bdr}`,background:"transparent",color:T.txt}}>Cancel</button>
              <button onClick={async()=>{ await saveUser(null); toast2("Signed out"); setTab("home"); setShowSignOutModal(false); }} className="btn-p" style={{padding:"8px 12px",borderRadius:8,border:`1px solid ${T.accBdr}`,background:T.accBg,color:T.acc}}>Sign Out</button>
            </div>
          </div>
        </div>
      )}

      <div style={{position:"relative",zIndex:1}}>
        {tab==="home"     &&<HomePage     T={T} dark={dark} stats={stats} donors={donors} setTab={setTab} emer={emer} setEmer={setEmer} user={user}/>}        
        {tab==="find"     &&<FindPage     T={T} dark={dark} donors={donors} toast2={toast2} emer={emer} setEmer={setEmer}/>}
        {tab==="register" &&<RegisterPage T={T} dark={dark} donors={donors} saveDonors={saveDonors} saveUser={saveUser} user={user} toast2={toast2} setTab={setTab}/>}
        {tab==="profile"  &&<ProfilePage  T={T} dark={dark} user={user} donors={donors} saveDonors={saveDonors} saveUser={saveUser} toast2={toast2} setTab={setTab}/>}
        {tab==="login"    &&<LoginPage    T={T} dark={dark} donors={donors} saveUser={saveUser} saveDonors={saveDonors} toast2={toast2} setTab={setTab}/>}
      </div>
    </div>
  );
}

// ── Home ──────────────────────────────────────────────────────────────────────
// ── Login ─────────────────────────────────────────────────────────────────────
function LoginPage({T,dark,donors,saveUser,saveDonors,toast2,setTab}){
  const [phone,setPhone]=useState("");
  const [password,setPassword]=useState("");
  const submit=async()=>{
    const norm=(s)=>(s||"").toString().replace(/\D/g,'');
    const q=norm(phone);
    if(!q){ toast2("Enter phone number","error"); return; }
    if(!password){ toast2("Enter password","error"); return; }
    const found = donors.find(d=> (d.phone||"").replace(/\D/g,'').endsWith(q));
    if(!found){ toast2("No account found — please register","error"); setTab("register"); return; }
    if(!found.password){ toast2("Account missing password — please re-register","error"); setTab("register"); return; }
    if(found.password!==password){ toast2("Incorrect password","error"); return; }
    await saveUser({id:found.id,name:found.name});
    toast2(`Signed in as ${found.name}`);
    setTab("home");
  };

  return (
    <Wrap>
      <div style={{padding:"64px 0",maxWidth:540,margin:"0 auto"}}>
        <SecHead title="Sign In" sub="Enter your phone and password to sign in" T={T} />
        <Card T={T} style={{padding:22}}>
          <div style={{display:"grid",gap:12}}>
            <div>
              <Lbl T={T}>Phone number</Lbl>
              <Inp T={T} digitsOnly placeholder="e.g. 9810011223" value={phone} onChange={e=>setPhone(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") submit(); }} />
            </div>
            <div>
              <Lbl T={T}>Password *</Lbl>
              <Inp T={T} type="password" placeholder="Your password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") submit(); }} />
            </div>
            <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:6}}>
              <BtnS T={T} onClick={()=>setTab("home")}>Cancel</BtnS>
              <BtnP onClick={submit}>Sign In</BtnP>
            </div>
          </div>
        </Card>
        <div style={{marginTop:12,textAlign:"center",color:T.muted,fontSize:13}}>
          Don’t have an account? <button onClick={()=>setTab("register")} style={{background:"transparent",border:"none",color:T.acc,cursor:"pointer"}}>Register</button>
        </div>
      </div>
    </Wrap>
  );
}

function HomePage({T,dark,stats,donors,setTab,emer,setEmer,user}){
  const recent=[...donors].filter(d=>d.available).sort((a,b)=>b.createdAt-a.createdAt).slice(0,4);
  return(
    <Wrap>
      {/* Hero */}
      <div style={{padding:"88px 0 64px",borderBottom:`1px solid ${T.divider}`,textAlign:"center"}}>
        <div className="fade-up s1" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"5px 16px",borderRadius:24,background:T.accBg,border:`1px solid ${T.accBdr}`,fontSize:11,letterSpacing:"0.12em",textTransform:"uppercase",color:T.acc,marginBottom:28}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:T.acc,animation:"pulse 2s ease infinite",display:"inline-block"}}/>
          India's Blood Donor Network
        </div>
        <h1 className="fade-up s2" style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(2.8rem,6.5vw,5rem)",fontWeight:900,lineHeight:1.02,letterSpacing:"-0.03em",color:T.head,margin:"0 0 22px"}}>
          Every Drop<br/>
          <span style={{color:T.acc,position:"relative"}}>
            Saves a Life
            <svg style={{position:"absolute",bottom:-8,left:0,width:"100%",height:7,overflow:"visible"}} viewBox="0 0 200 8" preserveAspectRatio="none">
              <path d="M0 6 Q50 0 100 5 Q150 10 200 4" stroke="#e05060" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.55"/>
            </svg>
          </span>
        </h1>
        <p className="fade-up s3" style={{fontSize:16,color:T.muted,maxWidth:520,margin:"0 auto 42px",lineHeight:1.75,fontStyle:"italic"}}>
          Connect with verified blood donors across India.<br/>In an emergency, every second counts.
        </p>
        <div className="fade-up s4" style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
          <BtnP onClick={()=>setTab("find")}>🔍 Find a Donor</BtnP>
          <BtnS T={T} onClick={()=>setTab("register")}>{user?"View My Profile":"Register as Donor"}</BtnS>
        </div>
      </div>

      <div style={{padding:"48px 0"}}>
        {/* Emergency Banner */}
        <div className="fade-up s1" style={{background:emer?"linear-gradient(135deg,rgba(180,30,45,0.18),rgba(120,10,20,0.12))":T.accBg,border:`1px solid ${T.accBdr}`,borderRadius:16,padding:"22px 28px",marginBottom:40,display:"flex",flexWrap:"wrap",gap:18,alignItems:"center",backdropFilter:"blur(12px)",animation:emer?"emergencyFlash 1.5s ease-in-out infinite":"none"}}>
          <span style={{fontSize:28}}>🚨</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,color:T.acc,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:4}}>Emergency Mode{emer?" — ACTIVE":""}</div>
            <p style={{fontSize:13.5,color:T.muted,margin:0}}>Activate to alert all nearby available donors instantly in your area.</p>
          </div>
          <BtnP onClick={()=>setEmer(!emer)} style={{background:emer?"linear-gradient(135deg,#c04010,#802000)":"linear-gradient(135deg,#b41e2d,#7a0d18)"}}>
            {emer?"✓ Active — Deactivate":"Activate Emergency Alert"}
          </BtnP>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(148px,1fr))",gap:16,marginBottom:52}}>
          {[{n:stats.total,l:"Registered",ic:"👥"},{n:stats.avail,l:"Available Now",ic:"✅"},{n:stats.cities,l:"Cities",ic:"📍"},{n:stats.groups,l:"Blood Groups",ic:"🩸"}].map((s,i)=>(
            <div key={s.l} className={`fade-up s${i+1}`} style={{background:T.stat,border:`1px solid ${T.bdr}`,borderRadius:14,padding:"22px 16px",textAlign:"center",backdropFilter:"blur(10px)",boxShadow:dark?"0 4px 20px rgba(0,0,0,0.2)":"0 4px 16px rgba(0,0,0,0.05)"}}>
              <div style={{fontSize:22,marginBottom:8}}>{s.ic}</div>
              <span style={{fontSize:38,fontWeight:900,color:T.acc,display:"block",lineHeight:1,fontFamily:"'Playfair Display',serif",animation:"countIn 0.5s ease forwards"}}>{s.n}</span>
              <span style={{fontSize:11,color:T.muted,letterSpacing:"0.08em",textTransform:"uppercase",marginTop:5,display:"block"}}>{s.l}</span>
            </div>
          ))}
        </div>

        {/* Blood group grid */}
        <div style={{marginBottom:48}}>
          <SecHead title="Blood Groups at a Glance" T={T}/>
          <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
            {BLOOD_GROUPS.map(bg=>{
              const cnt=donors.filter(d=>d.bloodGroup===bg&&d.available).length;
              const col=BG_COLORS[bg];
              return(
                <div key={bg} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 18px",borderRadius:12,background:T.card,border:`1px solid ${col}28`,backdropFilter:"blur(8px)",minWidth:108,transition:"transform 0.18s"}}>
                  <div style={{width:9,height:9,borderRadius:"50%",background:col,boxShadow:`0 0 8px ${col}66`}}/>
                  <span style={{fontWeight:700,color:T.head,fontSize:14}}>{bg}</span>
                  <span style={{fontSize:12,color:T.muted}}>{cnt} avail.</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent */}
        <SecHead title="Recently Available" sub="Donors who recently updated their availability" T={T}/>
        {recent.length>0?(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
            {recent.map((d,i)=><DCard key={d.id} donor={d} T={T} dark={dark} index={i}/>)}
          </div>
        ):<Empty icon="🩸" msg="No donors yet. Be the first to register!" T={T}/>}
      </div>
    </Wrap>
  );
}

// ── Find ──────────────────────────────────────────────────────────────────────
function FindPage({T,dark,donors,toast2,emer,setEmer}){
  const [bg,setBg]=useState("");
  const [city,setCity]=useState("");
  const [pin,setPin]=useState("");
  const [res,setRes]=useState(null);
  const [searched,setSearched]=useState(false);
  const [busy,setBusy]=useState(false);

  const search=()=>{
    setBusy(true);
    setTimeout(()=>{
      let r=donors.filter(d=>d.available);
      if(bg) r=r.filter(d=>d.bloodGroup===bg);
      if(city) r=r.filter(d=>d.city.toLowerCase().includes(city.toLowerCase()));
      if(pin) r=r.filter(d=>d.pincode.includes(pin.trim()));
      const sc=city&&CITY_COORDS[city];
      if(sc) r=r.map(d=>{const dc=CITY_COORDS[d.city];return{...d,dist:dc?hav(sc[0],sc[1],dc[0],dc[1]):9999};}).sort((a,b)=>a.dist-b.dist);
      setRes(r);setSearched(true);setBusy(false);
    },400);
  };

  const handleEmer=()=>{
    if(!bg){toast2("Select a blood group for the emergency alert","error");return;}
    setEmer(true);toast2(`🚨 Emergency alert activated for ${bg} donors!`);search();
  };

  return(
    <Wrap>
      <div style={{padding:"48px 0"}}>
        <SecHead title="Find Blood Donors" sub="Search by blood group, city, or pincode" T={T}/>
        {emer&&(
          <div className="fade-up" style={{background:"rgba(180,30,45,0.1)",border:"1px solid rgba(180,30,45,0.28)",borderRadius:12,padding:"14px 20px",marginBottom:20,display:"flex",alignItems:"center",gap:12,animation:"emergencyFlash 1.5s ease-in-out infinite"}}>
            <span style={{fontSize:20}}>🚨</span>
            <span style={{flex:1,fontSize:13,color:"#f0a0a0"}}>Emergency mode active</span>
            <button onClick={()=>setEmer(false)} style={{padding:"5px 12px",borderRadius:6,background:T.accBg,border:`1px solid ${T.accBdr}`,color:T.acc,cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif"}}>Cancel</button>
          </div>
        )}
        <Card T={T} style={{padding:24,marginBottom:28}}>
          <div style={{display:"flex",gap:14,flexWrap:"wrap",alignItems:"flex-end"}}>
            {[
              {label:"Blood Group",el:<Sel T={T} value={bg} onChange={e=>setBg(e.target.value)}><option value="">Any Blood Group</option>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</Sel>},
              {label:"City",el:<Sel T={T} value={city} onChange={e=>setCity(e.target.value)}><option value="">Any City</option>{CITIES.map(c=><option key={c}>{c}</option>)}</Sel>},
              {label:"Pincode",el:<Inp T={T} placeholder="e.g. 110001" value={pin} onChange={e=>setPin(e.target.value)}/>},
            ].map(f=>(
              <div key={f.label} style={{flex:"1 1 150px"}}>
                <Lbl T={T}>{f.label}</Lbl>
                <div style={{marginTop:6}}>{f.el}</div>
              </div>
            ))}
            <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              <BtnP onClick={search} style={{minWidth:86}}>{busy?<span style={{display:"inline-block",animation:"spin 0.7s linear infinite"}}>⟳</span>:"Search"}</BtnP>
              <button onClick={handleEmer} style={{padding:"11px 18px",borderRadius:9,background:"transparent",border:`1px solid ${T.accBdr}`,color:T.acc,cursor:"pointer",fontSize:13,fontFamily:"'DM Sans',sans-serif",fontWeight:500,transition:"all 0.18s"}}>🚨 Emergency</button>
            </div>
          </div>
        </Card>
        {searched&&res&&(
          <div className="fade-in">
            <div style={{marginBottom:20,fontSize:13.5,color:T.muted,fontStyle:"italic"}}>Found <strong style={{color:T.acc,fontStyle:"normal"}}>{res.length}</strong> available donor{res.length!==1?"s":""}{bg&&` · ${bg}`}{city&&` · ${city}`}</div>
            {res.length>0?(
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
                {res.map((d,i)=><DCard key={d.id} donor={d} showPhone T={T} dark={dark} index={i}/>)}
              </div>
            ):<Empty icon="🩸" msg="No available donors found." sub="Try broadening your criteria or a nearby city." T={T}/>}
          </div>
        )}
        {!searched&&<Empty icon="🔍" msg="Select criteria above and press Search" T={T}/>}
      </div>
    </Wrap>
  );
}

// ── Register ──────────────────────────────────────────────────────────────────
function RegisterPage({T,dark,donors,saveDonors,saveUser,user,toast2,setTab}){
  const ex=user?donors.find(d=>d.id===user.id):null;
  const [form,setForm]=useState({name:ex?.name||"",bloodGroup:ex?.bloodGroup||"",phone:ex?.phone||"",city:ex?.city||"",pincode:ex?.pincode||"",available:ex?.available!==undefined?ex.available:true,password:ex?.password||""});
  const [done,setDone]=useState(false);
  const [saving,setSaving]=useState(false);
  const [showPassword,setShowPassword]=useState(false);
  const upd=k=>e=>setForm(f=>({...f,[k]:e.target.value}));

  const submit=async()=>{
    if(!form.name||!form.bloodGroup||!form.phone||!form.city||!form.password){toast2("Please fill in all required fields","error");return;}
    if(form.phone && form.phone.toString().replace(/\D/g,'').length>10){ toast2("Phone cannot exceed 10 digits","error"); return; }
    setSaving(true);
    await new Promise(r=>setTimeout(r,500));
    try{
      // If registering new, prefer server POST when available
      if(!ex){
        try{
          const r = await fetch('/api/donors',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,createdAt:new Date().toISOString()})});
          if(r.ok){
            const d = await r.json();
            const nd = {id:d._id,name:d.name,bloodGroup:d.bloodGroup,phone:d.phone,city:d.city,pincode:d.pincode,available:!!d.available,createdAt:d.createdAt?new Date(d.createdAt).getTime():Date.now(),password:form.password};
            await saveDonors([...donors,nd]);
            await saveUser({id:nd.id,name:nd.name});
            toast2("Registered successfully! Thank you 🩸");
            setDone(true);
            setSaving(false);
            return;
          }
        }catch(err){/* server not available */}
        // fallback to local
        const nd={...form,id:uid(),createdAt:Date.now()};
        await saveDonors([...donors,nd]);
        await saveUser({id:nd.id,name:form.name});
        toast2("Registered successfully! Thank you 🩸");
        setDone(true);
        setSaving(false);
        return;
      }

      // updating existing
      // if ex.id looks like a Mongo id (24 hex), try server PUT
      const isMongoId = typeof ex.id === 'string' && ex.id.match(/^[0-9a-fA-F]{24}$/);
      if(isMongoId){
        try{
          const r = await fetch(`/api/donors/${ex.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
          if(r.ok){
            const updated = await r.json();
            const updatedLocal = donors.map(d=>d.id===ex.id?{...d,...form,createdAt:updated.createdAt?new Date(updated.createdAt).getTime():d.createdAt}:d);
            await saveDonors(updatedLocal);
            await saveUser({id:ex.id,name:form.name});
            toast2("Profile updated!");
            setSaving(false);
            return;
          }
        }catch(err){/* fallthrough to local update */}
      }

      // fallback local update
      await saveDonors(donors.map(d=>d.id===ex.id?{...d,...form}:d));
      await saveUser({id:ex.id,name:form.name});
      toast2("Profile updated!");
    }catch(e){
      console.warn('register error',e);
      toast2("Unable to save — try again","error");
    }
    setSaving(false);
  };

  if(done) return(
    <Wrap>
      <div className="scale-in" style={{padding:"80px 0",textAlign:"center"}}>
        <div style={{fontSize:64,marginBottom:20,display:"inline-block",animation:"float 3s ease-in-out infinite"}}>🩸</div>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:32,color:T.head,marginBottom:12}}>You're a Life Saver!</h2>
        <p style={{color:T.muted,fontStyle:"italic",marginBottom:32,maxWidth:440,margin:"0 auto 32px"}}>Your registration is complete. You may receive requests from people who need your blood type.</p>
        <div style={{display:"flex",gap:14,justifyContent:"center"}}>
          <BtnP onClick={()=>setTab("find")}>Find Donors</BtnP>
          <BtnS T={T} onClick={()=>setTab("profile")}>View Profile</BtnS>
        </div>
      </div>
    </Wrap>
  );

  return(
    <Wrap>
      <div style={{padding:"48px 0"}}>
        <SecHead title={ex?"Update Your Details":"Register as a Donor"} sub={ex?"Keep your info up-to-date":"Join thousands of donors helping save lives"} T={T}/>
        <Card T={T} style={{padding:32}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:18}}>
            {[
              {k:"name",l:"Full Name *",type:"inp",ph:"Your full name"},
              {k:"bloodGroup",l:"Blood Group *",type:"sel",opts:BLOOD_GROUPS,ph:"Select blood group"},
              {k:"phone",l:"Phone Number *",type:"inp",ph:"e.g. 98100-12345"},
              {k:"city",l:"City *",type:"sel",opts:CITIES,ph:"Select city"},
              {k:"pincode",l:"Pincode",type:"inp",ph:"e.g. 110001"},
              {k:"password",l:"Password *",type:"pwd",ph:"Create a password (required)"},
              {k:"available",l:"Availability",type:"avail"},
            ].map(f=>(
              <div key={f.k} style={{display:"flex",flexDirection:"column",gap:7}}>
                <Lbl T={T}>{f.l}</Lbl>
                {f.type==="inp"&&(
                  f.k==="phone" ? <Inp T={T} digitsOnly maxLen={10} placeholder={f.ph} value={form[f.k]} onChange={upd(f.k)}/> : <Inp T={T} placeholder={f.ph} value={form[f.k]} onChange={upd(f.k)}/>
                )}
                {f.type==="sel"&&<Sel T={T} value={form[f.k]} onChange={upd(f.k)}><option value="">{f.ph}</option>{f.opts.map(o=><option key={o}>{o}</option>)}</Sel>}
                {f.type==="pwd"&&(
                  <div style={{position:'relative'}}>
                    <Inp T={T} type={showPassword?"text":"password"} placeholder={f.ph} value={form.password} onChange={upd(f.k)}/>
                    <button type="button" onClick={()=>setShowPassword(s=>!s)} style={{position:'absolute',right:10,top:8,border:'none',background:'transparent',cursor:'pointer',fontSize:16}} aria-label={showPassword?"Hide password":"Show password"}>{showPassword? '🙈' : '👁️'}</button>
                    <div style={{position:'absolute',right:44,top:10,fontSize:14,color:form.password && form.password.length>=6? '#40c080':T.muted}}>{form.password && form.password.length>=6? '✓' : ''}</div>
                  </div>
                )}
                {f.type==="avail"&&<Sel T={T} value={form.available?"y":"n"} onChange={e=>setForm(f2=>({...f2,available:e.target.value==="y"}))}><option value="y">✓ Available to Donate</option><option value="n">✗ Not Available Right Now</option></Sel>}
              </div>
            ))}
          </div>
          <div style={{height:1,background:T.divider,margin:"28px 0"}}/>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
            <BtnP onClick={submit}>{saving?<span style={{display:"inline-block",animation:"spin 0.7s linear infinite"}}>⟳</span>:ex?"Save Changes":"Register as Donor →"}</BtnP>
            {ex&&<BtnS T={T} onClick={()=>setTab("profile")}>Cancel</BtnS>}
          </div>
        </Card>
      </div>
    </Wrap>
  );
}

// ── Profile ───────────────────────────────────────────────────────────────────
function ProfilePage({T,dark,user,donors,saveDonors,saveUser,toast2,setTab}){
  if(!user) return(
    <Wrap>
      <div style={{padding:"80px 0",textAlign:"center"}}>
        <div style={{fontSize:52,marginBottom:18}}>👤</div>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:28,color:T.head,marginBottom:12}}>No Profile Yet</h2>
        <p style={{color:T.muted,fontStyle:"italic",marginBottom:28}}>Register as a donor to manage your profile here.</p>
        <BtnP onClick={()=>setTab("register")}>Register Now →</BtnP>
      </div>
    </Wrap>
  );

  const donor=donors.find(d=>d.id===user.id);
  if(!donor) return(
    <Wrap>
      <div style={{padding:"80px 0",textAlign:"center"}}>
        <p style={{color:T.muted,fontStyle:"italic",marginBottom:20}}>Donor record not found.</p>
        <BtnS T={T} onClick={()=>{saveUser(null);setTab("register");}}>Re-register</BtnS>
      </div>
    </Wrap>
  );

  const toggle=async()=>{
    const newAvail = !donor.available;
    // try server update first
    let updatedLocal = donors;
    try{
      if(typeof donor.id === 'string' && donor.id.match(/^[0-9a-fA-F]{24}$/)){
        const r = await fetch(`/api/donors/${donor.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({available:newAvail})});
        if(r.ok){
          const updated = await r.json();
          updatedLocal = donors.map(d=>d.id===donor.id?{...d,...{available:!!updated.available}}:d);
          await saveDonors(updatedLocal);
          toast2(updated.available?"Now available to donate! 🩸":"Marked as unavailable");
          return;
        }
      }
    }catch(err){/* server fail, fallback to local */}

    // fallback: local update
    await saveDonors(donors.map(d=>d.id===donor.id?{...d,available:newAvail}:d));
    toast2(newAvail?"Now available to donate! 🩸":"Marked as unavailable");
  };
  const remove=async()=>{
    if(!window.confirm("Remove yourself from the registry?"))return;
    try{
      if(typeof donor.id === 'string' && donor.id.match(/^[0-9a-fA-F]{24}$/)){
        const r = await fetch(`/api/donors/${donor.id}`,{method:'DELETE'});
        if(r.ok){
          await saveDonors(donors.filter(d=>d.id!==donor.id));
          await saveUser(null);
          toast2("Removed from the registry");
          setTab("home");
          return;
        }
      }
    }catch(err){/* server not reachable -> fallback local delete */}

    // fallback: local delete
    await saveDonors(donors.filter(d=>d.id!==donor.id));
    await saveUser(null);
    toast2("Removed from the registry");
    setTab("home");
  };

  return(
    <Wrap>
      <div style={{padding:"48px 0"}}>
        <SecHead title="My Donor Profile" sub="Manage your availability and personal details" T={T}/>
        <Card T={T} style={{padding:32,marginBottom:20}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:24,marginBottom:24,flexWrap:"wrap"}}>
            <BloodDrop group={donor.bloodGroup} size={68} animate/>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:T.head,marginBottom:4}}>{donor.name}</div>
              <div style={{fontSize:13,color:T.muted,fontStyle:"italic",marginBottom:14}}>Registered {ago(donor.createdAt)}</div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:9,height:9,borderRadius:"50%",background:donor.available?"#40c080":"#777",boxShadow:donor.available?"0 0 10px rgba(64,192,128,0.7)":"none",animation:donor.available?"statusPulse 2s ease-in-out infinite":"none"}}/>
                <span style={{fontSize:13.5,color:donor.available?"#40c080":T.muted,fontWeight:500}}>{donor.available?"Available to donate":"Currently unavailable"}</span>
              </div>
            </div>
          </div>
          <div style={{height:1,background:T.divider,marginBottom:22}}/>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginBottom:24}}>
            {[{ic:"🩸",l:"Blood Group",v:donor.bloodGroup},{ic:"📞",l:"Phone",v:donor.phone},{ic:"📍",l:"City",v:donor.city},{ic:"🏷",l:"Pincode",v:donor.pincode||"—"}].map(r=>(
              <div key={r.l} style={{background:dark?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)",borderRadius:10,padding:"14px 16px",border:`1px solid ${T.bdr}`}}>
                <div style={{fontSize:10,color:T.faint,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>{r.l}</div>
                <div style={{fontSize:15,color:T.head,fontWeight:500}}>{r.ic} {r.v}</div>
              </div>
            ))}
          </div>
          <div style={{height:1,background:T.divider,marginBottom:20}}/>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <button onClick={toggle} style={{padding:"8px 18px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:500,fontFamily:"'DM Sans',sans-serif",transition:"all 0.2s",background:donor.available?"rgba(120,120,120,0.1)":"rgba(20,160,80,0.12)",border:donor.available?`1px solid ${T.bdr}`:"1px solid rgba(20,160,80,0.3)",color:donor.available?T.muted:"#40c080"}}>
              {donor.available?"Mark as Unavailable":"Mark as Available ✓"}
            </button>
            <button onClick={()=>setTab("register")} style={{padding:"8px 18px",borderRadius:8,background:T.accBg,border:`1px solid ${T.accBdr}`,color:T.acc,cursor:"pointer",fontSize:13,fontFamily:"'DM Sans',sans-serif",fontWeight:500,transition:"all 0.18s"}}>Edit Details</button>
            <button onClick={remove} style={{padding:"8px 18px",borderRadius:8,background:"transparent",border:"1px solid rgba(180,30,45,0.18)",color:"rgba(224,80,96,0.55)",cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s"}}>Remove from Registry</button>
          </div>
        </Card>

        {/* Tips */}
        <Card T={T} style={{padding:28,background:dark?"rgba(180,30,45,0.05)":"rgba(180,30,45,0.04)",borderColor:T.accBdr}}>
          <div style={{fontSize:13,fontWeight:600,color:T.acc,marginBottom:16,letterSpacing:"0.06em",textTransform:"uppercase"}}>🩸 Donation Tips</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
            {[["💧 Stay hydrated","Drink plenty of water before and after"],["🥗 Eat well","Have an iron-rich meal 2–3 hours before"],["🛌 Rest after","Avoid heavy exercise for 24 hours"],["⏱ Wait period","Whole blood: 56 days between donations"]].map(([t,s])=>(
              <div key={t} style={{background:dark?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.5)",borderRadius:10,padding:"14px 16px",border:`1px solid ${T.bdr}`}}>
                <div style={{fontWeight:600,color:T.txt,fontSize:13.5,marginBottom:5}}>{t}</div>
                <div style={{fontSize:12.5,color:T.muted}}>{s}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Wrap>
  );
}
