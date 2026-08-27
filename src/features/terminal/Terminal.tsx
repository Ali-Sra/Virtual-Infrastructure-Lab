"use client";
import {useState} from "react";
import {useLab} from "@/store/LabStore";

export function Terminal(){
  const {devices,ports,dns,dnsOnline,firewallLanOnline,wrongGateway,deviceReachable}=useLab();
  const [input,setInput]=useState("");
  const [lines,setLines]=useState<string[]>(["Netsera Infrastructure Console 4.0","Commands: ping, nslookup, ipconfig, tracert, show interfaces, show vlan, show mac address-table, show ip route, help"]);
  function resolveTarget(arg:string){return devices.find(d=>d.ip===arg||d.hostname.toLowerCase()===arg.toLowerCase()||dns.find(r=>r.name===arg)?.value===d.ip);}
  function run(){
    const c=input.trim(); if(!c)return; const arg=c.split(" ").slice(1).join(" "); let out="% Unknown command. Type help.";
    if(c==="help")out="ping <ip|host> | nslookup <fqdn> | ipconfig | tracert <ip|host> | show interfaces | show vlan | show mac address-table | show ip route";
    if(c.startsWith("ping ")){
      const target=resolveTarget(arg);const crossSubnet=target&&target.vlan!=="10";const reachable=!!target&&deviceReachable(target.id)&&(!crossSubnet||(!wrongGateway&&firewallLanOnline));
      out=reachable?`Pinging ${target.ip} with 32 bytes of data:\nReply from ${target.ip}: bytes=32 time=2ms TTL=128\nReply from ${target.ip}: bytes=32 time=1ms TTL=128\nPackets: Sent = 2, Received = 2, Lost = 0 (0% loss)`:`Pinging ${target?.ip||arg} with 32 bytes of data:\nRequest timed out.\nRequest timed out.\nPackets: Sent = 2, Received = 0, Lost = 2 (100% loss)\n${wrongGateway?"NO_ROUTE_TO_HOST":!firewallLanOnline?"INTERFACE_DOWN":"DESTINATION_UNREACHABLE"}`;
    }
    if(c.startsWith("nslookup ")){const r=dns.find(x=>x.name.toLowerCase()===arg.toLowerCase());out=!dnsOnline||!deviceReachable("dc")?"Server: dc01.lab.local\nAddress: 192.168.20.20\n*** DNS request timed out.\nDNS_QUERY_TIMEOUT":r?`Server: dc01.lab.local\nAddress: 192.168.20.20\n\nName: ${r.name}\nAddress: ${r.value}`:`*** dc01.lab.local can't find ${arg}: NXDOMAIN`;}
    if(c==="ipconfig")out=`Windows IP Configuration\n\nEthernet0:\n IPv4 Address . . . : 192.168.10.101\n Subnet Mask  . . . : 255.255.255.0\n Default Gateway  . : ${wrongGateway?"192.168.10.254  [INVALID]":"192.168.10.1"}\n DNS Servers . . . .: 192.168.20.20`;
    if(c.startsWith("tracert ")){const target=resolveTarget(arg);out=wrongGateway?`Tracing route to ${target?.ip||arg}\n  1   *   *   *   Request timed out.\nUnable to contact default gateway 192.168.10.254`:!firewallLanOnline?`Tracing route to ${target?.ip||arg}\n  1  <1 ms  192.168.10.1 RTR01\n  2   *   *   *   FW01 LAN interface unavailable\nTrace failed.`:target&&!deviceReachable(target.id)?`Tracing route to ${target.ip}\n  1  <1 ms  192.168.10.1 RTR01\n  2   1 ms  192.168.10.2 FW01\n  3   *   *   *   Destination host unreachable`:target?`Tracing route to ${target.ip}\n  1  <1 ms  192.168.10.1 RTR01\n  2   1 ms  192.168.10.2 FW01\n  3   2 ms  ${target.ip} ${target.hostname}\nTrace complete.`:`Unable to resolve target ${arg}`;}
    if(c==="show vlan")out="VLAN  NAME      STATUS   PORTS\n10    USERS     active   Gi1/0/8-10\n20    SERVERS   active   Gi1/0/2-6\n30    DMZ       active   Gi1/0/7\nTrunk 10,20,30           Gi1/0/1";
    if(c==="show interfaces")out=ports.map(p=>`${p.port.padEnd(8)} ${p.status.padEnd(4)} ${p.speed.padEnd(6)} ${p.duplex.padEnd(4)} VLAN ${p.vlan.padEnd(8)} RX ${String(p.rxMbps).padStart(2)} / TX ${String(p.txMbps).padStart(2)} Mbps ${p.device}`).join("\n");
    if(c==="show mac address-table")out=ports.filter(p=>p.device!=="NOT CONNECTED").map(p=>`${p.vlan.padEnd(8)} ${p.mac.padEnd(18)} DYNAMIC ${p.port} ${p.device}`).join("\n");
    if(c==="show ip route")out=`C 192.168.10.0/24 is directly connected, VLAN10\nC 192.168.20.0/24 is directly connected, VLAN20\nC 192.168.30.0/24 is directly connected, VLAN30\nS* 0.0.0.0/0 via ${wrongGateway?"192.168.10.254 [INVALID]":"192.168.10.1"}`;
    setLines(x=>[...x,`> ${c}`,out]);setInput("");
  }
  return <div className="terminal"><div className="terminalOut">{lines.map((x,i)=><pre key={i}>{x}</pre>)}</div><form onSubmit={e=>{e.preventDefault();run()}}><span>PS C:\LAB&gt;</span><input value={input} onChange={e=>setInput(e.target.value)} autoComplete="off" placeholder="ping 192.168.20.20"/></form></div>;
}
