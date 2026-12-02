import {describe,it,expect} from "vitest";
import {sameOrigin} from "./same-origin";
describe("sameOrigin",()=>{
 it("uses actual browser Host even when Next normalizes the request URL",()=>{
 const request=new Request("http://localhost:3100/api/game/state",{headers:{host:"127.0.0.1:3100",origin:"http://127.0.0.1:3100"}});
 expect(sameOrigin(request)).toBe(true);
 });
 it("rejects missing and foreign origins",()=>{
 for(const origin of ["https://other.example","http://localhost:3100","null","http://127.0.0.1:3100/evil"]){
 expect(sameOrigin(new Request("http://localhost:3100/api/game/state",{headers:{host:"127.0.0.1:3100",origin}}))).toBe(false);
 }
 expect(sameOrigin(new Request("http://localhost:3100/api/game/state",{headers:{host:"127.0.0.1:3100"}}))).toBe(false);
 });
});
