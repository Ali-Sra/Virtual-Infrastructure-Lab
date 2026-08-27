export type Status = "online" | "warning" | "offline";
export type DeviceKind = "internet" | "router" | "firewall" | "switch" | "hypervisor" | "server" | "client";
export type Severity = "INFO" | "WARNING" | "CRITICAL";

export interface NetworkInterface {
  name: string;
  ip: string;
  cidr: string;
  mac: string;
  vlan: string;
  status: "UP" | "DOWN";
}

export interface Device {
  id: string;
  hostname: string;
  kind: DeviceKind;
  role: string;
  ip: string;
  mask: string;
  gateway: string;
  dns: string;
  mac: string;
  vlan: string;
  status: Status;
  cpu?: number;
  memory?: number;
  uptime?: string;
  services?: string[];
  port?: string;
  interfaces?: NetworkInterface[];
  os?: string;
}

export interface SwitchPort {
  port: string;
  device: string;
  mac: string;
  vlan: string;
  speed: string;
  duplex: "full" | "half" | "—";
  status: "UP" | "DOWN";
  mode: "ACCESS" | "TRUNK";
  rxMbps: number;
  txMbps: number;
}

export interface VirtualMachine {
  id: string;
  name: string;
  role: string;
  ip: string;
  os: string;
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  uptime: string;
  state: "Running" | "Stopped" | "Warning";
}

export interface DnsRecord {
  name: string;
  type: "A";
  value: string;
  ttl: number;
  status: Status;
}

export interface DhcpLease {
  host: string;
  ip: string;
  mac: string;
  state: "ACTIVE" | "EXPIRED" | "RESERVED";
  expires: string;
}

export interface Network {
  name: string;
  cidr: string;
  gateway: string;
  vlan: number;
  used: number;
  dhcpRange: string;
}

export interface TrafficFlow {
  id: string;
  from: string;
  to: string;
  protocol: string;
  transport: "TCP" | "UDP" | "ICMP";
  sourcePort: number | null;
  destinationPort: number | null;
  vlan: string;
  status: "ACTIVE" | "BLOCKED";
  latency: number;
  packetCount: number;
  path: string[];
  color: string;
}

export interface LabEvent {
  id: number;
  time: string;
  severity: Severity;
  source: string;
  message: string;
}

export interface Alert {
  id: string;
  severity: "WARNING" | "CRITICAL";
  source: string;
  title: string;
  impact: string;
  code: string;
}

export interface DirectoryUser {
  id: string;
  name: string;
  ou: "Users" | "Admins" | "Computers" | "Servers";
  groups: string[];
  locked: boolean;
  enabled: boolean;
}
