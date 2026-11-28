import { guidanceFor, type HomeActivity } from '../domain/guidance.ts';
export function homeInput(value:unknown){
 if(!value||typeof value!=='object')throw new Error('Invalid Home input');const data=value as Record<string,unknown>;
 if(!['airing-out','cooking','cleaning','purifier','general'].includes(String(data.activity)))throw new Error('Invalid activity');
 if(data.equipment!==undefined&&(!Array.isArray(data.equipment)||data.equipment.length>5||!data.equipment.every(item=>['outdoor-exhaust','purifier','vacuum','ventilation'].includes(item))))throw new Error('Invalid equipment');
 if(data.sensitive!==undefined&&typeof data.sensitive!=='boolean')throw new Error('Invalid sensitivity');
 return {activity:data.activity as HomeActivity,equipment:data.equipment===undefined?null:data.equipment as string[],sensitive:typeof data.sensitive==='boolean'?data.sensitive:null};
}
export function homeGuidance(value:unknown){const input=homeInput(value);return {input,generation:'general-guidance',environmentStatus:'unavailable',limitation:'Indoor air quality has not been measured. Outdoor context and comparative ventilation windows are unavailable in this response.',guidance:guidanceFor({feature:'home',activity:input.activity,equipment:input.equipment??undefined})};}
export function prepareHome(value:unknown){const result=homeGuidance(value);return {feature:'home' as const,context:{activity:result.input.activity,equipment:result.input.equipment,sensitivityReported:result.input.sensitive,environmentStatus:result.environmentStatus,reviewedActions:result.guidance.actions,limitation:result.limitation},allowedActionIds:result.guidance.actions.map(action=>action.id)};}
