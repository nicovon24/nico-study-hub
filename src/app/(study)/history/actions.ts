"use server";
import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/access";
import { deleteAbandonedSession } from "@/features/quiz/session";

export async function deleteHistorySession(sessionId:string){
 const owner=await requireUserId();
 if(typeof sessionId!=="string"||!sessionId||sessionId.length>100)return false;
 const deleted=await deleteAbandonedSession(owner,sessionId);
 if(deleted){
  revalidatePath("/history");
  revalidatePath("/history/"+sessionId);
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
 }
 return deleted;
}
