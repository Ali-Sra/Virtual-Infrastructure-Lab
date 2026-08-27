"use client";

import {createContext,useContext,useMemo,useState} from "react";
import {devices as seedDevices,dnsRecords as seedDns,ports as seedPorts,vms as seedVms,directoryUsers as seedUsers,flows as seedFlows} from "@/data/lab";
import type {Alert,Device,DirectoryUser,DnsRecord,LabEvent,SwitchPort,TrafficFlow,VirtualMachine} from "@/types/infrastructure";

const now=()=>new Date().toLocaleTimeString();

type LabContextValue={
  devices:Device[]; ports:SwitchPort[]; vms:VirtualMachine[]; dns:DnsRecord[]; users:DirectoryUser[]; flows:TrafficFlow[]; events:LabEvent[]; alerts:Alert[];
  dnsOnline:boolean; firewallLanOnline:boolean; wrongGateway:boolean;
  log:(severity:LabEvent["severity"],source:string,message:string)=>void;
  setDnsOnline:(online:boolean)=>void; setFirewallLanOnline:(online:boolean)=>void; setWrongGateway:(wrong:boolean)=>void;
  togglePort:(index:number)=>void; changePortVlan:(index:number,vlan:string)=>void;
  vmAction:(id:string,action:"power"|"restart")=>void;
  addDns:(record:DnsRecord)=>void; deleteDns:(index:number)=>void;
  createUser:(name:string,ou:DirectoryUser["ou"])=>void; toggleUserEnabled:(id:string)=>void; toggleUserLock:(id:string)=>void; addUserGroup:(id:string,group:string)=>void; removeUserGroup:(id:string,group:string)=>void;
  restoreAll:()=>void;
  deviceReachable:(id:string)=>boolean;
};

const LabContext=createContext<LabContextValue|null>(null);

