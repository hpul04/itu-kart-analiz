const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code=html.split('<script>')[1].split('</script>')[0];
function setup(){
  const els={};
  const ctx=vm.createContext({TextDecoder,TextEncoder,Uint8Array,atob,Intl,document:{getElementById(id){return els[id]??={addEventListener(){}}}}});
  vm.runInContext(code,ctx);
  return {ctx,run:s=>vm.runInContext(s,ctx)};
}
test('date validation and money parsing',()=>{
  const {run}=setup();
  assert.equal(run('parseDate("02.01.2026 08:03:12")'),Date.UTC(2026,0,2,8,3,12));
  assert.ok(Number.isNaN(run('parseDate("31.02.2026 08:00:00")')));
  assert.equal(run('parseMoney("1.234,50")'),1234.5);
});
test('dorms and unknown venues are separate, known gates group',()=>{
  const {run}=setup();
  assert.equal(run('zone("Yurt_Örnek_A Blok 1")'),run('zone("Yurt_Örnek_A Blok 2")'));
  assert.notEqual(run('zone("Yurt_Örnek_A Blok 1")'),run('zone("Yurt_Başka_B Blok 1")'));
  assert.equal(run('zone("AYAZAĞA ARI KAPI-1")'),run('zone("VADİ (BORSA) KAPI-1")'));
  assert.equal(run('zone("Örnek Merkez Turnike-1")'),run('zone("Örnek Merkez Turnike-2")'));
});
test('binary, base64 and quoted-printable MHT plus HTML',()=>{
  const {ctx,run}=setup();
  const source='<html><head><meta charset="utf-8"></head><body>Örnek</body></html>';
  const hdr='MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary="BOUND"\r\n\r\n--BOUND\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: ';
  const data=Buffer.from(source);
  for(const [enc,payload] of [['binary',data],['base64',Buffer.from(data.toString('base64'))],['quoted-printable',Buffer.from([...data].map(b=>'='+b.toString(16).padStart(2,'0')).join(''))]]){
    ctx.bytes=Uint8Array.from(Buffer.concat([Buffer.from(hdr+enc+'\r\n\r\n'),payload,Buffer.from('\r\n--BOUND--\r\n')]));
    assert.equal(run('unpack(bytes,"test.mht")[0]'),source);
  }
  ctx.bytes=Uint8Array.from(data);
  assert.equal(run('unpack(bytes,"test.html")[0]'),source);
});
test('repeated events and missing exits do not invent durations',()=>{
  const {run}=setup();
  const out=run(`(()=>{
    const es=[{t:100000,g:'A',z:'Yer',dir:'in'},{t:102000,g:'A',z:'Yer',dir:'in'},
      {t:110000,g:'B',z:'Yer',dir:'in'},{t:140000,g:'B',z:'Yer',dir:'out'},{t:150000,g:'C',z:'Yer',dir:'out'}];
    const c=cleanup(es,5),m=matchSessions(c.out);
    return JSON.stringify({duplicates:c.duplicates.length,issues:m.issues.length,sessions:m.sessions.length,ms:m.sessions[0].ms})
  })()`);
  assert.deepEqual(JSON.parse(out),{duplicates:1,issues:2,sessions:1,ms:30000});
});
test('overnight duration is split and clipped by selected range',()=>{
  const {run}=setup();
  const out=run(`JSON.stringify(dailyTotals([{t:Date.UTC(2026,0,1,23),end:Date.UTC(2026,0,2,2)}],Date.UTC(2026,0,2),Date.UTC(2026,0,3)))`);
  assert.deepEqual(JSON.parse(out),[['2026-01-02',7200000]]);
});
test('transition measured only for different locations on same day',()=>{
  const {run}=setup();
  assert.equal(run(`transfers([{t:1000,z:'A',g:'x',dir:'out'},{t:5000,z:'B',g:'y',dir:'in'}])[0].ms`),4000);
  assert.equal(run(`transfers([{t:1000,z:'A',g:'x',dir:'out'},{t:5000,z:'A',g:'y',dir:'in'}]).length`),0);
});
test('minute-rounded copies retain the more precise time and respect intervening opposite events',()=>{
  const {run}=setup();
  const value=run(`(()=>{
    const r=cleanup([
      {t:60000,g:'A',z:'Kütüphane',dir:'in'},
      {t:100000,g:'A',z:'Kütüphane',dir:'in'},
      {t:180000,g:'B',z:'Kütüphane',dir:'out'},
      {t:241000,g:'B',z:'Kütüphane',dir:'out'}
    ],5,true);
    return JSON.stringify({times:r.out.map(e=>e.t),duplicates:r.duplicates.length,ms:matchSessions(r.out).sessions[0].ms})
  })()`);
  assert.deepEqual(JSON.parse(value),{times:[100000,241000],duplicates:2,ms:141000});
});
test('indoor visits with a conflicting campus exit are not counted',()=>{
  const {run}=setup();
  const out=run(`matchSessions([{t:1000,z:'Kütüphane',g:'A',dir:'in'},{t:3000,z:'Ayazağa / Vadi kampüsü',g:'B',dir:'out'},{t:10000,z:'Kütüphane',g:'A',dir:'out'}]).sessions.length`);
  assert.equal(out,0);
});
test('meal transactions are point events for observed intervals, never dwell times',()=>{
  const {run}=setup();
  const value=run(`JSON.stringify(transfers([{t:1000,z:'Kütüphane',g:'A',dir:'out'},{t:5000,z:'Kütüphane',g:'B',dir:'in'}],[{t:3000,amount:-50}]).map(r=>[r.from,r.to,r.ms]))`);
  assert.deepEqual(JSON.parse(value),[['Kütüphane','Yemekhane',2000],['Yemekhane','Kütüphane',2000]]);
});
test('campus entry days count distinct entrance dates, not dorm or exits',()=>{
  const {run}=setup();
  const count=run(`totalDays([{t:1000,z:'Ayazağa / Vadi kampüsü',dir:'in'},{t:2000,z:'Ayazağa / Vadi kampüsü',dir:'in'},{t:DAY,z:'Ayazağa / Vadi kampüsü',dir:'out'},{t:DAY,z:'Yurt · Örnek',dir:'in'}].filter(e=>isCampus(e.z)&&e.dir==='in'))`);
  assert.equal(count,1);
});
test('late departures compare actual clock time independently of arrival date or duration',()=>{
  const {run}=setup();
  const result=run(`(()=>{
    const a=Date.UTC(2026,7,1);
    const events=[{t:a+20*HOUR+23*60000,dir:'out'},{t:a+23*HOUR,dir:'out'},{t:a+DAY+6*HOUR,dir:'out'}];
    return clockValue(clockRecord(events,'out',7));
  })()`);
  assert.equal(result,'06:00:00');
  assert.equal(run(`clockValue(clockRecord([{t:20*HOUR+23*60000,dir:'out'},{t:23*HOUR,dir:'out'}],'out',7))`),'23:00:00');
});
test('early entrances use activity day start; midnight is late not early',()=>{
  const {run}=setup();
  assert.equal(run(`clockValue(clockRecord([{t:3*60000,dir:'in'},{t:8*HOUR,dir:'in'},{t:17*HOUR,dir:'in'}],'in',7))`),'08:00:00');
  assert.equal(run(`clockValue(clockRecord([{t:3*60000,dir:'in'},{t:8*HOUR,dir:'in'}],'in',0))`),'00:03:00');
  assert.equal(run('clockValue(clockRecord([],"out",7))'),'—');
});
test('day boundary is configurable without changing the timestamp',()=>{
  const {run}=setup();
  assert.equal(run('activityClock(7*HOUR,7)'),0);
  assert.equal(run('activityClock(6*HOUR,7)'),23*3600000);
  assert.equal(run('activityClock(6*HOUR,5)'),3600000);
  assert.match(run('clockNote({t:Date.UTC(2026,7,2,6)},7)'),/gece dilimi/);
});
test('visit record displays both precise local times and both dates when overnight',()=>{
  const {run}=setup();
  assert.equal(run('visitRange({t:Date.UTC(2026,7,1,23,46,2),end:Date.UTC(2026,7,2,6,1,4)})'),'01.08.2026 23:46:02 → 02.08.2026 06:01:04');
  assert.equal(run('visitRange({t:Date.UTC(2026,7,1,10,0,1),end:Date.UTC(2026,7,1,10,0,38)})'),'01.08.2026 · 10:00:01 → 10:00:38');
});
