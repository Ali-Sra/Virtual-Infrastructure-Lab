"use client";
import {networks} from "@/data/lab";
import {useLab} from "@/store/LabStore";
export function IpamPanel(){const {devices}=useLab();return <div><div className="subnets">{networks.map(n=>{const count=devices.filter(d=>String(d.vlan).includes(String(n.vlan))).length;return <article key={n.name}><b>VLAN {n.vlan} · {n.name}</b><strong>{n.cidr}</strong><small>Gateway {n.gateway}</small><small>DHCP {n.dhcpRange}</small><div><i style={{width:`${Math.max(2,count/254*100)}%`}}/></div><span>{count} used · {254-count} available</span></article>})}</div><div className="addressGrid">{devices.filter(d=>d.ip!=="—").map(d=><article key={d.id}><b>{d.ip}</b><span>{d.hostname}</span><small>{d.mac}</small><em>VLAN {d.vlan}</em></article>)}</div></div>}
