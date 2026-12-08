export type QuizIconName = "previous" | "next" | "star" | "flag" | "expand" | "collapse" | "grid" | "exit" | "more" | "highlight" | "strike" | "eraser";
const paths: Record<QuizIconName,string> = {
 previous:"m15 18-6-6 6-6", next:"m9 18 6-6-6-6",
 star:"m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z",
 flag:"M5 21V4m0 1c3-2 5 2 8 0s5-1 6 0v10c-3-2-5 2-8 0s-4-1-6 0",
 expand:"M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5",
 collapse:"M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5",
 grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
 exit:"M10 5H4v14h6m4-11 4 4-4 4m-5-4h9",
 more:"M5 12h.01M12 12h.01M19 12h.01",
 highlight:"m5 16 4 4 11-11-4-4L5 16Zm0 0-2 5 6-1M4 22h16",
 strike:"M5 6h14M12 6v13M4 13h16",
 eraser:"m4 13 9-9 7 7-9 9H8l-4-4v-3Zm6 5-6-6m7 8h10",
};
export function QuizIcon({name,filled=false}:{name:QuizIconName;filled?:boolean}) {
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth={name==="more"?3:1.8} strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
