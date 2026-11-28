import { guidanceFor, type HomeActivity } from '../domain/guidance.ts';
import { localities } from '../domain/localities.ts';
import { environmentalContext, type AirEvidence } from './environment.ts';
export function homeInput(value:unknown){
 if(!value||typeof value!=='object')throw new Error('Invalid Home input');const data=value as Record<string,unknown>;
 if(!['airing-out','cooking','cleaning','purifier','general'].includes(String(data.activity)))throw new Error('Invalid activity');
 if(data.equipment!==undefined&&(!Array.isArray(data.equipment)||data.equipment.length>5||!data.equipment.every(item=>['outdoor-exhaust','purifier','vacuum','ventilation'].includes(item))))throw new Error('Invalid equipment');
 if(data.sensitive!==undefined&&typeof data.sensitive!=='boolean')throw new Error('Invalid sensitivity');
 if(data.locality!==undefined&&!localities.some(item=>item.id===data.locality))throw new Error('Invalid locality');
 return {activity:data.activity as HomeActivity,equipment:data.equipment===undefined?null:data.equipment as string[],sensitive:typeof data.sensitive==='boolean'?data.sensitive:null,locality:typeof data.locality==='string'?data.locality:null};
}
export function homeGuidance(value:unknown,evidence?:AirEvidence,now=Date.now()){const input=homeInput(value);const environment=environmentalContext(evidence,now);return {input,generation:'general-guidance',environment,limitation:'Indoor air quality has not been measured. Ventilation depends on outdoor conditions, indoor sources and essential appliance needs.',guidance:guidanceFor({feature:'home',activity:input.activity,equipment:input.equipment??undefined})};}
export function prepareHome(value:unknown,evidence?:AirEvidence,now=Date.now()){const result=homeGuidance(value,evidence,now);return {feature:'home' as const,context:{...result.input,environment:result.environment,reviewedActions:result.guidance.actions,limitation:result.limitation},allowedActionIds:result.guidance.actions.map(action=>action.id)};}
