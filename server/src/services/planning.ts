/** Pure graph and scheduling rules; independent of the database and model. */
export type GraphNode = { id: string; dependencyIds: string[] };
export type ScheduleTask = GraphNode & { title: string; status: string; estimatedHours: number; dueDate: string | Date | null };
export type Risk = { id: string; severity: 'HIGH' | 'MEDIUM'; title: string; detail: string; suggestion: string };
export function validateGraph(nodes: GraphNode[]): void {
  const map = new Map(nodes.map(n => [n.id, n]));
  if (map.size !== nodes.length) throw new Error('Duplicate task identifiers.');
  const visiting = new Set<string>(), visited = new Set<string>();
  function visit(id: string) {
    if (visiting.has(id)) throw new Error('Task dependencies contain a cycle.');
    if (visited.has(id)) return;
    const task = map.get(id);
    if (!task) throw new Error('A dependency refers to a task outside this plan or project.');
    if (new Set(task.dependencyIds).size !== task.dependencyIds.length) throw new Error('Duplicate dependencies.');
    visiting.add(id); task.dependencyIds.forEach(visit); visiting.delete(id); visited.add(id);
  }
  nodes.forEach(n => visit(n.id));
}
export function criticalPathHours(tasks: ScheduleTask[]): number {
  validateGraph(tasks);
  const byId = new Map(tasks.map(t => [t.id,t])), memo = new Map<string,number>();
  function length(id: string): number {
    if (memo.has(id)) return memo.get(id)!;
    const task = byId.get(id)!;
    const result = (task.status === 'DONE' ? 0 : task.estimatedHours) + Math.max(0,...task.dependencyIds.map(length));
    memo.set(id,result); return result;
  }
  return Math.max(0,...tasks.map(t=>length(t.id)));
}
export function calculateRisks(tasks: ScheduleTask[], deadline: string | Date | null, now = new Date()): Risk[] {
  validateGraph(tasks);
  const byId = new Map(tasks.map(t=>[t.id,t])), results: Risk[] = [];
  const dateEnd = (d:string|Date) => { const date = new Date(d); date.setUTCHours(23,59,59,999); return date.getTime(); };
  for (const task of tasks) {
    if (task.status === 'DONE') continue;
    if (task.dueDate && dateEnd(task.dueDate) < now.getTime()) results.push({id:`overdue-${task.id}`,severity:'HIGH',title:`Overdue: ${task.title}`,detail:'This task is unfinished and its due date has passed.',suggestion:'Finish the task or revise its due date.'});
    if (deadline && task.dueDate && dateEnd(task.dueDate)>dateEnd(deadline)) results.push({id:`late-${task.id}`,severity:'HIGH',title:`After project deadline: ${task.title}`,detail:'The task is due after the project deadline.',suggestion:'Move the task earlier or revise the project deadline.'});
    for (const depId of task.dependencyIds) {
      const dep = byId.get(depId)!;
      if (dep.status==='DONE') continue;
      if (task.status==='IN_PROGRESS') results.push({id:`blocked-${task.id}-${depId}`,severity:'MEDIUM',title:`Blocked: ${task.title}`,detail:`${dep.title} is not finished.`,suggestion:`Complete ${dep.title} before continuing.`});
      if(task.dueDate && dep.dueDate && dateEnd(task.dueDate)<dateEnd(dep.dueDate)) results.push({id:`order-${task.id}-${depId}`,severity:'HIGH',title:`Schedule conflict: ${task.title}`,detail:`${task.title} is due before its prerequisite ${dep.title}.`,suggestion:'Adjust the dates to follow dependency order.'});
    }
  }
  if(deadline){
    const days = Math.max(0,(dateEnd(deadline)-now.getTime())/86400000);
    const remaining = tasks.filter(t=>t.status!=='DONE').reduce((a,t)=>a+t.estimatedHours,0);
    const path = criticalPathHours(tasks);
    const capacity = days*8;
    if(path>capacity) results.push({id:'critical-path',severity:'HIGH',title:'Critical path exceeds remaining time',detail:`The longest remaining dependency chain takes ${path} hours; approximately ${Math.round(capacity)} working hours remain (8 hours per calendar day).`,suggestion:'Reduce scope, increase available time, or move the deadline.'});
    else if(remaining>capacity) results.push({id:'workload',severity:'MEDIUM',title:'Remaining workload may exceed capacity',detail:`${remaining} estimated hours remain versus approximately ${Math.round(capacity)} available hours for one person.`,suggestion:'Prioritize tasks or revise estimates and scope.'});
  }
  return results;
}