export function LabProvider({children}:{children:React.ReactNode}){
  const [devices,setDevices]=useState(seedDevices);
  const [ports,setPorts]=useState(seedPorts);
  const [vms,setVms]=useState(seedVms);
  const [dns,setDns]=useState(seedDns);
  const [users,setUsers]=useState(seedUsers);
  const [dnsOnline,setDnsOnlineState]=useState(true);
  const [firewallLanOnline,setFirewallLanOnlineState]=useState(true);
  const [wrongGateway,setWrongGatewayState]=useState(false);
  const [events,setEvents]=useState<LabEvent[]>([
    {id:1,time:"13:42:18",severity:"INFO",source:"VCENTER01",message:"Inventory synchronized"},
    {id:2,time:"13:41:05",severity:"INFO",source:"DC01",message:"DNS service healthy"},
    {id:3,time:"13:39:44",severity:"INFO",source:"SW-CORE-01",message:"Gi1/0/4 link state UP"}
  ]);

  function log(severity:LabEvent["severity"],source:string,message:string){setEvents(e=>[{id:Date.now(),time:now(),severity,source,message},...e]);}

  function deviceReachable(id:string){
    const d=devices.find(x=>x.id===id);
    if(!d||d.status==="offline")return false;
    if(id==="internet"||id==="rtr"||id==="fw"||id==="sw")return true;
    const port=ports.find(p=>p.device===d.hostname);
    return !port||port.status==="UP";
  }

  function setDnsOnline(online:boolean){setDnsOnlineState(online);setDevices(ds=>ds.map(d=>d.id==="dc"?{...d,status:online?"online":"warning"}:d));log(online?"INFO":"CRITICAL","DC01",online?"DNS service started":"DNS service stopped · queries will time out");}
  function setFirewallLanOnline(online:boolean){setFirewallLanOnlineState(online);setDevices(ds=>ds.map(d=>d.id==="fw"?{...d,status:online?"online":"offline",interfaces:d.interfaces?.map(i=>i.name==="LAN"?{...i,status:online?"UP":"DOWN"}:i)}:d));log(online?"INFO":"CRITICAL","FW01",online?"LAN interface reconnected":"LAN interface disconnected");}
  function setWrongGateway(wrong:boolean){setWrongGatewayState(wrong);setDevices(ds=>ds.map(d=>d.id==="c1"?{...d,status:wrong?"warning":"online",gateway:wrong?"192.168.10.254":"192.168.10.1"}:d));log(wrong?"WARNING":"INFO","CLIENT01",wrong?"Default gateway changed to invalid 192.168.10.254":"Default gateway restored to 192.168.10.1");}

  function togglePort(index:number){
    const p=ports[index]; if(!p||p.device==="NOT CONNECTED")return;
    const next=p.status==="UP"?"DOWN":"UP";
    setPorts(ps=>ps.map((x,i)=>i===index?{...x,status:next,rxMbps:next==="UP"?Math.max(1,x.rxMbps):0,txMbps:next==="UP"?Math.max(1,x.txMbps):0}:x));
    setDevices(ds=>ds.map(d=>d.hostname===p.device?{...d,status:next==="UP"?"online":"offline"}:d));
    setVms(xs=>xs.map(v=>v.name===p.device?{...v,state:next==="UP"?"Running":"Stopped"}:v));
    log(next==="UP"?"INFO":"CRITICAL","SW-CORE-01",`${p.port} ${p.device} changed to ${next}`);
  }

  function changePortVlan(index:number,vlan:string){const p=ports[index];if(!p||p.device==="NOT CONNECTED")return;setPorts(ps=>ps.map((x,i)=>i===index?{...x,vlan}:x));setDevices(ds=>ds.map(d=>d.hostname===p.device?{...d,vlan}:d));log("WARNING","SW-CORE-01",`${p.port} ${p.device} access VLAN changed to ${vlan}`);}

  function vmAction(id:string,action:"power"|"restart"){
    const vm=vms.find(v=>v.id===id);if(!vm)return;
    if(action==="restart"){
      setVms(xs=>xs.map(v=>v.id===id?{...v,state:"Running",cpu:Math.max(7,v.cpu-6),uptime:"0d 00h"}:v));
      setDevices(ds=>ds.map(d=>d.id===id?{...d,status:"online",uptime:"0d 00h"}:d));
      log("WARNING","VCENTER01",`${vm.name} restarted`);return;
    }
    const stopping=vm.state==="Running";
    setVms(xs=>xs.map(v=>v.id===id?{...v,state:stopping?"Stopped":"Running"}:v));
    setDevices(ds=>ds.map(d=>d.id===id?{...d,status:stopping?"offline":"online"}:d));
    log(stopping?"CRITICAL":"INFO","VCENTER01",`${vm.name} powered ${stopping?"off":"on"}`);
  }

  function addDns(record:DnsRecord){setDns(x=>[...x,record]);log("INFO","DC01",`DNS A record created: ${record.name} → ${record.value}`);}
  function deleteDns(index:number){const record=dns[index];if(!record)return;setDns(x=>x.filter((_,i)=>i!==index));log("WARNING","DC01",`DNS record deleted: ${record.name}`);}
  function createUser(name:string,ou:DirectoryUser["ou"]){if(!name||users.some(u=>u.name===name))return;setUsers(x=>[...x,{id:name,name,ou,groups:["Employees"],locked:false,enabled:true}]);log("INFO","DC01",`Active Directory user created: ${name}`);}
  function toggleUserEnabled(id:string){const u=users.find(x=>x.id===id);if(!u)return;setUsers(xs=>xs.map(x=>x.id===id?{...x,enabled:!x.enabled}:x));log("WARNING","DC01",`${u.name} ${u.enabled?"disabled":"enabled"}`);}
  function toggleUserLock(id:string){const u=users.find(x=>x.id===id);if(!u)return;setUsers(xs=>xs.map(x=>x.id===id?{...x,locked:!x.locked}:x));log("INFO","DC01",`${u.name} ${u.locked?"unlocked":"locked"}`);}
  function addUserGroup(id:string,group:string){if(!group)return;setUsers(xs=>xs.map(x=>x.id===id?{...x,groups:Array.from(new Set([...x.groups,group]))}:x));log("INFO","DC01",`${id} added to ${group}`);}
  function removeUserGroup(id:string,group:string){setUsers(xs=>xs.map(x=>x.id===id?{...x,groups:x.groups.filter(g=>g!==group)}:x));log("WARNING","DC01",`${id} removed from ${group}`);}

  const flows=useMemo<TrafficFlow[]>(()=>seedFlows.map(flow=>{
    let blocked=false;
    if(!firewallLanOnline&&flow.path.includes("fw"))blocked=true;
    if(wrongGateway&&flow.from==="CLIENT01")blocked=true;
    if(!dnsOnline&&flow.protocol==="DNS")blocked=true;
    for(const id of flow.path){if(!deviceReachable(id))blocked=true;}
    return {...flow,status:blocked?"BLOCKED":"ACTIVE",packetCount:blocked?flow.packetCount:flow.packetCount+Math.floor(Date.now()/10000)%400};
  }),[devices,ports,dnsOnline,firewallLanOnline,wrongGateway]);

  const alerts=useMemo<Alert[]>(()=>{
    const a:Alert[]=[];
    if(!dnsOnline)a.push({id:"dns",severity:"CRITICAL",source:"DC01",title:"DNS service unavailable",impact:"Clients cannot resolve lab.local services",code:"DNS_QUERY_TIMEOUT"});
    if(!firewallLanOnline)a.push({id:"fw",severity:"CRITICAL",source:"FW01",title:"Firewall LAN interface down",impact:"Cross-zone traffic using FW01 is interrupted",code:"INTERFACE_DOWN"});
    if(wrongGateway)a.push({id:"gw",severity:"WARNING",source:"CLIENT01",title:"Invalid default gateway",impact:"CLIENT01 cannot reach remote subnets",code:"NO_ROUTE_TO_HOST"});
    ports.forEach(p=>{if(p.device!=="NOT CONNECTED"&&p.status==="DOWN")a.push({id:`port-${p.port}`,severity:"CRITICAL",source:"SW-CORE-01",title:`${p.port} is down`,impact:`${p.device} is isolated from the network`,code:"LINK_DOWN"});});
    vms.forEach(v=>{if(v.state==="Stopped")a.push({id:`vm-${v.id}`,severity:"CRITICAL",source:v.name,title:"Virtual machine powered off",impact:"Dependent services and traffic are unavailable",code:"VM_POWERED_OFF"});});
    return a;
  },[dnsOnline,firewallLanOnline,wrongGateway,ports,vms]);

  function restoreAll(){setDevices(seedDevices);setPorts(seedPorts);setVms(seedVms);setDns(seedDns);setUsers(seedUsers);setDnsOnlineState(true);setFirewallLanOnlineState(true);setWrongGatewayState(false);log("INFO","LAB","All simulated failures and configuration changes restored");}

  const value={devices,ports,vms,dns,users,flows,events,alerts,dnsOnline,firewallLanOnline,wrongGateway,log,setDnsOnline,setFirewallLanOnline,setWrongGateway,togglePort,changePortVlan,vmAction,addDns,deleteDns,createUser,toggleUserEnabled,toggleUserLock,addUserGroup,removeUserGroup,restoreAll,deviceReachable};
  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab(){const value=useContext(LabContext);if(!value)throw new Error("useLab must be used within LabProvider");return value;}
