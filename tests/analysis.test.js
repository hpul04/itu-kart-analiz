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
