export type Vm = {
  id:string; name:string; role:string; ip:string; os:string;
  cpu:number; memory:number; state:"Running"|"Stopped"|"Warning";
};

export const initialVms:Vm[] = [
  {id:"dc01",name:"DC01",role:"AD / DNS",ip:"192.168.126.10",os:"Windows Server 2022",cpu:18,memory:42,state:"Running"},
  {id:"app01",name:"APP01",role:"Application",ip:"192.168.126.20",os:"Ubuntu Server 24.04",cpu:32,memory:55,state:"Running"},
  {id:"db01",name:"DB01",role:"PostgreSQL",ip:"192.168.126.30",os:"Ubuntu Server 24.04",cpu:47,memory:63,state:"Warning"},
  {id:"mon01",name:"MON01",role:"Monitoring",ip:"192.168.126.40",os:"Ubuntu Server 24.04",cpu:15,memory:38,state:"Running"}
];

export const services = [
  ["vCenter","192.168.126.200","8 ms"],
  ["ESXi","192.168.126.161","5 ms"],
  ["Active Directory","192.168.126.10","10 ms"],
  ["DNS","192.168.126.10","9 ms"]
] as const;
