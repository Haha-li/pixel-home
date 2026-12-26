import {weatherLabels,type WeatherKind} from '../../src/types'

type LocationInfo={latitude?:string;longitude?:string;city?:string}
export function mapWeatherCode(code:number):WeatherKind{
 if([0,1].includes(code))return 'clear'
 if([2,3,45,48].includes(code))return 'cloudy'
 if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return 'rain'
 if([71,73,75,77,85,86].includes(code))return 'snow'
 if([95,96,99].includes(code))return 'storm'
 throw Error('未知天气代码')
}
function coordinate(value:string|undefined,max:number){
 if(!value?.trim()||!(Math.abs(Number(value))<=max))throw Error('缺少有效定位')
 return Number(value).toFixed(1)
}
export async function onRequestGet({request}:{request:Request & {cf?:LocationInfo}}){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),5000)
 try{
  const cf=request.cf||{latitude:'39.9042',longitude:'116.4074',city:'北京'}
  const params=new URLSearchParams({latitude:coordinate(cf.latitude,90),longitude:coordinate(cf.longitude,180),current:'temperature_2m,weather_code',timezone:'auto'})
  const res=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:controller.signal})
  if(!res.ok)throw Error('天气服务状态 '+res.status)
  const {current}=await res.json()
  const kind=mapWeatherCode(current.weather_code)
  if(!Number.isFinite(current.temperature_2m))throw Error('温度无效')
  return Response.json({kind,temp:Math.round(current.temperature_2m),city:cf.city||'',label:weatherLabels[kind]},
   {headers:{'Cache-Control':'private, max-age=1800'}})
 }catch(error){
  console.warn('天气暂不可用',error instanceof Error?error.name:'unknown')
  return Response.json({error:'天气暂不可用'},{status:503,headers:{'Cache-Control':'no-store'}})
 }finally{clearTimeout(timer)}
}
