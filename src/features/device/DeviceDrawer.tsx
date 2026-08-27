"use client";
import {useState} from "react";
import {useLab} from "@/store/LabStore";
import type {Device} from "@/types/infrastructure";

export function DeviceDrawer({d,onClose}:{d:Device|null;onClose:()=>void}){
  const [tab,setTab]=useState("overview");
  const {dnsOnline,ports}=useLab();
  if(!d)return null;
  const connectedPort=ports.find(p=>p.device===d.hostname);
  return <aside className="drawer"><button className="close" onClick={onClose}>×</button><p className="eyebrow">DEVICE INSPECTOR</p><h2>{d.hostname}</h2><p>{d.role}</p><div className="drawerTabs">{["overview","network","services","logs"].map(x=><button key={x} className={tab===x?"active":""} onClick={()=>setTab(x)}>{x}</button>)}</div>
    {tab==="overview"&&<><div className="facts">{[["IPv4",d.ip],["Subnet",d.mask],["Gateway",d.gateway],["DNS",d.dns],["MAC",d.mac],["VLAN",d.vlan],["Switch Port",connectedPort?.port||d.port||"virtual"],["Uptime",d.uptime||"—"],["Status",d.status.toUpperCase()],["OS",d.os||"Appliance"]].map(x=><div key={x[0]}><small>{x[0]}</small><b>{x[1]}</b></div>)}</div>{d.cpu!==undefined&&<><h3>Resources</h3><Meter n="CPU" v={d.cpu}/><Meter n="Memory" v={d.memory||0}/></>}</>}
    {tab==="network"&&<div className="stack">{(d.interfaces||[{name:connectedPort?.port||d.port||"eth0",ip:d.ip,cidr:"/24",mac:d.mac,vlan:d.vlan,status:d.status==="offline"?"DOWN":"UP" as const}]).map(n=><article key={n.name}><b>{n.name}</b><span>{n.ip}{n.cidr}</span><small>MAC {n.mac} · VLAN {n.vlan} · <em className={n.status==="UP"?"good":"bad"}>{n.status}</em></small></article>)}</div>}
    {tab==="services"&&<div className="stack">{(d.services||["Network connectivity"]).map(s=>{const stopped=d.status==="offline"||(d.id==="dc"&&s==="DNS"&&!dnsOnline);return <article key={s}><b>{s}</b><span className={stopped?"bad":"good"}>{stopped?"STOPPED":"RUNNING"}</span></article>})}</div>}
    {tab==="logs"&&<div className="logBox">13:51:04 INFO Interface state verified<br/>13:50:52 INFO Health probe completed<br/>13:48:31 INFO Configuration synchronized</div>}
  </aside>;
}
function Meter({n,v}:{n:string;v:number}){return <div className="meter"><span>{n}<b>{v}%</b></span><div><i style={{width:`${v}%`}}/></div></div>}
