export type User={id:string;name:string;email:string};
export type Priority='LOW'|'MEDIUM'|'HIGH';
export type Status='TODO'|'IN_PROGRESS'|'DONE';
export type Project={id:string;name:string;description:string;deadline:string|null;totalTasks?:number;doneTasks?:number};
export type DraftTask={id:string;title:string;description:string;priority:Priority;estimatedHours:number;dueDate:string|null;dependencyIds:string[]};
export type Task=DraftTask&{status:Status;projectId:string};
export type Analysis={id:string;source:string;createdAt:string;risks:{id:string;severity:'HIGH'|'MEDIUM';title:string;detail:string;suggestion:string}[]};
export class ApiError extends Error{constructor(public status:number,message:string){super(message);}}
export async function api<T>(path:string,method='GET',body?:unknown):Promise<T>{
  const multipart=body instanceof FormData;
  const response=await fetch(`/api${path}`,{method,credentials:'same-origin',headers:{'X-SprintPilot':'1',...(!multipart&&body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
  if(!response.ok){let message=response.status===401?'Please sign in again.':`Request failed (${response.status}).`;try{const data=await response.json();message=data.error||message;}catch{/* Non-JSON proxy error */}throw new ApiError(response.status,message);}
  return response.status===204?undefined as T:response.json();
}
export const dateInput=(s:string|null|undefined)=>s?.slice(0,10)||'';
export const formatDate=(s:string|null|undefined)=>s?new Date(`${s.slice(0,10)}T12:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'No due date';
export const errText=(e:unknown)=>e instanceof Error?e.message:'Something went wrong.';
