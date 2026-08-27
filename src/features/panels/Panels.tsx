"use client";
import {useState} from "react";
import {IpamPanel} from "@/features/ipam/IpamPanel";
import {DnsPanel} from "@/features/dns/DnsPanel";
import {DhcpPanel} from "@/features/dhcp/DhcpPanel";
import {SwitchPanel} from "@/features/switch/SwitchPanel";
import {VmwarePanel} from "@/features/vmware/VmwarePanel";
import {ActiveDirectoryPanel} from "@/features/active-directory/ActiveDirectoryPanel";
const tabs=["ipam","dns","dhcp","switch","vmware","directory"] as const;
export function DataPanels(){const [tab,setTab]=useState<(typeof tabs)[number]>("ipam");return <section className="panel dataPanel"><div className="tabs">{tabs.map(t=><button className={tab===t?"active":""} onClick={()=>setTab(t)} key={t}>{t.toUpperCase()}</button>)}</div>{tab==="ipam"&&<IpamPanel/>}{tab==="dns"&&<DnsPanel/>}{tab==="dhcp"&&<DhcpPanel/>}{tab==="switch"&&<SwitchPanel/>}{tab==="vmware"&&<VmwarePanel/>}{tab==="directory"&&<ActiveDirectoryPanel/>}</section>}
