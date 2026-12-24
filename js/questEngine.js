function createQuestEngine(acts,api,showCard,showGoal){
 const choices={act2TruthOrLie:null}
 let act=-1,index=0,count=0,ready=false,finished=false
 function begin(){
   const task=acts[act][index]
   count=0
   showGoal(task?.deferGoal?'':task?.title||'')
   ready=!!task
   task?.onStart?.(api)
 }
 function enter(n){
   act=n;index=0;ready=false;showGoal('')
   showCard(n,begin)
 }
 function emit(event,id,payload){
   if(!ready)return false
   const task=acts[act][index]
   if(task.event!==event||(task.id!=null&&task.id!==id)||task.condition&&!task.condition(payload,api))return false
   const total=task.count||1
   if(++count<total){showGoal(task.title+' ('+count+'/'+total+')');return true}
   ready=false
   task.onComplete?.(api,payload)
   index++
   if(index<acts[act].length)begin()
   else{
     showGoal('')
     if(task.transition)task.transition(api).then(()=>enter(act+1))
     else if(acts[act+1]?.length)enter(act+1)
     else finished=act===acts.length-1
   }
   return true
 }
 return {startAt(n,i){if(act<0){act=n;index=i;begin()}},start(n=0){if(act<0)enter(n)},choices,emit,state(){return {...choices,act:act+1,index,count,ready,finished}}}
}
