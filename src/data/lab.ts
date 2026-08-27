import type {Device,DnsRecord,DhcpLease,SwitchPort,TrafficFlow,Network,VirtualMachine,DirectoryUser} from "@/types/infrastructure";

export const devices:Device[] = [
  {id:"internet",hostname:"INTERNET",kind:"internet",role:"Public Network",ip:"203.0.113.10",mask:"—",gateway:"—",dns:"—",mac:"—",vlan:"WAN",status:"online",uptime:"99.99%"},
  {id:"rtr",hostname:"RTR01",kind:"router",role:"Edge Router",ip:"192.168.10.1",mask:"255.255.255.0",gateway:"WAN DHCP",dns:"192.168.20.20",mac:"00:50:56:10:00:01",vlan:"WAN",status:"online",port:"GE0/1",uptime:"41d 06h",interfaces:[{name:"GE0/0",ip:"DHCP / 203.0.113.10",cidr:"/30",mac:"00:50:56:10:00:00",vlan:"WAN",status:"UP"},{name:"GE0/1",ip:"192.168.10.1",cidr:"/24",mac:"00:50:56:10:00:01",vlan:"10",status:"UP"}]},
  {id:"fw",hostname:"FW01",kind:"firewall",role:"NGFW / Inter-VLAN Gateway",ip:"192.168.20.1",mask:"255.255.255.0",gateway:"192.168.10.1",dns:"192.168.20.20",mac:"00:50:56:20:00:01",vlan:"TRUNK",status:"online",port:"Gi1/0/1",cpu:18,memory:39,uptime:"27d 11h",services:["NAT","IPS","VPN","Web Filter"],interfaces:[{name:"WAN",ip:"192.168.10.2",cidr:"/24",mac:"00:50:56:10:00:02",vlan:"WAN",status:"UP"},{name:"LAN",ip:"192.168.20.1",cidr:"/24",mac:"00:50:56:20:00:01",vlan:"20",status:"UP"},{name:"DMZ",ip:"192.168.30.1",cidr:"/24",mac:"00:50:56:30:00:01",vlan:"30",status:"UP"}]},
  {id:"sw",hostname:"SW-CORE-01",kind:"switch",role:"Layer-2 Core Switch",ip:"192.168.20.2",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:02",vlan:"MGMT 20",status:"online",cpu:9,memory:22,uptime:"64d 03h",services:["802.1Q","STP","LLDP"]},
  {id:"esxi",hostname:"ESXI01",kind:"hypervisor",role:"VMware ESXi 7.0U3",ip:"192.168.20.10",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:10",vlan:"20",status:"online",cpu:31,memory:58,port:"Gi1/0/2",uptime:"18d 09h",os:"VMware ESXi",services:["VMkernel","vSwitch0"]},
  {id:"vc",hostname:"VCENTER01",kind:"server",role:"VMware vCenter Server",ip:"192.168.20.11",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:11",vlan:"20",status:"online",cpu:17,memory:44,uptime:"18d 08h",os:"VCSA",services:["vCenter Server"]},
  {id:"dc",hostname:"DC01",kind:"server",role:"AD DS / DNS / DHCP",ip:"192.168.20.20",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"127.0.0.1",mac:"00:50:56:AA:20:20",vlan:"20",status:"online",cpu:24,memory:46,uptime:"8d 13h",os:"Windows Server 2022",services:["Active Directory","DNS","DHCP"],port:"Gi1/0/3"},
  {id:"app",hostname:"APP01",kind:"server",role:"Application Server",ip:"192.168.20.30",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:30",vlan:"20",status:"online",cpu:36,memory:51,uptime:"12d 02h",os:"Ubuntu Server 24.04",services:["HTTPS","Docker"],port:"Gi1/0/4"},
  {id:"db",hostname:"DB01",kind:"server",role:"PostgreSQL Database",ip:"192.168.20.31",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:31",vlan:"20",status:"online",cpu:41,memory:63,uptime:"12d 02h",os:"Ubuntu Server 24.04",services:["PostgreSQL 16"],port:"Gi1/0/5"},
  {id:"mon",hostname:"MON01",kind:"server",role:"Monitoring / Observability",ip:"192.168.20.40",mask:"255.255.255.0",gateway:"192.168.20.1",dns:"192.168.20.20",mac:"00:50:56:20:00:40",vlan:"20",status:"online",cpu:13,memory:38,uptime:"21d 17h",os:"Ubuntu Server 24.04",services:["Prometheus","SNMP","ICMP"],port:"Gi1/0/6"},
  {id:"web",hostname:"WEB01",kind:"server",role:"DMZ Reverse Proxy",ip:"192.168.30.10",mask:"255.255.255.0",gateway:"192.168.30.1",dns:"192.168.20.20",mac:"00:50:56:30:00:10",vlan:"30",status:"online",cpu:12,memory:29,uptime:"14d 04h",os:"Ubuntu Server 24.04",services:["NGINX","HTTPS"],port:"Gi1/0/7"},
  ...[["c1","CLIENT01","192.168.10.101","00:50:56:AA:01:01"],["c2","CLIENT02","192.168.10.102","00:50:56:AA:01:02"],["c3","CLIENT03","192.168.10.103","00:50:56:AA:01:03"]].map(([id,hostname,ip,mac])=>({id,hostname,kind:"client" as const,role:"Windows 11 Client",ip,mask:"255.255.255.0",gateway:"192.168.10.1",dns:"192.168.20.20",mac,vlan:"10",status:"online" as const,os:"Windows 11"}))
];

export const networks:Network[]=[
  {name:"USERS",cidr:"192.168.10.0/24",gateway:"192.168.10.1",vlan:10,used:5,dhcpRange:"192.168.10.100–200"},
  {name:"SERVERS",cidr:"192.168.20.0/24",gateway:"192.168.20.1",vlan:20,used:8,dhcpRange:"Static"},
  {name:"DMZ",cidr:"192.168.30.0/24",gateway:"192.168.30.1",vlan:30,used:2,dhcpRange:"Static"}
];

export const dnsRecords:DnsRecord[]=[
  ["dc01","192.168.20.20"],["vcenter01","192.168.20.11"],["app01","192.168.20.30"],["db01","192.168.20.31"],["mon01","192.168.20.40"],["web01","192.168.30.10"]
].map(([name,value])=>({name:`${name}.lab.local`,type:"A",value,ttl:3600,status:"online"}));

export const leases:DhcpLease[]=[
  ["CLIENT01","192.168.10.101","00:50:56:AA:01:01"],["CLIENT02","192.168.10.102","00:50:56:AA:01:02"],["CLIENT03","192.168.10.103","00:50:56:AA:01:03"]
].map(([host,ip,mac],i)=>({host,ip,mac,state:"ACTIVE",expires:`${7-i}h 42m`}));
export const expiredLeases:DhcpLease[]=[{host:"LAPTOP-OLD",ip:"192.168.10.119",mac:"00:50:56:AA:01:19",state:"EXPIRED",expires:"expired 2d ago"}];
export const reservations:DhcpLease[]=[{host:"PRINTER01",ip:"192.168.10.150",mac:"00:50:56:AA:01:50",state:"RESERVED",expires:"permanent"}];

const portMap:Record<number,[string,string,string,"ACCESS"|"TRUNK",number,number]>={
  1:["FW01","00:50:56:20:00:01","10,20,30","TRUNK",22,18],2:["ESXI01","00:50:56:20:00:10","20","ACCESS",36,41],3:["DC01","00:50:56:AA:20:20","20","ACCESS",8,12],4:["APP01","00:50:56:20:00:30","20","ACCESS",28,34],5:["DB01","00:50:56:20:00:31","20","ACCESS",31,26],6:["MON01","00:50:56:20:00:40","20","ACCESS",44,17],7:["WEB01","00:50:56:30:00:10","30","ACCESS",19,23],8:["CLIENT01","00:50:56:AA:01:01","10","ACCESS",4,3],9:["CLIENT02","00:50:56:AA:01:02","10","ACCESS",2,2],10:["CLIENT03","00:50:56:AA:01:03","10","ACCESS",3,2]
};
export const ports:SwitchPort[]=Array.from({length:12},(_,i)=>{const n=i+1,x=portMap[n];return {port:`Gi1/0/${n}`,device:x?.[0]||"NOT CONNECTED",mac:x?.[1]||"—",vlan:x?.[2]||"—",mode:x?.[3]||"ACCESS",speed:x?"1 Gbps":"—",duplex:x?"full":"—",status:x?"UP":"DOWN",rxMbps:x?.[4]||0,txMbps:x?.[5]||0}});

export const flows:TrafficFlow[]=[
  {id:"dns",from:"CLIENT01",to:"DC01",protocol:"DNS",transport:"UDP",sourcePort:51543,destinationPort:53,vlan:"10 → 20",status:"ACTIVE",latency:2,packetCount:1824,path:["c1","sw","fw","dc"],color:"#55d9ff"},
  {id:"https",from:"CLIENT01",to:"APP01",protocol:"HTTPS",transport:"TCP",sourcePort:51820,destinationPort:443,vlan:"10 → 20",status:"ACTIVE",latency:4,packetCount:9832,path:["c1","sw","fw","app"],color:"#38e6b5"},
  {id:"db",from:"APP01",to:"DB01",protocol:"PostgreSQL",transport:"TCP",sourcePort:46218,destinationPort:5432,vlan:"20",status:"ACTIVE",latency:1,packetCount:14620,path:["app","sw","db"],color:"#bd7cff"},
  {id:"mon",from:"MON01",to:"ESXI01",protocol:"SNMP",transport:"UDP",sourcePort:42110,destinationPort:161,vlan:"20",status:"ACTIVE",latency:1,packetCount:5240,path:["mon","sw","esxi"],color:"#ffd166"},
  {id:"icmp",from:"CLIENT01",to:"APP01",protocol:"ICMP",transport:"ICMP",sourcePort:null,destinationPort:null,vlan:"10 → 20",status:"ACTIVE",latency:3,packetCount:418,path:["c1","sw","fw","app"],color:"#b9d5ff"}
];

export const vms:VirtualMachine[]=[
  {id:"vc",name:"VCENTER01",role:"vCenter Server",ip:"192.168.20.11",os:"VCSA",cpu:17,memory:44,disk:42,network:18,uptime:"18d 08h",state:"Running"},
  {id:"dc",name:"DC01",role:"AD / DNS / DHCP",ip:"192.168.20.20",os:"Windows Server 2022",cpu:24,memory:46,disk:37,network:12,uptime:"8d 13h",state:"Running"},
  {id:"app",name:"APP01",role:"Application",ip:"192.168.20.30",os:"Ubuntu 24.04",cpu:36,memory:51,disk:44,network:28,uptime:"12d 02h",state:"Running"},
  {id:"db",name:"DB01",role:"PostgreSQL",ip:"192.168.20.31",os:"Ubuntu 24.04",cpu:41,memory:63,disk:71,network:34,uptime:"12d 02h",state:"Running"},
  {id:"mon",name:"MON01",role:"Monitoring",ip:"192.168.20.40",os:"Ubuntu 24.04",cpu:13,memory:38,disk:29,network:41,uptime:"21d 17h",state:"Running"}
];

export const directoryUsers:DirectoryUser[]=[
  {id:"administrator",name:"administrator",ou:"Admins",groups:["Domain Admins","IT-Admins"],locked:false,enabled:true},
  {id:"ali.admin",name:"ali.admin",ou:"Admins",groups:["IT-Admins"],locked:false,enabled:true},
  {id:"helpdesk01",name:"helpdesk01",ou:"Users",groups:["Helpdesk"],locked:false,enabled:true},
  {id:"user01",name:"user01",ou:"Users",groups:["Employees"],locked:true,enabled:true}
];
