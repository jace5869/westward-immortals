# Westward Immortals with friends: running the server

Two small containers: `game` (page and matches, port 8080, inside only) and `web` (Caddy, ports 80 and 443, gets the HTTPS certificate itself). Rootless, read-only, nothing to back up except the certificate volume. Every command below is run as your ordinary user in `~/westward/server` unless it starts with `sudo`.

Needs Podman 4.7 or later with a compose provider (`podman compose version` must answer). On RHEL and Oracle Linux: `sudo dnf install podman podman-compose` (podman-compose is in EPEL).

## 1. Unpack
```bash
cd ~ && tar xzf westward-online.tar.gz && cd westward/server
cp env.example .env && vi .env        # SITE_NAME=the name from step 2
```

## 2. DNS name
Make an A record that points to the machine's public address. HTTPS needs a name; a bare address will not do. In Oracle, use a **reserved** public IP, or the address changes when the machine is rebuilt.
```bash
dig +short play.example.org           # must print the machine's public address
```

## 3. Open ports 80 and 443, in both places
**Oracle console:** Networking > Virtual cloud networks > your VCN > Security Lists (or the machine's Network Security Group) > Add Ingress Rules. Source `0.0.0.0/0`, protocol TCP, destination port `80`; the same again for `443`. Leave "stateless" off.

**The machine, RHEL or Oracle Linux (firewalld):**
```bash
sudo firewall-cmd --permanent --add-service=http --add-service=https
sudo firewall-cmd --reload
```
**The machine, Ubuntu image from Oracle:** it has its own iptables rules that end in REJECT, so the new rules must come before that line.
```bash
sudo iptables -I INPUT 1 -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT
sudo netfilter-persistent save
```

## 4. Let rootless containers use ports 80 and 443
```bash
echo 'net.ipv4.ip_unprivileged_port_start=80' | sudo tee /etc/sysctl.d/90-rootless-ports.conf
sudo sysctl --system
```

## 5. Start
```bash
podman compose up -d --build          # the first build takes a few minutes
podman ps                             # westward-game turns "healthy" after about half a minute
curl -s https://play.example.org/api/online
```
Open `https://play.example.org`, choose **Play with friends**, make a room, send the link.

## 6. Start with the machine
```bash
mkdir -p ~/.config/systemd/user && cp westward.service ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now westward
sudo loginctl enable-linger "$USER"   # so that it runs without anybody logged in
```
It expects the folder at `~/westward`. If yours is elsewhere, change `WorkingDirectory`.

## Everyday
| To | Run |
|---|---|
| read the log | `podman logs -f westward-game` or `westward-web` |
| see rooms, players, skipped steps | `podman exec westward-game node -e "fetch('http://127.0.0.1:8080/healthz').then(r=>r.text()).then(console.log)"` |
| see memory and processor use | `podman stats --no-stream` |
| change a setting | edit `.env`, then `podman compose up -d` |
| restart (ends matches; players are told) | `podman compose restart game` |

**Update the game** (`.env` and the certificates stay):
```bash
cd ~ && rm -rf westward/src westward/lib && tar xzf westward-online.tar.gz
cd westward/server && podman compose up -d --build && podman image prune -f
```
Anybody with the old page open is asked to load it again.

**Update Caddy and Node** (monthly is plenty):
```bash
podman pull docker.io/library/caddy:2-alpine docker.io/library/node:22-slim
podman compose up -d --build
```

**Remove everything**
```bash
systemctl --user disable --now westward; rm ~/.config/systemd/user/westward.service
podman compose down -v                # -v also deletes the certificates
podman rmi localhost/westward:latest docker.io/library/caddy:2-alpine
rm -rf ~/westward; sudo rm /etc/sysctl.d/90-rootless-ports.conf; sudo sysctl -w net.ipv4.ip_unprivileged_port_start=1024
sudo firewall-cmd --permanent --remove-service=http --remove-service=https && sudo firewall-cmd --reload
```
Then take out the two Oracle ingress rules and the DNS record.

## Settings in `.env`
| Name | Meaning |
|---|---|
| `SITE_NAME` | The DNS name, without `https://` |
| `MAX_ROOMS` | Matches at the same time (20). Waiting rooms may be five times as many. One process runs them all, so it uses one processor core at most |

## If it does not work
| You see | Look at |
|---|---|
| Browser cannot connect | Step 3, both places. From another machine: `curl -v http://play.example.org` |
| Certificate error, or `web` keeps trying | `podman logs westward-web`. The DNS name must already point here and port 80 must be open to the world |
| `rootlessport cannot expose privileged port 80` | Step 4 |
| `permission denied` on `Caddyfile` | The `Z` label in `compose.yaml` is missing: `ls -Z Caddyfile` should show `container_file_t` |
| Memory limits ignored on RHEL 8 | It still uses cgroup v1, where rootless limits do not work. `sudo grubby --update-kernel=ALL --args=systemd.unified_cgroup_hierarchy=1`, then reboot |
| No **Play with friends** button | The page did not come from this server. Copies on other sites and `playable.html` play against the computer only |
| Players from everywhere count as one address | Normal: rootless port forwarding often hides who is calling. That is why the limit per address is high (`MAX_PER_ADDRESS`, 200) |

## Numbers
Measured on a busy two-core x86 test machine: about 0.8 MB of match data to each player in a five-minute match, about 2% of one core and 1 to 2 MB of memory for each match, 160 MB for the server itself. A first visit downloads up to 26 MB (models and music); after that the browser keeps it.

## Trying it without containers
```bash
cd server && npm ci && node site.js && npm start      # then open http://localhost:8080
npm test                                              # about six minutes
node test/load.js 8 60                                # eight matches for a minute
```
