export class AppError extends Error {constructor(status,message){super(message);this.status=status;}}
export const fail=(status,message)=>{throw new AppError(status,message)};
export const requireThat=(condition,message,status=400)=>{if(!condition)fail(status,message)};
export const text=(value,max=200)=>{requireThat(typeof value==='string' && value.trim().length>0 && value.trim().length<=max,'Required text is missing or too long.');return value.trim()};
export const optional=(value,max=200)=>{if(value==null||value==='')return '';return text(value,max)};
export const money=(value)=>{requireThat(Number.isSafeInteger(value)&&value>0&&value<=1000000000,'Enter a valid positive amount.');return value};
export const date=(value)=>{requireThat(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value),'Invalid date.');const d=new Date(value+'T00:00:00Z');requireThat(!isNaN(+d)&&d.toISOString().slice(0,10)===value,'Invalid date.');return value};
export const today=(tz='Asia/Colombo',now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export const nextMonth=(s,anchor)=>{const d=new Date(s+'T00:00:00Z');const first=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();first.setUTCDate(Math.min(anchor,last));return first.toISOString().slice(0,10)};
export const nextWeek=(s)=>{const day=new Date(s+'T00:00:00Z').getUTCDay();const start=addDays(s,((8-day)%7)||7);return [start,addDays(start,6)]};
export const status=(o,now)=>o.cancelled?'Cancelled':o.outstandingAmount===0?'Paid':o.outstandingAmount<o.originalAmount?(o.dueDate<now?'Partially Paid · Overdue':'Partially Paid'):o.dueDate<now?'Overdue':'Pending';
export const balanceAfter=(balance,amount)=>{money(amount);requireThat(amount<=balance,'Payment exceeds outstanding amount.');return balance-amount};
export const eligible=(o,from,to)=>o.membershipType==='monthly'&&!o.cancelled&&o.outstandingAmount>0&&o.dueDate>=from&&o.dueDate<=to;
export const escapeHtml=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const csvCell=(s)=>'"'+(/^[\s]*[=+\-@\t\r\n]/.test(String(s??''))?"'":'')+String(s??'').replaceAll('"','""')+'"';
