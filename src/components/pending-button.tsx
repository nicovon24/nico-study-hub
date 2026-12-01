"use client";
import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
export function PendingButton({children,disabled,iconOnly,...props}:ComponentProps<"button"> & {iconOnly?:boolean}){
 const {pending}=useFormStatus();
 return <button {...props} disabled={disabled||pending} aria-busy={pending}>{pending&&!iconOnly?"Guardando…":children}</button>;
}
