import type {ReactNode} from 'react';
import type {Snapshot,Obligation} from './types';
export const fmt=(n:number,c='LKR')=>new Intl.NumberFormat('en-LK',{style:'currency',currency:c,maximumFractionDigits:2}).format(n/100);
export const dateLabel=(s?:string|null)=>s?s.slice(0,10).split('-').reverse().join('/'):'—';
export const clock=(s:string,tz:string)=>new Date(s).toLocaleTimeString('en-LK',{timeZone:tz,hour:'2-digit',minute:'2-digit'});
export const sum=(a:Obligation[])=>a.reduce((n,o)=>n+o.outstandingAmount,0);
export const open=(s:Snapshot)=>s.obligations.filter(o=>!o.cancelled&&o.outstandingAmount>0&&!(o.advance&&!o.attendanceId&&o.dueDate<s.today));
export const upcoming=(s:Snapshot)=>open(s).filter(o=>o.membershipType==='monthly'&&o.dueDate>=s.nextWeek[0]&&o.dueDate<=s.nextWeek[1]&&s.members.some(m=>m.id===o.memberId&&m.accountStatus==='active'));
export const overdue=(s:Snapshot)=>open(s).filter(o=>o.dueDate<s.today);
export function Card({children,title,extra}:{children:ReactNode;title?:string;extra?:ReactNode}){return <section className="card">{title&&<header className="card-head"><h2>{title}</h2>{extra}</header>}{children}</section>}
export function Page({
  title,
  sub,
  children,
  action
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <>
      <header className="page-head">
        <div>
          <div className="eyebrow">FITTRACK / WORKSPACE</div>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {action}
      </header>
      {children}
    </>
  );
}
export function Stat({label,value,detail}:{label:string;value:ReactNode;detail?:string}){return <div className="card stat"><span>{label}</span><strong>{value}</strong>{detail&&<small>{detail}</small>}</div>}
export function Field({label,children}:{label:string;children:ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
export function Badge({value}:{value:string}){return <span className={'badge '+(/overdue|inactive|failed|void|reversed|cancelled/i.test(value)?'bad':/paid|active|recorded|submitted/i.test(value)&&!/partially/i.test(value)?'good':'warn')}>{value}</span>}
export function Table({headers,rows}:{headers:string[];rows:ReactNode[][]}){return rows.length?<div className="table-wrap"><table><thead><tr>{headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j} data-label={headers[j]}>{c}</td>)}</tr>)}</tbody></table></div>:<div className="empty">No records found.</div>}
export function exportCSV(name:string,headers:string[],rows:(string|number)[][]){const esc=(v:string|number)=>{let x=String(v);if(/^[\s]*[=+\-@\t\r\n]/.test(x))x="'"+x;return '"'+x.replaceAll('"','""')+'"'};const blob=new Blob([[headers,...rows].map(r=>r.map(esc).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export const minor=(v:string)=>{if(!/^\d+(\.\d{1,2})?$/.test(v))throw new Error('Enter a positive amount with up to two decimal places.');const [whole,dec='']=v.split('.');return Number(whole)*100+Number(dec.padEnd(2,'0'));};
