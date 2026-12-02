export type Role='admin'|'member';
export type Membership='daily'|'monthly';
export interface Gym {gymName:string;address:string;phoneNumber:string;email:string;currency:string;timezone:string;defaultDailyFee:number;defaultMonthlyFee:number;qrValiditySeconds:number;blockOverdue:boolean}
export interface Member {id:string;memberReference:string;fullName:string;email:string;phoneNumber:string;membershipType:Membership;membershipFee:number;membershipStartDate:string;nextBillingDate:string|null;accountStatus:'active'|'inactive';createdAt:string;currency:string}
export interface Attendance {id:string;memberId:string;attendanceDate:string;checkInTimestamp:string;attendanceSource:string;status:string;membershipType:Membership}
export interface Obligation {id:string;memberId:string;membershipType:Membership;dueDate:string;originalAmount:number;outstandingAmount:number;currency:string;status:string;cancelled?:boolean;advance?:boolean;attendanceId?:string|null;billingPeriodStart?:string;billingPeriodEnd?:string}
export interface Payment {id:string;memberId:string;obligationId:string;amountPaid:number;currency:string;paymentMethod:string;paymentDate:string;transactionReference:string;notes:string;transactionStatus:string;membershipType:Membership}
export interface Notification {id:string;recipientEmail:string;notificationType:string;deliveryStatus:string;sentAt?:string;failureReason?:string;retryCount:number}
export interface Snapshot {user:{uid:string;role:Role;fullName:string;email:string};gym:Gym;today:string;nextWeek:[string,string];members:Member[];attendance:Attendance[];obligations:Obligation[];payments:Payment[];notifications:Notification[]}
export type Call=(action:string,data?:Record<string,unknown>)=>Promise<Record<string,unknown>>;
