# Virtual Infrastructure Lab v4

A stateful enterprise infrastructure simulator built with Next.js and TypeScript. The project models a small `lab.local` environment with routing, firewalling, VLANs, switching, VMware, Active Directory, DNS, DHCP, IPAM, terminal troubleshooting, eventing and traffic visualization.

## Topology

`Internet → RTR01 → FW01 → SW-CORE-01 → VLAN 10 / VLAN 20 / VLAN 30`

- VLAN 10 USERS: `192.168.10.0/24`
- VLAN 20 SERVERS: `192.168.20.0/24`
- VLAN 30 DMZ: `192.168.30.0/24`
- ESXi host: `ESXI01` (`192.168.20.10`)
- Server VMs: `VCENTER01`, `DC01`, `APP01`, `DB01`, `MON01`
- DMZ server: `WEB01` (`192.168.30.10`)

## Stateful simulation

All major UI features share one central simulation store. A switch-port change, VM power action, DNS outage, firewall disconnect or gateway misconfiguration propagates to topology status, traffic flows, alerts, terminal results and events.

Traffic flows include DNS UDP/53, HTTPS TCP/443, PostgreSQL TCP/5432, SNMP UDP/161 and ICMP with paths, latency and packet counters.

## Development

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000`.

## Manual verification

1. Hover a topology device; the node scales without shifting surrounding nodes.
2. Click a device and inspect Overview, Network and Services.
3. Stop DNS; `nslookup app01.lab.local` returns `DNS_QUERY_TIMEOUT` and DNS traffic becomes blocked.
4. Disable the switch port for APP01; APP01 becomes unreachable and its dependent traffic stops.
5. Power off APP01 in VMware; topology and terminal reflect the stopped VM.
6. Set CLIENT01's wrong gateway; `ping`/`tracert` to remote VLANs fail.
7. Add/delete a DNS A record; terminal `nslookup` uses the same current DNS state.
8. Change an access-port VLAN in Switch Management and verify device VLAN changes immediately.
9. Create/disable/lock/unlock an AD user and add/remove group membership.
10. Filter the event stream by INFO, WARNING and CRITICAL.

## Architecture

Feature folders are separated under `src/features/`, while `src/store/LabStore.tsx` owns the central simulation state. Seed data and topology models remain separate under `src/data/` and `src/types/`. This keeps the frontend simulation replaceable by a future ASP.NET Core/PostgreSQL backend or integrations with vCenter, Prometheus and SNMP.
