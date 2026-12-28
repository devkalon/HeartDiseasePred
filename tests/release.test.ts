import {test} from "node:test";
import assert from "node:assert/strict";
import {availableSlots,clinicClock,slotMinutes} from "../src/lib/appointment-time";
import {destination} from "../src/lib/auth-flow";
import {preprocessInput,preprocess} from "../src/lib/preprocess";
import {reportPage,pageSize} from "../src/lib/report-page";
import {getClientIp} from "../src/lib/rate-limit";

test("appointment order across midnight and noon",()=>{
  assert.equal(slotMinutes("12:05 AM"),5);
  assert.equal(slotMinutes("12:05 PM"),725);
  assert.equal(slotMinutes("2:30 PM"),slotMinutes("14:30"));
  assert.ok(slotMinutes("09:45")<slotMinutes("10:00 AM"));
});
test("role redirects agree with protected portals",()=>{
  assert.equal(destination("doctor",false,"/patient/reports"),"/doctor/dashboard");
  assert.equal(destination("admin",false,"/doctor/messages"),"/admin/dashboard");
});
test("dataset processing needs rows and removes only requested data",()=>{
  const row=Array<number>(13).fill(1);
  const data={datasetId:"sample",steps:["drop_incomplete","deduplicate"]};
  assert.equal(preprocessInput.safeParse(data).success,false);
  const input=preprocessInput.parse({...data,rows:[row,row,[null,...row.slice(1)]]});
  assert.deepEqual(preprocess(input),[row]);
  assert.equal(input.rows.length,3);
});
test("report pages are bounded",()=>{
  assert.equal(reportPage(new URL("http://localhost/?page=2")).skip,pageSize);
  assert.throws(()=>reportPage(new URL("http://localhost/?page=-1")));
});
test("forwarded IP is used only behind a configured proxy",()=>{
  const r=new Request("http://localhost",{headers:{"x-forwarded-for":"192.0.2.2"}});
  const previous=process.env.TRUST_PROXY;
  try{
    delete process.env.TRUST_PROXY;
    assert.equal(getClientIp(r),undefined);
    process.env.TRUST_PROXY="true";
    assert.equal(getClientIp(r),"192.0.2.2");
  }finally{
    if(previous===undefined)delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY=previous;
  }
});

test("clinic date and slots use local midnight and ignore occupied or elapsed times", () => {
  const time = clinicClock("Asia/Kolkata", new Date("2031-01-01T18:30:00Z"));
  assert.deepEqual(time, { day: "2031-01-02", minutes: 0 });
  assert.deepEqual(availableSlots("2031-01-01", [], time), []);
  assert.deepEqual(availableSlots(time.day, [{ time: "15:00" }], { ...time, minutes: 840 }), ["04:00 PM"]);
});
