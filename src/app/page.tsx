"use client";
import {useState} from "react";
import {Topology} from "@/features/topology/Topology";
import {Terminal} from "@/features/terminal/Terminal";
import {DataPanels} from "@/features/panels/Panels";
import {DeviceDrawer} from "@/features/device/DeviceDrawer";
import {TroubleshootingPanel} from "@/features/troubleshooting/TroubleshootingPanel";
import {EventPanel} from "@/features/events/EventPanel";
import {useLab} from "@/store/LabStore";

export default function Home(){
  const {devices,ports,alerts,flows}=useLab();
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const selected=devices.find(d=>d.id===selectedId)||null;
  const healthy=devices.filter(d=>d.status==="online").length;
  return <main>
    <header><div className="brand"><b>VI</b><span>Virtual Infrastructure Lab<small>ENTERPRISE OPERATIONS SIMULATOR</small></span></div><nav><a href="#topology">Topology</a><a href="#services">Services</a><a href="#terminal">Terminal</a></nav><span className="live"><i/>LAB ONLINE</span></header>
    <section className="hero"><div><p className="eyebrow">INFRASTRUCTURE DIGITAL TWIN / LAB.LOCAL</p><h1>Operate the network.<br/><em>See every dependency.</em></h1><p>Stateful enterprise simulation for routing, switching, VMware, identity, DNS, DHCP, IPAM, traffic analysis and failure troubleshooting.</p></div><div className="heroStats"><span><b>{healthy}</b>/{devices.length} devices healthy</span><span><b>3</b> VLANs</span><span><b>{ports.filter(p=>p.status==="UP").length}</b> ports up</span><span><b>{flows.filter(f=>f.status==="ACTIVE").length}</b> live flows</span><span><b>{alerts.length}</b> alerts</span></div></section>
    <section className="workspace" id="topology"><div className="sectionHead"><div><p className="eyebrow">LIVE TOPOLOGY</p><h2>Enterprise network map</h2></div><span className="eventCount">INTERNET → RTR01 → FW01 → SW-CORE-01 → VLANs</span></div><TroubleshootingPanel/>{alerts.map(a=><div className="impact" key={a.id}><b>{a.severity} · {a.code}</b><span>{a.source}: {a.title} — {a.impact}</span></div>)}<Topology onSelect={d=>setSelectedId(d.id)}/></section>
    <section id="services"><div className="sectionHead outside"><div><p className="eyebrow">CONTROL PLANE</p><h2>Infrastructure services</h2></div><span className="eventCount">Shared state · immediate propagation</span></div><DataPanels/></section>
    <section className="lower"><article className="panel" id="terminal"><div className="sectionHead"><div><p className="eyebrow">TROUBLESHOOTING</p><h2>Operations terminal</h2></div></div><Terminal/></article><EventPanel/></section>
    <footer>Virtual Infrastructure Lab v4 <span>Next.js · TypeScript · Central stateful network simulation · lab.local</span></footer>
    <DeviceDrawer d={selected} onClose={()=>setSelectedId(null)}/>
  </main>;
}
