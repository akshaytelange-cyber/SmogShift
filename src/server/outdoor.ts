import dataset from '../../public/data/mumbai-places.json' with {type:'json'};
import { discoverDestinations, parseDestinationDataset, type OutdoorActivity } from '../domain/places.ts';
import { localities } from '../domain/localities.ts';
import { guidanceFor } from '../domain/guidance.ts';
import { environmentalContext, type AirEvidence } from './environment.ts';
import { routeFallback } from './routing.ts';
const places=parseDestinationDataset(dataset);
export function outdoorInput(value:unknown,now=Date.now()){
 if(!value||typeof value!=='object')throw new Error('Invalid outing');const data=value as Record<string,unknown>;
 if(!localities.some(item=>item.id===data.locality)||!['walking','jogging','children-play','sports','family-outing'].includes(String(data.activity)))throw new Error('Choose location and activity');
 if(data.mode!==undefined&&!['walking','driving'].includes(String(data.mode)))throw new Error('Invalid mode');
 if(data.radiusKm!==undefined&&(typeof data.radiusKm!=='number'||![1,3,5].includes(data.radiusKm)))throw new Error('Invalid radius');
 const defaultEnd=(Math.floor((now+19_800_000)/86_400_000)+1)*86_400_000-19_800_000;
 const start=data.start===undefined?now:typeof data.start==='string'&&data.start.length<=40?Date.parse(data.start):NaN;
 const end=data.end===undefined?defaultEnd:typeof data.end==='string'&&data.end.length<=40?Date.parse(data.end):NaN;
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<now-60_000||end<=start||end>now+86_400_000)throw new Error('Choose a future interval within the next day');
 return {locality:data.locality as string,activity:data.activity as OutdoorActivity,mode:(data.mode??'walking') as 'walking'|'driving',radiusKm:Number(data.radiusKm??3),start:new Date(start).toISOString(),end:new Date(end).toISOString()};
}
export function outdoorPlan(value:unknown,evidence?:AirEvidence,now=Date.now()){
 const input=outdoorInput(value,now),anchor=localities.find(item=>item.id===input.locality)!;
 const candidates=discoverDestinations(places,{...anchor,radiusKm:input.radiusKm,activity:input.activity});
 const routes=candidates.length?routeFallback({origin:anchor,mode:input.mode,destinationIds:candidates.map(place=>place.id)}):[];
 return {input,generation:'general-guidance',precautions:guidanceFor({feature:'outdoor'}),environment:environmentalContext(evidence,now),
  window:{kind:'unavailable',reason:'Comparative activity windows unavailable: native regional model timing is unverified. Check opening hours before visiting.'},
  destinations:candidates.map((place,index)=>({...place,...routes[index],optionId:['option-a','option-b','option-c','option-d','option-e'][index],fit:place.activityEvidence==='source-supported'?'Activity supported by mapped source information.':'Activity fit inferred from mapped place type; confirm facilities.'})),
  limitation:'Limited source-backed Mumbai coverage. Ranking uses activity fit, usable hours and straight-line proximity from the selected area anchor, never park AQI. Route times and verified entrances are unavailable.'};
}
export function prepareOutdoor(value:unknown,evidence?:AirEvidence,now=Date.now()){
 const plan=outdoorPlan(value,evidence,now);
 return {feature:'outdoor' as const,allowedActionIds:['outdoor-options',...plan.destinations.map(place=>place.optionId)],context:{input:plan.input,environment:plan.environment,window:plan.window,precautions:plan.precautions,destinations:plan.destinations.map(place=>({optionId:place.optionId,name:place.name,fit:place.fit,hours:place.hours,access:place.access,straightLineKm:place.straightLineKm,route:place.route})),instruction:'Explain the activity and travel preference tradeoffs and individual option fit using existing place names. Reference candidate option IDs in actionIds for the options explained. Preserve server order and all factual uncertainties. Explain the influence and limitations of available regional context; never infer park pollution differences or safe exposure. Do not invent routes, hours or comparative windows. Distance is straight-line proximity, not route effort. If no candidates, use outdoor-options and explain coverage and alternatives.'}};
}

