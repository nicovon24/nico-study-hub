export function periodStart(period:string|undefined,now=Date.now()):Date|undefined {
  return period==="7"||period==="30"?new Date(now-Number(period)*86400000):undefined;
}
