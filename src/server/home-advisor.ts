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
export function prepareHome(value:unknown,evidence?:AirEvidence,now=Date.now()){const result=homeGuidance(value,evidence,now);return {feature:'home' as const,context:{...result.input,environment:result.environment,reviewedActions:result.guidance.actions,limitation:result.limitation,reasoningTask:'Choose the most relevant reviewed actions for this activity and the reported equipment and sensitivity. Explain concretely how available regional outdoor context influenced the approach, keeping its coarse modeled nature explicit. If outdoor context is missing or stale, disclose that and rely on household source control and conditional guidance. Never derive a health category, indoor measurement or universal window instruction from a regional value. Preserve essential ventilation. Do not assume unknown equipment is absent or suggest buying equipment as the default.'},allowedActionIds:result.guidance.actions.map(action=>action.id)};}
