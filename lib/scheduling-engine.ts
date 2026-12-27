import { City } from './timezone-data';
import { getTimezoneOffset, parseTimeToHours } from './timezone-utils';

export interface MeetingCandidate { utcHour: number; utcMinute: number; score: number; quality: 'Excellent'|'Good'|'Possible'|'Poor'; localTimes: Array<{city:string;hour:number;minute:number;band:'business'|'awake'|'sleep'}>; explanation:string }

export function scoreMeetingTimes(cities: City[], date: Date, durationMinutes = 60): MeetingCandidate[] {
  if (!cities.length) return [];
  const candidates: MeetingCandidate[]=[];
  for(let slot=0;slot<48;slot++){
    const utcHour=Math.floor(slot/2);const utcMinute=(slot%2)*30;
    const instant=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),utcHour,utcMinute));
    const localTimes=cities.map(city=>{const raw=utcHour+utcMinute/60+getTimezoneOffset(city.timezone,instant);const totalMinutes=((Math.round(raw*60)%1440)+1440)%1440;const normalized=totalMinutes/60;const hour=Math.floor(totalMinutes/60);const minute=totalMinutes%60;const start=parseTimeToHours(city.businessHoursStart);const end=parseTimeToHours(city.businessHoursEnd);const endTime=normalized+durationMinutes/60;const band=normalized>=start&&endTime<=end?'business':normalized>=7&&endTime<=22?'awake':'sleep';return{city:city.name,hour,minute,band} as const});
    const base=localTimes.reduce((sum,item)=>sum+(item.band==='business'?100:item.band==='awake'?58:0),0)/cities.length;
    const inconvenience=localTimes.map(item=>Math.abs((item.hour+item.minute/60)-13));const mean=inconvenience.reduce((a,b)=>a+b,0)/inconvenience.length;const variance=inconvenience.reduce((sum,value)=>sum+(value-mean)**2,0)/inconvenience.length;
    const sleepCount=localTimes.filter(item=>item.band==='sleep').length;const score=Math.max(0,Math.round(base-Math.sqrt(variance)*3-sleepCount*18));
    const quality=score>=88?'Excellent':score>=70?'Good':score>=48?'Possible':'Poor';
    const explanation=sleepCount?`${sleepCount} participant location${sleepCount>1?'s':''} falls in sleep hours.`:localTimes.every(item=>item.band==='business')?'Inside every participant’s stored business hours.':'Avoids sleep hours but requires an early or late call for someone.';
    candidates.push({utcHour,utcMinute,score,quality,localTimes,explanation});
  }
  return candidates.sort((a,b)=>b.score-a.score||a.utcHour-b.utcHour);
}

export function candidateInstant(date:string,candidate:MeetingCandidate){return new Date(`${date}T${String(candidate.utcHour).padStart(2,'0')}:${String(candidate.utcMinute).padStart(2,'0')}:00Z`)}
export function formatLocalSlot(item:MeetingCandidate['localTimes'][number]){return `${String(item.hour).padStart(2,'0')}:${String(item.minute).padStart(2,'0')}`}
