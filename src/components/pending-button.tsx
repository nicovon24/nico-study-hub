"use client";
import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
export function PendingButton({children,disabled,...props}:ComponentProps<"button">){
 const {pending}=useFormStatus();
 return <button {...props} disabled={disabled||pending} aria-busy={pending}>{pending?"Guardando…":children}</button>;
}
