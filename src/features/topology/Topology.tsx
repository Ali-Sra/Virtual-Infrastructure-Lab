"use client";
import {useState} from "react";
import {DeviceIcon} from "@/components/DeviceIcon";
import {useLab} from "@/store/LabStore";
import type {Device} from "@/types/infrastructure";

type Link={a:string;b:string;vlan:string;fromPort:string;toPort:string;speed:string};
const pos:Record<string,[number,number]>={
  internet:[50,7],rtr:[50,19],fw:[50,32],sw:[50,47],
  esxi:[10,66],vc:[24,66],dc:[38,66],app:[52,66],db:[66,66],mon:[80,66],web:[91,48],
  c1:[31,88],c2:[50,88],c3:[69,88]
};
const links:Link[]=[
  {a:"internet",b:"rtr",vlan:"WAN",fromPort:"ISP",toPort:"GE0/0",speed:"1 Gbps"},
  {a:"rtr",b:"fw",vlan:"WAN",fromPort:"GE0/1",toPort:"WAN",speed:"1 Gbps"},
  {a:"fw",b:"sw",vlan:"802.1Q · 10/20/30",fromPort:"LAN",toPort:"Gi1/0/1",speed:"1 Gbps"},
  {a:"sw",b:"esxi",vlan:"VLAN 20",fromPort:"Gi1/0/2",toPort:"vmnic0",speed:"1 Gbps"},
  {a:"esxi",b:"vc",vlan:"VLAN 20",fromPort:"vSwitch0",toPort:"ens192",speed:"10 Gbps virtual"},
  {a:"sw",b:"dc",vlan:"VLAN 20",fromPort:"Gi1/0/3",toPort:"Ethernet0",speed:"1 Gbps"},
  {a:"sw",b:"app",vlan:"VLAN 20",fromPort:"Gi1/0/4",toPort:"ens160",speed:"1 Gbps"},
  {a:"sw",b:"db",vlan:"VLAN 20",fromPort:"Gi1/0/5",toPort:"ens160",speed:"1 Gbps"},
  {a:"sw",b:"mon",vlan:"VLAN 20",fromPort:"Gi1/0/6",toPort:"ens160",speed:"1 Gbps"},
  {a:"sw",b:"web",vlan:"VLAN 30 · DMZ",fromPort:"Gi1/0/7",toPort:"ens160",speed:"1 Gbps"},
  {a:"sw",b:"c1",vlan:"VLAN 10",fromPort:"Gi1/0/8",toPort:"Ethernet0",speed:"1 Gbps"},
  {a:"sw",b:"c2",vlan:"VLAN 10",fromPort:"Gi1/0/9",toPort:"Ethernet0",speed:"1 Gbps"},
  {a:"sw",b:"c3",vlan:"VLAN 10",fromPort:"Gi1/0/10",toPort:"Ethernet0",speed:"1 Gbps"}
];

function edgeInPath(path:string[],a:string,b:string){return path.some((x,i)=>(x===a&&path[i+1]===b)||(x===b&&path[i+1]===a));}

export function Topology({onSelect}:{onSelect:(d:Device)=>void}){
  const {devices,ports,flows}=useLab();
  const [hoverLink,setHoverLink]=useState<string|null>(null);
  const by=Object.fromEntries(devices.map(d=>[d.id,d]));
  return <div className="topologyShell">
    <div className="topologyToolbar"><span><i className="statusDot"/> LIVE SIMULATION</span><span>lab.local</span><span>3 VLANs</span><span>{flows.filter(f=>f.status==="ACTIVE").length}/{flows.length} flows active</span></div>
    <div className="topology">
      <div className="zone zoneWan"><b>WAN / EDGE</b><span>203.0.113.0/30</span></div>
      <div className="zone zoneServers"><b>VLAN 20 · SERVERS</b><span>192.168.20.0/24</span></div>
      <div className="zone zoneDmz"><b>VLAN 30 · DMZ</b><span>192.168.30.0/24</span></div>
      <div className="zone zoneUsers"><b>VLAN 10 · USERS</b><span>192.168.10.0/24</span></div>
      <svg className="cables" viewBox="0 0 1400 820" preserveAspectRatio="none" aria-label="Network connections">
        {links.map(link=>{
          const [x1,y1]=pos[link.a],[x2,y2]=pos[link.b];
          const x1p=x1*14,y1p=y1*8.2,x2p=x2*14,y2p=y2*8.2;
          const port=ports.find(p=>p.port===link.fromPort||p.port===link.toPort);
          const down=by[link.a]?.status==="offline"||by[link.b]?.status==="offline"||port?.status==="DOWN";
          const related=flows.filter(f=>edgeInPath(f.path,link.a,link.b));
          const key=`${link.a}-${link.b}`;
          const mx=(x1p+x2p)/2,my=(y1p+y2p)/2;
          return <g className="link" key={key} onMouseEnter={()=>setHoverLink(key)} onMouseLeave={()=>setHoverLink(null)}>
            <line className={`cableBase ${down?"down":""}`} x1={x1p} y1={y1p} x2={x2p} y2={y2p}/>
            {!down&&related.filter(f=>f.status==="ACTIVE").map((flow,i)=><line key={flow.id} className="packetLine" style={{stroke:flow.color,animationDelay:`${i*.32}s`}} x1={x1p} y1={y1p} x2={x2p} y2={y2p}/>) }
            <path className="linkHit" d={`M${x1p},${y1p} L${x2p},${y2p}`}/>
            {hoverLink===key&&<foreignObject x={Math.max(8,mx-115)} y={Math.max(8,my-66)} width="230" height="132"><div className="linkTip">
              <strong>{by[link.a]?.hostname} {link.fromPort}</strong><b>↔</b><strong>{by[link.b]?.hostname} {link.toPort}</strong>
              <span>{link.vlan} · {link.speed} · <em className={down?"bad":"good"}>{down?"DOWN":"UP"}</em></span>
              <span>{related.length?related.map(f=>`${f.protocol} ${f.transport}${f.destinationPort?`/${f.destinationPort}`:""}`).join(" · "):"Infrastructure link"}</span>
            </div></foreignObject>}
          </g>;
        })}
      </svg>
      {devices.filter(d=>pos[d.id]).map(d=>{const [x,y]=pos[d.id];return <button key={d.id} className={`device ${d.kind} ${d.status}`} style={{left:`${x}%`,top:`${y}%`}} onClick={()=>onSelect(d)} aria-label={`${d.hostname} ${d.ip}`}>
        <DeviceIcon kind={d.kind}/><span className="deviceText"><b>{d.hostname}</b><strong>{d.ip}</strong><em>{d.role}</em><small>{d.vlan==="WAN"?"WAN":`VLAN ${d.vlan}`} · {d.status.toUpperCase()}</small></span><i className="deviceLed"/>
      </button>})}
      <div className="trafficLegend"><b>LIVE FLOWS</b>{flows.map(f=><span className={f.status==="BLOCKED"?"blocked":""} key={f.id}><i style={{background:f.color}}/><strong>{f.protocol}</strong><small>{f.transport}{f.destinationPort?`/${f.destinationPort}`:""} · {f.latency}ms · {f.packetCount.toLocaleString()} pkts · {f.status}</small></span>)}</div>
    </div>
  </div>;
}
