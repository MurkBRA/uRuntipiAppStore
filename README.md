# uRuntipiAppStore — UmbrelOS App Store Port for Runtipi

Automated, tested port of **279** non-duplicate apps from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps) to the [Runtipi](https://runtipi.io) App Store format (`schema_version: 2` YAML + Dynamic Compose JSON v2).

- **Architecture & Engineering Plan**: [`PLANO_PORT_UMBREL_RUNTIPI.md`](./PLANO_PORT_UMBREL_RUNTIPI.md)
- **Official Runtipi & Disabled Apps Blacklist**: [`blacklist.json`](./blacklist.json)
- **License & Third-Party Scope**: [`LICENSE`](./LICENSE) (MIT for original tooling) · [`NOTICE`](./NOTICE) (Third-party rights & attribution)

## Summary Statistics

- **Ported Active Apps**: **279**
- **Blacklisted Duplicates / Disabled Apps**: **165**

## Ported Apps Catalog (279 Apps)

| # | App ID | Name | Version | Port | Categories |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `adventurelog` | **AdventureLog** | `v0.14.0` | `19442` | `utilities, data` |
| 2 | `agent-zero` | **Agent Zero** | `v2.16` | `3015` | `ai` |
| 3 | `agora` | **Agora** | `1.30.7-alpine` | `12080` | `utilities, data` |
| 4 | `airtrail` | **AirTrail** | `3.14.0` | `3256` | `utilities, data` |
| 5 | `akaunting` | **Akaunting** | `3.3.1` | `8773` | `finance` |
| 6 | `albyhub` | **Alby Hub ✨** | `1.24.10` | `59000` | `finance` |
| 7 | `am-i-exposed` | **am-i.exposed** | `0.46.0` | `4080` | `finance` |
| 8 | `anything-llm` | **AnythingLLM** | `1.20.0` | `3031` | `ai` |
| 9 | `appsmith` | **Appsmith** | `v2.8.0` | `25946` | `development` |
| 10 | `appwrite` | **Appwrite** | `1.30.8-alpine` | `8197` | `development` |
| 11 | `arcane` | **Arcane** | `v2.17.3` | `3552` | `development` |
| 12 | `artcraft` | **ArtCraft** | `0.24.3` | `8277` | `media` |
| 13 | `auralog` | **AuraLog** | `1.1.3` | `3850` | `ai` |
| 14 | `bark-wallet` | **Bark Wallet** | `0.12.0` | `4004` | `finance` |
| 15 | `based-pool-dashboard` | **BASED Pool Dashboard** | `1.2.1` | `6780` | `finance` |
| 16 | `bassin` | **Bassin** | `4eaec46` | `5008` | `finance` |
| 17 | `bch-explorer` | **BCH Explorer** | `a882733329df5bd80b5db9708b445c17de9925c5` | `3019` | `finance` |
| 18 | `bentopdf` | **BentoPDF** | `2.8.12` | `8730` | `photography, utilities, data` |
| 19 | `bffless` | **BFFless** | `umbrel` | `5537` | `development` |
| 20 | `bisq2-node` | **Bisq 2 Node** | `2.1.16.0` | `8390` | `finance` |
| 21 | `bitaxe-sentry` | **Bitaxe Sentry** | `v0.8.0` | `7070` | `finance` |
| 22 | `bitbalance` | **bitBalance** | `1.0.25` | `3710` | `finance` |
| 23 | `bitboard` | **bitBoard** | `1.0.2` | `3711` | `finance` |
| 24 | `bitcoin-cash-node` | **Bitcoin Cash Node** | `d9364a3129bd560c1a18611454425869fd994c03` | `3330` | `finance` |
| 25 | `bitcoin-knots` | **Bitcoin Knots** | `1.2.13` | `2105` | `finance` |
| 26 | `bitcoin-regtest-dashboard` | **Bitcoin Regtest Dashboard** | `1.1.0` | `3022` | `finance` |
| 27 | `bitfeed` | **Bitfeed** | `v2.3.4` | `8314` | `finance` |
| 28 | `bitwatch` | **Bitwatch** | `1.8.0` | `3117` | `finance` |
| 29 | `bleskomat-server` | **Bleskomat Server** | `1.3.4` | `25049` | `finance` |
| 30 | `blinko` | **Blinko** | `1.8.9` | `20146` | `utilities, data` |
| 31 | `blockstream-blind-oracle` | **Blockstream Blind Oracle** | `v0.0.36` | `3344` | `finance` |
| 32 | `bloglite` | **bloglite** | `3.1.0` | `8232` | `social` |
| 33 | `bluewallet` | **BlueWallet Lightning** | `v1.4.1` | `3008` | `finance` |
| 34 | `bolt12-pay` | **BOLT12 Pay** | `0.4.4` | `8367` | `finance` |
| 35 | `booklore` | **BookLore** | `v2.4.0` | `6060` | `books, utilities, data` |
| 36 | `brave` | **Brave** | `1.100.62` | `3436` | `network` |
| 37 | `btc-rpc-explorer` | **BTC RPC Explorer** | `3.5.1` | `3002` | `finance` |
| 38 | `btcpay-server` | **BTCPay Server** | `2.5.0` | `3003` | `finance` |
| 39 | `btctracker` | **BTC Tracker** | `0.8.0` | `3947` | `finance` |
| 40 | `buzz` | **Buzz Relay** | `1.1.0` | `3025` | `social` |
| 41 | `calibre-web-automated` | **Calibre-Web Automated** | `v4.0.8` | `24060` | `books, utilities, data` |
| 42 | `campfire` | **Campfire** | `1.8.0` | `8004` | `social` |
| 43 | `canary` | **Canary Wallet** | `1.7.4` | `3005` | `finance` |
| 44 | `caravan` | **Caravan** | `1.19.2` | `8376` | `finance` |
| 45 | `cashu-me` | **Cashu.me Wallet** | `0.1.1` | `3194` | `finance` |
| 46 | `chainforensics` | **ChainForensics** | `1.2.0` | `3016` | `finance` |
| 47 | `chantools` | **chantools CLI** | `v0.14.1-umbrel` | `7682` | `finance` |
| 48 | `circuitbreaker` | **Circuit Breaker** | `v0.5.1` | `9235` | `finance` |
| 49 | `cobalt` | **cobalt** | `11.7.1` | `9009` | `media, music` |
| 50 | `convertx` | **ConvertX** | `0.20.0` | `8386` | `utilities, data` |
| 51 | `copyparty` | **copyparty** | `1.20.29` | `3923` | `books, utilities, data` |
| 52 | `core-lightning` | **Core Lightning** | `26.09` | `2103` | `finance` |
| 53 | `core-lightning-rtl` | **Ride The Lightning (Core Lightning)** | `v0.15.18` | `3100` | `finance` |
| 54 | `cryptgeon` | **Cryptgeon** | `2.9.3` | `8760` | `utilities, data` |
| 55 | `datum` | **DATUM** | `v0.5.1` | `21000` | `finance` |
| 56 | `dcrdex` | **Bison Wallet** | `v1.0.5` | `5758` | `finance` |
| 57 | `dcrpulse` | **Decred Pulse** | `1.0.3` | `8735` | `finance` |
| 58 | `deepsea` | **DeepSea Dashboard** | `v2.0.4` | `5300` | `finance` |
| 59 | `docuseal` | **DocuSeal** | `3.4.2` | `8387` | `utilities, data` |
| 60 | `dojo` | **Dojo** | `1.30.0` | `3027` | `finance` |
| 61 | `domain-locker` | **Domain Locker** | `0.3.0` | `8839` | `network, security` |
| 62 | `donetick` | **Donetick** | `0.1.91` | `27781` | `utilities, data` |
| 63 | `downtify` | **Downtify** | `3.15.0` | `8789` | `media, music` |
| 64 | `dropgate-server` | **Dropgate Server** | `3.0.13` | `52443` | `utilities, data` |
| 65 | `dtan-server` | **DTAN Server** | `v0.2.0` | `8022` | `network` |
| 66 | `dumbpad` | **DumbPad** | `1.0.4` | `26406` | `utilities, data` |
| 67 | `ee-gateway` | **EE Gateway** | `0.6.5` | `26231` | `network` |
| 68 | `ekko-studio` | **Ekko Studio** | `0.8.40` | `6063` | `ai` |
| 69 | `electrumx` | **ElectrumX** | `1.0.1` | `23042` | `finance` |
| 70 | `element` | **Element** | `1.12.36` | `25597` | `social` |
| 71 | `elements` | **Elements Core** | `v0.0.3` | `3042` | `finance` |
| 72 | `enclosed` | **Enclosed** | `1.16.1` | `8788` | `utilities, data` |
| 73 | `endurain` | **Endurain** | `0.21.2` | `8865` | `social` |
| 74 | `ersatztv-legacy` | **ErsatzTV Legacy** | `26.15.0` | `8409` | `media` |
| 75 | `etherpad` | **Etherpad** | `3.3.25` | `9002` | `utilities, data` |
| 76 | `executor` | **Executor** | `v1.6.11` | `4788` | `development` |
| 77 | `fedimint-gateway` | **Fedimint Lightning Gateway** | `v0.13.1` | `21335` | `finance` |
| 78 | `fedimintd` | **Fedimint** | `v0.13.1` | `28099` | `finance` |
| 79 | `fizzy` | **Fizzy** | `5f45e54` | `8005` | `social` |
| 80 | `foldergram` | **Foldergram** | `1.4.2` | `4141` | `books, utilities, data` |
| 81 | `formicaio` | **Formicaio** | `0.3.0` | `52100` | `finance` |
| 82 | `freeport` | **Freeport** | `0.7.1` | `1988` | `network` |
| 83 | `frigate` | **Frigate** | `0.18.4` | `5004` | `automation` |
| 84 | `fulcrum` | **Fulcrum** | `1.0.2` | `2109` | `finance` |
| 85 | `fulcrum-bch` | **Fulcrum (BCH)** | `de5bab336c06fddf5c5a4acd71f303c865c46413` | `3024` | `finance` |
| 86 | `gitea-mirror` | **Gitea Mirror** | `3.75.0` | `4322` | `development` |
| 87 | `gitingest` | **Gitingest** | `0.3.1` | `8895` | `development` |
| 88 | `gitlab` | **GitLab** | `19.6.3` | `8929` | `development` |
| 89 | `glasshome` | **GlassHome** | `1.5.1` | `3123` | `automation` |
| 90 | `gobrrr-pool` | **Go Brrr Pool** | `1.2.4` | `21421` | `finance` |
| 91 | `gupt` | **Gupt** | `2026.11.23` | `8423` | `social` |
| 92 | `habitica` | **Habitica** | `5.53.1` | `3944` | `utilities, data` |
| 93 | `hashrate-autopilot` | **Hashrate Autopilot** | `1.18.4` | `3018` | `finance` |
| 94 | `helipad` | **Helipad** | `0.2.2` | `2112` | `finance` |
| 95 | `hermes-agent` | **Hermes Agent** | `v1.0.0-3` | `18790` | `ai` |
| 96 | `hermitstash` | **HermitStash** | `1.16.2` | `3081` | `utilities, data` |
| 97 | `hestiacp` | **Hestia Control Panel** | `1.8.0.0` | `9083` | `network, security` |
| 98 | `holesail-switchboard` | **Holesail Switchboard** | `v2.0.8` | `3160` | `network, security` |
| 99 | `home-assistant-fusion-ui` | **HA-Fusion** | `2024.10.1` | `5023` | `automation` |
| 100 | `homehub` | **HomeHub** | `0.7.0` | `5059` | `books, utilities, data` |
| 101 | `homey` | **Homey** | `13.6.0` | `4859` | `automation` |
| 102 | `hortusfox` | **HortusFox** | `6.4` | `8838` | `utilities, data` |
| 103 | `influxdb` | **InfluxDB** | `1.11.4` | `8888` | `development` |
| 104 | `influxdb2` | **InfluxDB 2** | `2.10.3` | `8886` | `development` |
| 105 | `invio` | **Invio** | `2.6.0` | `26954` | `finance` |
| 106 | `iobroker` | **ioBroker** | `12.0.0` | `8105` | `automation` |
| 107 | `ipfs-podcasting` | **IPFS Podcasting** | `0.6` | `23718` | `utilities, data` |
| 108 | `jam` | **Jam** | `v0.4.1-clientserver-v0.9.11` | `5002` | `finance` |
| 109 | `jotty` | **Jotty** | `1.30.0` | `8345` | `utilities, data` |
| 110 | `jupyterlab` | **JupyterLab** | `lab-4.6.7` | `8899` | `development` |
| 111 | `just-download` | **Just. Download.** | `v1.0.9` | `3684` | `media` |
| 112 | `kan` | **kan** | `0.9.0` | `8373` | `utilities, data` |
| 113 | `kitchenowl` | **KitchenOwl** | `0.9.1` | `8474` | `utilities, data` |
| 114 | `koel` | **Koel** | `10.0.0` | `8337` | `media, music` |
| 115 | `kokoro` | **Kokoro** | `0.10.0` | `8877` | `ai` |
| 116 | `komodo` | **Komodo** | `2.3.4` | `9120` | `development` |
| 117 | `krystal-bull` | **Krystal Bull** | `1.9.7` | `21774` | `finance` |
| 118 | `langflow` | **Langflow** | `1.14.0` | `8862` | `ai` |
| 119 | `lawallet-nwc` | **LaWallet NWC** | `2.11.0` | `2288` | `finance` |
| 120 | `lazylibrarian` | **LazyLibrarian** | `dea688c7` | `5299` | `media` |
| 121 | `leafwiki` | **LeafWiki** | `0.15.2` | `8066` | `books, utilities, data` |
| 122 | `librechat` | **LibreChat** | `0.8.7` | `7050` | `ai` |
| 123 | `libredb-studio` | **LibreDB Studio** | `1.3.0` | `8832` | `development` |
| 124 | `libreoffice` | **LibreOffice** | `25.8.7` | `5001` | `utilities, data` |
| 125 | `lightning` | **Lightning Node** | `v1.3.4` | `2101` | `finance` |
| 126 | `lightning-terminal` | **Lightning Terminal** | `0.17.11` | `3004` | `finance` |
| 127 | `lightningmate` | **Lightning Mate** | `0.9.1` | `3742` | `finance` |
| 128 | `lively` | **Lively** | `0.2.0` | `8401` | `utilities, data` |
| 129 | `ln-visualizer` | **LnVisualizer** | `0.0.28` | `5646` | `finance` |
| 130 | `lnbits` | **LNbits** | `1.7.1` | `3007` | `finance` |
| 131 | `lnbits-holesail-proxy` | **LNbits Holesail Proxy** | `v1.0.7` | `3107` | `finance` |
| 132 | `lndg` | **LNDg** | `v1.11.1` | `8889` | `finance` |
| 133 | `lnswitchboard` | **lnSwitchboard** | `0.3.2` | `22121` | `finance` |
| 134 | `localai` | **LocalAI** | `v5.2.0` | `8793` | `ai` |
| 135 | `lonestrike` | **LoneStrike** | `3.8.5` | `32226` | `finance` |
| 136 | `lunalytics` | **Lunalytics** | `0.10.23` | `8183` | `network` |
| 137 | `mailarchiver` | **Mail Archiver** | `2611.3` | `5006` | `utilities, data` |
| 138 | `mailflow` | **MailFlow** | `4.5.3` | `3395` | `network` |
| 139 | `mainsail` | **Mainsail** | `2.19.0` | `8070` | `utilities, data` |
| 140 | `manifold-fedimint-guardian` | **Manifold Fedimint Guardian** | `c113f71c1d5e63dc087545f574292cb8eefd7fae` | `8483` | `finance` |
| 141 | `mattermost` | **Mattermost** | `12.1.1` | `8765` | `social` |
| 142 | `maybe` | **Maybe** | `0.6.0` | `3063` | `finance` |
| 143 | `mazanoke` | **Mazanoke** | `1.1.7` | `3474` | `photography, utilities, data` |
| 144 | `meshchatx` | **MeshChatX** | `4.13.0` | `8985` | `social` |
| 145 | `miner-sentinel` | **MinerSentinel** | `v1.2.0` | `3082` | `finance` |
| 146 | `monetr` | **Monetr** | `1.22.4` | `8379` | `finance` |
| 147 | `morphos` | **Morphos server** | `0.6.0` | `3778` | `photography, utilities, data` |
| 148 | `murmur` | **Murmur** | `0.20.0` | `18793` | `ai` |
| 149 | `music-assistant` | **Music Assistant** | `2.10.16` | `8896` | `media, music` |
| 150 | `myspeed` | **MySpeed** | `1.0.9` | `5216` | `network` |
| 151 | `mytube` | **MyTube** | `1.11.31` | `5551` | `media` |
| 152 | `namecoin` | **Namecoin Core** | `32.1` | `18082` | `finance` |
| 153 | `namecoin-electrumx` | **Namecoin ElectrumX** | `1.16.0` | `18084` | `finance` |
| 154 | `neko` | **Neko** | `3.2.0` | `3880` | `network` |
| 155 | `netbird` | **NetBird** | `1.30.7-alpine` | `8479` | `network, security` |
| 156 | `networkingtoolbox` | **Networking Toolbox** | `1.6.0` | `3686` | `development` |
| 157 | `nginx-proxy-manager` | **Nginx Proxy Manager** | `2.17.1` | `4498` | `network, security` |
| 158 | `nostr-relay` | **Nostr Relay** | `v1.2.1` | `4848` | `social` |
| 159 | `nostr-vpn` | **Nostr VPN** | `v4.1.27` | `38180` | `network, security` |
| 160 | `nostrudel` | **noStrudel** | `1.1.0` | `3149` | `social` |
| 161 | `notediscovery` | **NoteDiscovery** | `0.36.5` | `8736` | `utilities, data` |
| 162 | `nutstash-wallet` | **Nutstash Wallet** | `0.1.10` | `4173` | `finance` |
| 163 | `obsidian` | **Obsidian** | `1.15.1` | `3435` | `utilities, data` |
| 164 | `octoprint` | **OctoPrint** | `2.0.2` | `5003` | `utilities, data` |
| 165 | `omada-controller` | **Omada Controller** | `2.11.9-alpine` | `8074` | `network` |
| 166 | `omnitools` | **OmniTools** | `0.7.0` | `22424` | `photography, utilities, data` |
| 167 | `oniondrop` | **OnionDrop** | `0.2.0` | `8397` | `utilities, data` |
| 168 | `onlyoffice-nextcloud` | **ONLYOFFICE Docs** | `1.0.4` | `3014` | `utilities, data` |
| 169 | `opencode` | **OpenCode** | `2.5.1` | `4096` | `ai` |
| 170 | `opengist` | **Opengist** | `1.16.0` | `6157` | `development` |
| 171 | `openhabittracker` | **OpenHabitTracker** | `1.2.7` | `8425` | `utilities, data` |
| 172 | `openhands` | **OpenHands** | `1.10.0` | `3993` | `ai` |
| 173 | `openreader` | **OpenReader** | `1.30.7-alpine` | `3391` | `ai` |
| 174 | `openresty-manager` | **OpenResty Manager** | `2.4.8` | `34567` | `network, security` |
| 175 | `openthread-border-router` | **OpenThread Border Router** | `0.5.0` | `7586` | `automation` |
| 176 | `ordinals` | **Ordinals** | `0.29.1` | `4000` | `finance` |
| 177 | `originless` | **Originless** | `0.1.0` | `3232` | `utilities, data` |
| 178 | `paperclip` | **Paperclip** | `2026.1106.0` | `8860` | `ai` |
| 179 | `papra` | **Papra** | `26.7.1` | `23892` | `utilities, data` |
| 180 | `passky-client` | **Passky Client** | `10.4.0` | `5052` | `utilities, data` |
| 181 | `passky-server` | **Passky Server** | `10.2.0` | `5050` | `utilities, data` |
| 182 | `pastefy` | **Pastefy** | `7.1.6` | `9900` | `development` |
| 183 | `pearcircle-seeder` | **PearCircle Seeder** | `1.1.4` | `8731` | `network` |
| 184 | `peerswap` | **PeerSwap** | `7.0.2` | `1984` | `finance` |
| 185 | `perplexica` | **Vane** | `v1.12.2` | `3444` | `ai` |
| 186 | `picoclaw` | **PicoClaw** | `v0.3.1-launcher` | `18800` | `ai` |
| 187 | `picsur` | **Picsur** | `0.5.6` | `8286` | `photography, utilities, data` |
| 188 | `plane` | **Plane** | `1.30.7-alpine` | `8762` | `utilities, data` |
| 189 | `pocketbase` | **PocketBase** | `0.40.6` | `5400` | `development` |
| 190 | `pogolo` | **pogolo** | `v1.x` | `5663` | `finance` |
| 191 | `portainer-business` | **Portainer Business** | `2.45.5` | `9015` | `development` |
| 192 | `poznote` | **Poznote** | `7.2.2` | `8389` | `utilities, data` |
| 193 | `public-pool` | **Public Pool** | `1.30.7-alpine` | `2019` | `finance` |
| 194 | `public-pool-web` | **Public Pool's Web** | `0.2.0` | `2021` | `finance` |
| 195 | `pyload-ng` | **pyload-ng** | `0.5.0` | `26317` | `utilities, data` |
| 196 | `readeck` | **Readeck** | `0.23.6` | `20887` | `books, utilities, data` |
| 197 | `readur` | **Readur** | `3.1.5` | `19289` | `photography, utilities, data` |
| 198 | `reitti` | **Reitti** | `5.13.4` | `20684` | `photography, utilities, data` |
| 199 | `remmina` | **Remmina** | `1.4.43` | `8764` | `network` |
| 200 | `restreamer` | **Restreamer** | `2.12.0` | `20264` | `utilities, data` |
| 201 | `ride-the-lightning` | **Ride The Lightning** | `v0.15.18` | `3001` | `finance` |
| 202 | `robosats` | **RoboSats** | `v0.8.9-alpha` | `12596` | `finance` |
| 203 | `rocketchat` | **Rocket.Chat** | `9.1.0` | `3112` | `social` |
| 204 | `romarr` | **ROMarr** | `1.24.5` | `6868` | `media` |
| 205 | `rotki` | **rotki** | `1.44.3` | `23617` | `finance` |
| 206 | `route96` | **Route96** | `0.8.1` | `25904` | `social` |
| 207 | `rustdesk-server` | **RustDesk Server** | `1.30.7-alpine` | `21080` | `network, security` |
| 208 | `rusty-kaspad` | **Rusty Kaspad** | `v0.4.1` | `4321` | `finance` |
| 209 | `saifa` | **Saifa** | `v1.3.2` | `9989` | `finance` |
| 210 | `satoshi-dashboard` | **Satoshi Dashboard** | `v1.1.0` | `8410` | `finance` |
| 211 | `satsale` | **SatSale** | `0.1.13` | `22702` | `finance` |
| 212 | `satsbook` | **Satsbook** | `2.1.0` | `3017` | `finance` |
| 213 | `satwatch` | **sat.watch** | `1.1.8` | `3883` | `finance` |
| 214 | `scanservjs` | **scanservjs** | `v3.3.0` | `2903` | `utilities, data` |
| 215 | `seafile` | **Seafile** | `14.0.9` | `8920` | `books, utilities, data` |
| 216 | `seedtool` | **Bitcoin Seed Tool** | `2.3.0` | `8147` | `finance` |
| 217 | `shopstr` | **Shopstr** | `0.7.5` | `30402` | `finance` |
| 218 | `skybro` | **SkyBro** | `1.6.2` | `7437` | `network` |
| 219 | `slink` | **Slink** | `1.14.7` | `8811` | `photography, utilities, data` |
| 220 | `snapdrop` | **Snapdrop** | `version-b8b78cc2` | `22763` | `utilities, data` |
| 221 | `snort` | **Snort** | `v0.5.6` | `52027` | `social` |
| 222 | `snowflake` | **Tor Snowflake Proxy** | `v1.6.0` | `3800` | `network, security` |
| 223 | `solidtime` | **Solidtime** | `0.24.0` | `8770` | `utilities, data` |
| 224 | `spacebot` | **Spacebot** | `v0.5.0` | `19898` | `ai` |
| 225 | `sparkkiosk` | **Sparkkiosk** | `v1.0.0` | `21214` | `finance` |
| 226 | `specter-desktop` | **Specter Desktop** | `2.4.0` | `25441` | `finance` |
| 227 | `sphinx-relay` | **Sphinx Relay** | `v2.5.2` | `3300` | `social` |
| 228 | `sportarr` | **Sportarr** | `4.1.13.1123` | `1867` | `media` |
| 229 | `sqlitebrowser` | **SQLite Browser** | `3.13.1` | `8887` | `development` |
| 230 | `squeaknode` | **Squeaknode** | `v0.3.4` | `12994` | `social` |
| 231 | `squeakroad` | **Squeak Road** | `v0.1.14` | `18200` | `finance` |
| 232 | `stash` | **Stash** | `1.0.1` | `5173` | `ai` |
| 233 | `strix` | **Strix** | `2.2.0` | `24438` | `automation` |
| 234 | `super-productivity` | **Super Productivity** | `20.3.2` | `8020` | `utilities, data` |
| 235 | `sure` | **Sure** | `2026.12.9` | `3064` | `finance` |
| 236 | `suredbits-wallet` | **Suredbits Wallet** | `1.9.7` | `3020` | `finance` |
| 237 | `sv2-ui` | **Stratum V2 UI** | `v0.8.2` | `8077` | `finance` |
| 238 | `swingmusic` | **Swing Music** | `v3.0.0` | `1970` | `media, music` |
| 239 | `synapse` | **Synapse** | `v1.167.0` | `20060` | `social` |
| 240 | `syslog-ng` | **Syslog-ng** | `0.17.1` | `5142` | `network` |
| 241 | `tdex` | **TDEX Provider** | `2.6.4-alpine` | `9094` | `finance` |
| 242 | `technitium-dns` | **Technitium DNS Server** | `15.6.2` | `5380` | `network, security` |
| 243 | `tela` | **tela** | `0.12.2` | `8780` | `utilities, data` |
| 244 | `telegrapho` | **Telegrapho** | `1.0.1` | `3712` | `network` |
| 245 | `termix` | **Termix** | `2.9.2` | `6444` | `development` |
| 246 | `thinkdashboard` | **ThinkDashboard** | `v0.7.6` | `8229` | `utilities, data` |
| 247 | `threema` | **Threema Web** | `2.6.5` | `8855` | `utilities, data` |
| 248 | `thunderhub` | **ThunderHub** | `0.19.1` | `24188` | `finance` |
| 249 | `titra` | **Titra** | `1.2.1` | `3471` | `utilities, data` |
| 250 | `torbrowser` | **Tor Browser** | `15.0.17` | `5832` | `network` |
| 251 | `torq` | **Torq** | `2.2.9` | `7028` | `finance` |
| 252 | `toshi-moto` | **Toshi Moto** | `1.37.3` | `8021` | `finance` |
| 253 | `transmute` | **Transmute** | `2.3.0` | `3313` | `utilities, data` |
| 254 | `trip` | **Trip** | `1.50.1` | `8980` | `utilities, data` |
| 255 | `tududi` | **Tududi** | `2.1.6` | `3382` | `utilities, data` |
| 256 | `tunnelsats` | **TunnelSats** | `3.6.5` | `9739` | `finance` |
| 257 | `twenty` | **Twenty** | `2.71.0` | `2020` | `utilities, data` |
| 258 | `urbit` | **Urbit** | `v4.6` | `21955` | `network` |
| 259 | `urbit-bitcoin-connector` | **Urbit Bitcoin Connector** | `latest` | `9090` | `finance` |
| 260 | `usocial` | **usocial** | `v0.1.5-buster` | `8448` | `social` |
| 261 | `valorgrid` | **ValorGrid** | `3.36.4` | `1325` | `finance` |
| 262 | `vert` | **VERT** | `9d2c9d8` | `3884` | `utilities, data` |
| 263 | `wanderer` | **Wanderer** | `0.21.2` | `3111` | `utilities, data` |
| 264 | `wavelog` | **Wavelog** | `3.2.6` | `22784` | `social` |
| 265 | `wazuh` | **Wazuh** | `4.14.11` | `8402` | `network, security` |
| 266 | `wealthfolio` | **Wealthfolio** | `3.13.1` | `19334` | `finance` |
| 267 | `webcheck` | **WebCheck** | `2.4.0` | `3093` | `network, security` |
| 268 | `wger` | **wger** | `1.30.7-alpine` | `8450` | `utilities, data` |
| 269 | `wingfit` | **Wingfit** | `5.3.1` | `8950` | `utilities, data` |
| 270 | `woofbot` | **WoofBot (without Lightning)** | `0.9.8` | `22182` | `finance` |
| 271 | `woofbot-lnd` | **WoofBot (LND)** | `v0.9.8` | `21412` | `finance` |
| 272 | `yamtrack` | **Yamtrack** | `0.26.3` | `8742` | `media` |
| 273 | `yucca` | **Yucca** | `0.13.4` | `9910` | `automation` |
| 274 | `yuvomi` | **Yuvomi** | `2.99.0` | `26765` | `utilities, data` |
| 275 | `zabbix` | **Zabbix** | `8.0.0` | `10052` | `network, security` |
| 276 | `zen` | **Zen** | `2.0.0` | `8894` | `utilities, data` |
| 277 | `zennotes` | **ZenNotes** | `2.97.0` | `7879` | `utilities, data` |
| 278 | `ziit` | **Ziit** | `1.3.5` | `3029` | `development` |
| 279 | `zoraxy` | **Zoraxy** | `3.3.5` | `8400` | `network, security` |

## License & Third-Party Notices

- **Original code & tooling**: All scripts under `scripts/`, test suites under `scripts/__tests__/` and `apps/__tests__/`, GitHub Actions workflows, and repository documentation are licensed under the [MIT License](./LICENSE).
- **Third-party packages & assets (`apps/`)**: Generated app definitions, auxiliary files under `apps/*/data/`, descriptions, logos, and referenced container images originate from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps), [`getumbrel/umbrel-apps-gallery`](https://github.com/getumbrel/umbrel-apps-gallery), and their respective upstream projects. They are **not relicensed under MIT** and remain subject to their original authors' copyrights, trademarks, and licenses. See [`NOTICE`](./NOTICE) for full details and removal requests.
- **No affiliation**: This is an independent community project and is not affiliated with Umbrel Inc. or Runtipi.
