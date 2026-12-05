import {expect,test} from "vitest";
import {historyPerformance} from "./history-performance";
const sessions=[
 {id:"a",status:"COMPLETED",endedAt:new Date("2026-01-01T01:00:00Z"),correct:1,total:2},
 {id:"b",status:"COMPLETED",endedAt:new Date("2025-12-31T22:00:00Z"),correct:1,total:1},
 {id:"c",status:"ABANDONED",endedAt:new Date("2026-01-01T01:00:00Z"),correct:0,total:10},
 {id:"d",status:"ACTIVE",endedAt:null,correct:0,total:10},
 {id:"e",status:"COMPLETED",endedAt:new Date("2026-01-01T01:00:00Z"),correct:0,total:0},
];
test("uses completed sessions and local calendar, equal session weights",()=>{
 const tz="America/Argentina/Cordoba";
 expect(historyPerformance(sessions,"attempt",tz).points.map(p=>p.percent)).toEqual([100,50]);
 for(const [group,key] of [["day","2025-12-31"],["week","2025-12-29"],["month","2025-12"],["year","2025"]] as const){
  expect(historyPerformance(sessions,group,tz)).toMatchObject({average:75,best:100,count:2,points:[{key,percent:75,count:2}]});
 }
 expect(historyPerformance(sessions.slice(2),"day",tz)).toMatchObject({average:null,best:null,count:0,points:[]});
});
