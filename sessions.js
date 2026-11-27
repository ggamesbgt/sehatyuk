const prefix='sehatyuk.session.v1.';
export function saveSession(session,storage=localStorage){
  storage.setItem(prefix+session.id,JSON.stringify(session));
}
export function readSessions(storage=localStorage){
  const sessions=[];
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(!key?.startsWith(prefix))continue;
    try{
      const entry=JSON.parse(storage.getItem(key));
      if(entry&&['sit-up','curl'].includes(entry.exercise)&&Number.isFinite(Date.parse(entry.date))
        &&Number.isInteger(entry.reps)&&entry.reps>0&&[10,20,50,100].includes(entry.target)
        &&(entry.weight===null||Number.isFinite(entry.weight)&&entry.weight>0))sessions.push(entry);
    }catch(error){if(!(error instanceof SyntaxError))throw error;}
  }
  return sessions.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
}
export function dayKey(date){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function summarize(sessions){
  return sessions.reduce((sum,s)=>({
    sessions:sum.sessions+1,reps:sum.reps+s.reps,achieved:sum.achieved+Number(s.reps>=s.target)
  }),{sessions:0,reps:0,achieved:0});
}
export function toCsv(sessions){
  const rows=[['Tanggal lokal','Latihan','Target','Repetisi','Berat barbel (kg)','Target tercapai']];
  for(const s of sessions){
    const date=new Date(s.date);
    rows.push([dayKey(date)+' '+date.toLocaleTimeString('id-ID'),s.exercise==='curl'?'Barbell Curl':'Sit-up',s.target,s.reps,s.weight??'',s.reps>=s.target?'Ya':'Belum']);
  }
  return '\uFEFF'+rows.map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n');
}
