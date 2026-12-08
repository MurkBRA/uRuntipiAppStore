# uRuntipiAppStore — UmbrelOS App Store Port for Runtipi

Automated, tested port of **272** non-duplicate apps from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps) to the [Runtipi](https://runtipi.io) App Store format (`schema_version: 2` YAML + Dynamic Compose JSON v2).

- **Architecture & Engineering Plan**: [`PLANO_PORT_UMBREL_RUNTIPI.md`](./PLANO_PORT_UMBREL_RUNTIPI.md)
- **Official Runtipi & Disabled Apps Blacklist**: [`blacklist.json`](./blacklist.json)
- **License & Third-Party Scope**: [`LICENSE`](./LICENSE) (MIT for original tooling) · [`NOTICE`](./NOTICE) (Third-party rights & attribution)

## Summary Statistics

- **Ported Active Apps**: **272**
- **Blacklisted Duplicates / Disabled Apps**: **163**

## Ported Apps Catalog (272 Apps)

| # | App ID | Name | Version | Port | Categories |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `adventurelog` | **AdventureLog** | `v0.14.0` | `19442` | `utilities, data` |
| 2 | `agent-zero` | **Agent Zero** | `v2.16` | `3015` | `ai` |
| 3 | `agora` | **Agora** | `1.30.7-alpine` | `12080` | `utilities, data` |
| 4 | `airtrail` | **AirTrail** | `3.14.0` | `3256` | `utilities, data` |
| 5 | `akaunting` | **Akaunting** | `3.3.1` | `8773` | `finance` |
| 6 | `albyhub` | **Alby Hub ✨** | `1.24.8` | `59000` | `finance` |
| 7 | `am-i-exposed` | **am-i.exposed** | `0.44.0` | `4080` | `finance` |
| 8 | `anything-llm` | **AnythingLLM** | `1.20.0` | `3031` | `ai` |
| 9 | `appsmith` | **Appsmith** | `v2.7.3` | `25946` | `development` |
| 10 | `appwrite` | **Appwrite** | `1.30.8-alpine` | `8197` | `development` |
| 11 | `arcane` | **Arcane** | `v2.17.3` | `3552` | `development` |
| 12 | `auralog` | **AuraLog** | `1.1.3` | `3850` | `ai` |
| 13 | `bark-wallet` | **Bark Wallet** | `0.12.0` | `4004` | `finance` |
| 14 | `based-pool-dashboard` | **BASED Pool Dashboard** | `1.2.1` | `6780` | `finance` |
| 15 | `bassin` | **Bassin** | `0a40605` | `5008` | `finance` |
| 16 | `bch-explorer` | **BCH Explorer** | `a882733329df5bd80b5db9708b445c17de9925c5` | `3019` | `finance` |
| 17 | `bentopdf` | **BentoPDF** | `2.8.12` | `8730` | `photography, utilities, data` |
| 18 | `bffless` | **BFFless** | `umbrel` | `5537` | `development` |
| 19 | `bisq2-node` | **Bisq 2 Node** | `2.1.16.0` | `8390` | `finance` |
| 20 | `bitaxe-sentry` | **Bitaxe Sentry** | `v0.8.0` | `7070` | `finance` |
| 21 | `bitbalance` | **bitBalance** | `1.0.18` | `3710` | `finance` |
| 22 | `bitboard` | **bitBoard** | `1.0.2` | `3711` | `finance` |
| 23 | `bitcoin-cash-node` | **Bitcoin Cash Node** | `65a3ba959034ed9d0aa9d68dcbbb461fda785bd4` | `3330` | `finance` |
| 24 | `bitcoin-knots` | **Bitcoin Knots** | `1.2.13` | `2105` | `finance` |
| 25 | `bitcoin-regtest-dashboard` | **Bitcoin Regtest Dashboard** | `1.1.0` | `3022` | `finance` |
| 26 | `bitfeed` | **Bitfeed** | `v2.3.4` | `8314` | `finance` |
| 27 | `bitwatch` | **Bitwatch** | `1.8.0` | `3117` | `finance` |
| 28 | `bleskomat-server` | **Bleskomat Server** | `1.3.4` | `25049` | `finance` |
| 29 | `blinko` | **Blinko** | `1.8.9` | `20146` | `utilities, data` |
| 30 | `blockstream-blind-oracle` | **Blockstream Blind Oracle** | `v0.0.36` | `3344` | `finance` |
| 31 | `bloglite` | **bloglite** | `3.1.0` | `8232` | `social` |
| 32 | `bluewallet` | **BlueWallet Lightning** | `v1.4.1` | `3008` | `finance` |
| 33 | `bolt12-pay` | **BOLT12 Pay** | `0.4.2` | `8367` | `finance` |
| 34 | `booklore` | **BookLore** | `v2.4.0` | `6060` | `books, utilities, data` |
| 35 | `btc-rpc-explorer` | **BTC RPC Explorer** | `3.5.1` | `3002` | `finance` |
| 36 | `btcpay-server` | **BTCPay Server** | `2.4.7` | `3003` | `finance` |
| 37 | `btctracker` | **BTC Tracker** | `0.8.0` | `3947` | `finance` |
| 38 | `buzz` | **Buzz Relay** | `1.1.0` | `3025` | `social` |
| 39 | `calibre-web-automated` | **Calibre-Web Automated** | `v4.0.8` | `24060` | `books, utilities, data` |
| 40 | `campfire` | **Campfire** | `1.6.0` | `8004` | `social` |
| 41 | `canary` | **Canary Wallet** | `1.7.3` | `3005` | `finance` |
| 42 | `cashu-me` | **Cashu.me Wallet** | `0.1.1` | `3194` | `finance` |
| 43 | `chainforensics` | **ChainForensics** | `1.2.0` | `3016` | `finance` |
| 44 | `chantools` | **chantools CLI** | `v0.14.1-umbrel` | `7682` | `finance` |
| 45 | `circuitbreaker` | **Circuit Breaker** | `v0.5.1` | `9235` | `finance` |
| 46 | `cobalt` | **cobalt** | `11.7.1` | `9009` | `media, music` |
| 47 | `convertx` | **ConvertX** | `0.20.0` | `8386` | `utilities, data` |
| 48 | `copyparty` | **copyparty** | `1.20.28` | `3923` | `books, utilities, data` |
| 49 | `core-lightning` | **Core Lightning** | `26.09` | `2103` | `finance` |
| 50 | `core-lightning-rtl` | **Ride The Lightning (Core Lightning)** | `v0.15.18` | `3100` | `finance` |
| 51 | `cryptgeon` | **Cryptgeon** | `2.9.3` | `8760` | `utilities, data` |
| 52 | `datum` | **DATUM** | `v0.5.1` | `21000` | `finance` |
| 53 | `dcrdex` | **Bison Wallet** | `v1.0.5` | `5758` | `finance` |
| 54 | `dcrpulse` | **Decred Pulse** | `1.0.3` | `8735` | `finance` |
| 55 | `deepsea` | **DeepSea Dashboard** | `v2.0.4` | `5300` | `finance` |
| 56 | `docuseal` | **DocuSeal** | `3.4.1` | `8387` | `utilities, data` |
| 57 | `dojo` | **Dojo** | `1.29.3` | `3027` | `finance` |
| 58 | `domain-locker` | **Domain Locker** | `0.3.0` | `8839` | `network, security` |
| 59 | `donetick` | **Donetick** | `0.1.91` | `27781` | `utilities, data` |
| 60 | `downtify` | **Downtify** | `3.15.0` | `8789` | `media, music` |
| 61 | `dropgate-server` | **Dropgate Server** | `3.0.13` | `52443` | `utilities, data` |
| 62 | `dtan-server` | **DTAN Server** | `v0.2.0` | `8022` | `network` |
| 63 | `dumbpad` | **DumbPad** | `1.0.4` | `26406` | `utilities, data` |
| 64 | `ee-gateway` | **EE Gateway** | `0.6.5` | `26231` | `network` |
| 65 | `ekko-studio` | **Ekko Studio** | `0.8.33` | `6063` | `ai` |
| 66 | `electrumx` | **ElectrumX** | `1.0.1` | `23042` | `finance` |
| 67 | `element` | **Element** | `1.12.36` | `25597` | `social` |
| 68 | `elements` | **Elements Core** | `v0.0.3` | `3042` | `finance` |
| 69 | `enclosed` | **Enclosed** | `1.16.1` | `8788` | `utilities, data` |
| 70 | `endurain` | **Endurain** | `0.21.2` | `8865` | `social` |
| 71 | `ersatztv-legacy` | **ErsatzTV Legacy** | `26.14.0` | `8409` | `media` |
| 72 | `etherpad` | **Etherpad** | `3.3.22` | `9002` | `utilities, data` |
| 73 | `executor` | **Executor** | `1.6.11` | `4788` | `development` |
| 74 | `fedimint-gateway` | **Fedimint Lightning Gateway** | `v0.13.1` | `21335` | `finance` |
| 75 | `fedimintd` | **Fedimint** | `v0.13.1` | `28099` | `finance` |
| 76 | `fizzy` | **Fizzy** | `5f45e54` | `8005` | `social` |
| 77 | `foldergram` | **Foldergram** | `1.4.2` | `4141` | `books, utilities, data` |
| 78 | `formicaio` | **Formicaio** | `0.3.0` | `52100` | `finance` |
| 79 | `freeport` | **Freeport** | `0.7.1` | `1988` | `network` |
| 80 | `frigate` | **Frigate** | `0.18.3` | `5004` | `automation` |
| 81 | `fulcrum` | **Fulcrum** | `1.0.2` | `2109` | `finance` |
| 82 | `fulcrum-bch` | **Fulcrum (BCH)** | `56c54ace144de796cbd095f857ed9f051ea4d18b` | `3024` | `finance` |
| 83 | `gitea-mirror` | **Gitea Mirror** | `3.62.2` | `4322` | `development` |
| 84 | `gitingest` | **Gitingest** | `0.3.1` | `8895` | `development` |
| 85 | `gitlab` | **GitLab** | `19.6.2` | `8929` | `development` |
| 86 | `glasshome` | **GlassHome** | `1.5.1` | `3123` | `automation` |
| 87 | `gobrrr-pool` | **Go Brrr Pool** | `1.2.4` | `21421` | `finance` |
| 88 | `gupt` | **Gupt** | `2026.11.23` | `8423` | `social` |
| 89 | `habitica` | **Habitica** | `5.53.1` | `3944` | `utilities, data` |
| 90 | `hashrate-autopilot` | **Hashrate Autopilot** | `1.18.4` | `3018` | `finance` |
| 91 | `helipad` | **Helipad** | `0.2.2` | `2112` | `finance` |
| 92 | `hermes-agent` | **Hermes Agent** | `0.23.6` | `18790` | `ai` |
| 93 | `hermitstash` | **HermitStash** | `1.16.2` | `3081` | `utilities, data` |
| 94 | `hestiacp` | **Hestia Control Panel** | `1.8.0.0` | `9083` | `network, security` |
| 95 | `holesail-switchboard` | **Holesail Switchboard** | `v2.0.8` | `3160` | `network, security` |
| 96 | `home-assistant-fusion-ui` | **HA-Fusion** | `2024.10.1` | `5023` | `automation` |
| 97 | `homehub` | **HomeHub** | `0.7.0` | `5059` | `books, utilities, data` |
| 98 | `homey` | **Homey** | `13.5.5` | `4859` | `automation` |
| 99 | `hortusfox` | **HortusFox** | `6.4` | `8838` | `utilities, data` |
| 100 | `influxdb` | **InfluxDB** | `1.11.4` | `8888` | `development` |
| 101 | `influxdb2` | **InfluxDB 2** | `2.10.1` | `8886` | `development` |
| 102 | `invio` | **Invio** | `2.6.0` | `26954` | `finance` |
| 103 | `iobroker` | **ioBroker** | `12.0.0` | `8105` | `automation` |
| 104 | `ipfs-podcasting` | **IPFS Podcasting** | `0.6` | `23718` | `utilities, data` |
| 105 | `jam` | **Jam** | `v0.4.1-clientserver-v0.9.11` | `5002` | `finance` |
| 106 | `jotty` | **Jotty** | `1.30.0` | `8345` | `utilities, data` |
| 107 | `jupyterlab` | **JupyterLab** | `lab-4.6.6` | `8899` | `development` |
| 108 | `just-download` | **Just. Download.** | `v1.0.9` | `3684` | `media` |
| 109 | `kan` | **kan** | `0.8.0` | `8373` | `utilities, data` |
| 110 | `kitchenowl` | **KitchenOwl** | `0.9.1` | `8474` | `utilities, data` |
| 111 | `kokoro` | **Kokoro** | `0.10.0` | `8877` | `ai` |
| 112 | `komodo` | **Komodo** | `2.3.4` | `9120` | `development` |
| 113 | `krystal-bull` | **Krystal Bull** | `1.9.7` | `21774` | `finance` |
| 114 | `langflow` | **Langflow** | `1.13.5` | `8862` | `ai` |
| 115 | `lawallet-nwc` | **LaWallet NWC** | `2.11.0` | `2288` | `finance` |
| 116 | `lazylibrarian` | **LazyLibrarian** | `dea688c7` | `5299` | `media` |
| 117 | `leafwiki` | **LeafWiki** | `0.15.1` | `8066` | `books, utilities, data` |
| 118 | `librechat` | **LibreChat** | `0.8.7` | `7050` | `ai` |
| 119 | `libredb-studio` | **LibreDB Studio** | `1.3.0` | `8832` | `development` |
| 120 | `libreoffice` | **LibreOffice** | `25.8.7` | `5001` | `utilities, data` |
| 121 | `lightning` | **Lightning Node** | `v1.3.3` | `2101` | `finance` |
| 122 | `lightning-terminal` | **Lightning Terminal** | `0.17.11` | `3004` | `finance` |
| 123 | `lightningmate` | **Lightning Mate** | `0.9.1` | `3742` | `finance` |
| 124 | `lively` | **Lively** | `0.2.0` | `8401` | `utilities, data` |
| 125 | `ln-visualizer` | **LnVisualizer** | `0.0.28` | `5646` | `finance` |
| 126 | `lnbits` | **LNbits** | `1.7.1` | `3007` | `finance` |
| 127 | `lnbits-holesail-proxy` | **LNbits Holesail Proxy** | `v1.0.7` | `3107` | `finance` |
| 128 | `lndg` | **LNDg** | `v1.11.1` | `8889` | `finance` |
| 129 | `lnswitchboard` | **lnSwitchboard** | `0.3.2` | `22121` | `finance` |
| 130 | `localai` | **LocalAI** | `v5.1.1` | `8793` | `ai` |
| 131 | `lonestrike` | **LoneStrike** | `3.7.6` | `32226` | `finance` |
| 132 | `lunalytics` | **Lunalytics** | `0.10.23` | `8183` | `network` |
| 133 | `mailarchiver` | **Mail Archiver** | `2611.3` | `5006` | `utilities, data` |
| 134 | `mailflow` | **MailFlow** | `4.5.2` | `3395` | `network` |
| 135 | `mainsail` | **Mainsail** | `2.19.0` | `8070` | `utilities, data` |
| 136 | `manifold-fedimint-guardian` | **Manifold Fedimint Guardian** | `cce6c56bb9cbf6d3dfa082b3f6be278ea9cf59e0` | `8483` | `finance` |
| 137 | `mattermost` | **Mattermost** | `12.1.1` | `8765` | `social` |
| 138 | `maybe` | **Maybe** | `0.6.0` | `3063` | `finance` |
| 139 | `mazanoke` | **Mazanoke** | `1.1.7` | `3474` | `photography, utilities, data` |
| 140 | `meshchatx` | **MeshChatX** | `4.12.2` | `8985` | `social` |
| 141 | `miner-sentinel` | **MinerSentinel** | `v1.2.0` | `3082` | `finance` |
| 142 | `monetr` | **Monetr** | `1.22.3` | `8379` | `finance` |
| 143 | `morphos` | **Morphos server** | `0.6.0` | `3778` | `photography, utilities, data` |
| 144 | `murmur` | **Murmur** | `0.17.0` | `18793` | `ai` |
| 145 | `music-assistant` | **Music Assistant** | `2.10.15` | `8896` | `media, music` |
| 146 | `myspeed` | **MySpeed** | `1.0.9` | `5216` | `network` |
| 147 | `mytube` | **MyTube** | `1.11.29` | `5551` | `media` |
| 148 | `namecoin` | **Namecoin Core** | `32.1` | `18082` | `finance` |
| 149 | `namecoin-electrumx` | **Namecoin ElectrumX** | `1.16.0` | `18084` | `finance` |
| 150 | `neko` | **Neko** | `3.2.0` | `3880` | `network` |
| 151 | `netbird` | **NetBird** | `1.30.7-alpine` | `8479` | `network, security` |
| 152 | `networkingtoolbox` | **Networking Toolbox** | `1.6.0` | `3686` | `development` |
| 153 | `nginx-proxy-manager` | **Nginx Proxy Manager** | `2.17.1` | `4498` | `network, security` |
| 154 | `nostr-relay` | **Nostr Relay** | `v1.2.1` | `4848` | `social` |
| 155 | `nostr-vpn` | **Nostr VPN** | `v4.1.24` | `38180` | `network, security` |
| 156 | `nostrudel` | **noStrudel** | `1.1.0` | `3149` | `social` |
| 157 | `notediscovery` | **NoteDiscovery** | `0.36.2` | `8736` | `utilities, data` |
| 158 | `nutstash-wallet` | **Nutstash Wallet** | `0.1.10` | `4173` | `finance` |
| 159 | `obsidian` | **Obsidian** | `1.15.1` | `3435` | `utilities, data` |
| 160 | `octoprint` | **OctoPrint** | `2.0.2` | `5003` | `utilities, data` |
| 161 | `omada-controller` | **Omada Controller** | `2.11.9-alpine` | `8074` | `network` |
| 162 | `omnitools` | **OmniTools** | `0.7.0` | `22424` | `photography, utilities, data` |
| 163 | `onlyoffice-nextcloud` | **ONLYOFFICE Docs** | `1.0.4` | `3014` | `utilities, data` |
| 164 | `opencode` | **OpenCode** | `2.4.4` | `4096` | `ai` |
| 165 | `opengist` | **Opengist** | `1.16.0` | `6157` | `development` |
| 166 | `openhabittracker` | **OpenHabitTracker** | `1.2.6` | `8425` | `utilities, data` |
| 167 | `openhands` | **OpenHands** | `1.10.0` | `3993` | `ai` |
| 168 | `openreader` | **OpenReader** | `1.30.7-alpine` | `3391` | `ai` |
| 169 | `openresty-manager` | **OpenResty Manager** | `2.4.8` | `34567` | `network, security` |
| 170 | `openthread-border-router` | **OpenThread Border Router** | `0.5.0` | `7586` | `automation` |
| 171 | `ordinals` | **Ordinals** | `0.29.1` | `4000` | `finance` |
| 172 | `originless` | **Originless** | `0.1.0` | `3232` | `utilities, data` |
| 173 | `paperclip` | **Paperclip** | `2026.1106.0` | `8860` | `ai` |
| 174 | `papra` | **Papra** | `26.7.1` | `23892` | `utilities, data` |
| 175 | `passky-client` | **Passky Client** | `8.1.1` | `5052` | `utilities, data` |
| 176 | `passky-server` | **Passky Server** | `10.1.0` | `5050` | `utilities, data` |
| 177 | `pastefy` | **Pastefy** | `7.1.6` | `9900` | `development` |
| 178 | `pearcircle-seeder` | **PearCircle Seeder** | `1.1.4` | `8731` | `network` |
| 179 | `peerswap` | **PeerSwap** | `7.0.2` | `1984` | `finance` |
| 180 | `perplexica` | **Vane** | `v1.12.2` | `3444` | `ai` |
| 181 | `picoclaw` | **PicoClaw** | `v0.3.1-launcher` | `18800` | `ai` |
| 182 | `picsur` | **Picsur** | `0.5.6` | `8286` | `photography, utilities, data` |
| 183 | `plane` | **Plane** | `1.30.7-alpine` | `8762` | `utilities, data` |
| 184 | `pocketbase` | **PocketBase** | `0.40.6` | `5400` | `development` |
| 185 | `pogolo` | **pogolo** | `v1.x` | `5663` | `finance` |
| 186 | `portainer-business` | **Portainer Business** | `2.45.4` | `9015` | `development` |
| 187 | `poznote` | **Poznote** | `7.1.0` | `8389` | `utilities, data` |
| 188 | `public-pool` | **Public Pool** | `1.30.7-alpine` | `2019` | `finance` |
| 189 | `public-pool-web` | **Public Pool's Web** | `0.2.0` | `2021` | `finance` |
| 190 | `pyload-ng` | **pyload-ng** | `0.5.0` | `26317` | `utilities, data` |
| 191 | `readeck` | **Readeck** | `0.23.6` | `20887` | `books, utilities, data` |
| 192 | `readur` | **Readur** | `3.1.5` | `19289` | `photography, utilities, data` |
| 193 | `reitti` | **Reitti** | `5.13.3` | `20684` | `photography, utilities, data` |
| 194 | `remmina` | **Remmina** | `1.4.43` | `8764` | `network` |
| 195 | `restreamer` | **Restreamer** | `2.12.0` | `20264` | `utilities, data` |
| 196 | `ride-the-lightning` | **Ride The Lightning** | `v0.15.18` | `3001` | `finance` |
| 197 | `robosats` | **RoboSats** | `v0.8.8-alpha` | `12596` | `finance` |
| 198 | `rocketchat` | **Rocket.Chat** | `9.1.0` | `3112` | `social` |
| 199 | `romarr` | **ROMarr** | `1.24.0` | `6868` | `media` |
| 200 | `rotki` | **rotki** | `1.44.3` | `23617` | `finance` |
| 201 | `route96` | **Route96** | `0.8.1` | `25904` | `social` |
| 202 | `rustdesk-server` | **RustDesk Server** | `1.30.7-alpine` | `21080` | `network, security` |
| 203 | `rusty-kaspad` | **Rusty Kaspad** | `v0.4.1` | `4321` | `finance` |
| 204 | `saifa` | **Saifa** | `v1.3.2` | `9989` | `finance` |
| 205 | `satoshi-dashboard` | **Satoshi Dashboard** | `v1.1.0` | `8410` | `finance` |
| 206 | `satsale` | **SatSale** | `0.1.13` | `22702` | `finance` |
| 207 | `satsbook` | **Satsbook** | `2.1.0` | `3017` | `finance` |
| 208 | `satwatch` | **sat.watch** | `1.1.8` | `3883` | `finance` |
| 209 | `scanservjs` | **scanservjs** | `v3.3.0` | `2903` | `utilities, data` |
| 210 | `seafile` | **Seafile** | `14.0.9` | `8920` | `books, utilities, data` |
| 211 | `seedtool` | **Bitcoin Seed Tool** | `2.3.0` | `8147` | `finance` |
| 212 | `shopstr` | **Shopstr** | `0.7.5` | `30402` | `finance` |
| 213 | `skybro` | **SkyBro** | `1.6.2` | `7437` | `network` |
| 214 | `slink` | **Slink** | `1.14.6` | `8811` | `photography, utilities, data` |
| 215 | `snapdrop` | **Snapdrop** | `version-b8b78cc2` | `22763` | `utilities, data` |
| 216 | `snort` | **Snort** | `v0.5.6` | `52027` | `social` |
| 217 | `snowflake` | **Tor Snowflake Proxy** | `v1.6.0` | `3800` | `network, security` |
| 218 | `solidtime` | **Solidtime** | `0.23.0` | `8770` | `utilities, data` |
| 219 | `spacebot` | **Spacebot** | `v0.5.0` | `19898` | `ai` |
| 220 | `sparkkiosk` | **Sparkkiosk** | `v1.0.0` | `21214` | `finance` |
| 221 | `specter-desktop` | **Specter Desktop** | `2.4.0` | `25441` | `finance` |
| 222 | `sphinx-relay` | **Sphinx Relay** | `v2.5.2` | `3300` | `social` |
| 223 | `sportarr` | **Sportarr** | `4.1.13.1123` | `1867` | `media` |
| 224 | `sqlitebrowser` | **SQLite Browser** | `3.13.1` | `8887` | `development` |
| 225 | `squeaknode` | **Squeaknode** | `v0.3.4` | `12994` | `social` |
| 226 | `squeakroad` | **Squeak Road** | `v0.1.14` | `18200` | `finance` |
| 227 | `stash` | **Stash** | `1.0.1` | `5173` | `ai` |
| 228 | `strix` | **Strix** | `2.2.0` | `24438` | `automation` |
| 229 | `super-productivity` | **Super Productivity** | `20.2.0` | `8020` | `utilities, data` |
| 230 | `sure` | **Sure** | `2026.11.30` | `3064` | `finance` |
| 231 | `suredbits-wallet` | **Suredbits Wallet** | `1.9.7` | `3020` | `finance` |
| 232 | `sv2-ui` | **Stratum V2 UI** | `v0.8.2` | `8077` | `finance` |
| 233 | `swingmusic` | **Swing Music** | `v3.0.0` | `1970` | `media, music` |
| 234 | `synapse` | **Synapse** | `1.166.0` | `20060` | `social` |
| 235 | `syslog-ng` | **Syslog-ng** | `0.17.1` | `5142` | `network` |
| 236 | `tdex` | **TDEX Provider** | `2.6.4-alpine` | `9094` | `finance` |
| 237 | `technitium-dns` | **Technitium DNS Server** | `15.6.2` | `5380` | `network, security` |
| 238 | `tela` | **tela** | `0.12.2` | `8780` | `utilities, data` |
| 239 | `telegrapho` | **Telegrapho** | `1.0.1` | `3712` | `network` |
| 240 | `termix` | **Termix** | `2.9.2` | `6444` | `development` |
| 241 | `thinkdashboard` | **ThinkDashboard** | `v0.7.6` | `8229` | `utilities, data` |
| 242 | `threema` | **Threema Web** | `2.6.5` | `8855` | `utilities, data` |
| 243 | `thunderhub` | **ThunderHub** | `0.19.1` | `24188` | `finance` |
| 244 | `titra` | **Titra** | `1.2.1` | `3471` | `utilities, data` |
| 245 | `torbrowser` | **Tor Browser** | `15.0.17` | `5832` | `network` |
| 246 | `torq` | **Torq** | `2.2.9` | `7028` | `finance` |
| 247 | `toshi-moto` | **Toshi Moto** | `1.37.3` | `8021` | `finance` |
| 248 | `transmute` | **Transmute** | `2.2.0` | `3313` | `utilities, data` |
| 249 | `trip` | **Trip** | `1.50.1` | `8980` | `utilities, data` |
| 250 | `tunnelsats` | **TunnelSats** | `3.6.5` | `9739` | `finance` |
| 251 | `twenty` | **Twenty** | `2.71.0` | `2020` | `utilities, data` |
| 252 | `urbit` | **Urbit** | `v4.6` | `21955` | `network` |
| 253 | `urbit-bitcoin-connector` | **Urbit Bitcoin Connector** | `latest` | `9090` | `finance` |
| 254 | `usocial` | **usocial** | `v0.1.5-buster` | `8448` | `social` |
| 255 | `valorgrid` | **ValorGrid** | `3.36.4` | `1325` | `finance` |
| 256 | `vert` | **VERT** | `9d2c9d8` | `3884` | `utilities, data` |
| 257 | `wanderer` | **Wanderer** | `0.21.2` | `3111` | `utilities, data` |
| 258 | `wavelog` | **Wavelog** | `3.2.5` | `22784` | `social` |
| 259 | `wazuh` | **Wazuh** | `4.14.11` | `8402` | `network, security` |
| 260 | `wealthfolio` | **Wealthfolio** | `3.13.1` | `19334` | `finance` |
| 261 | `webcheck` | **WebCheck** | `2.4.0` | `3093` | `network, security` |
| 262 | `wger` | **wger** | `1.30.7-alpine` | `8450` | `utilities, data` |
| 263 | `wingfit` | **Wingfit** | `5.3.1` | `8950` | `utilities, data` |
| 264 | `woofbot` | **WoofBot (without Lightning)** | `0.9.8` | `22182` | `finance` |
| 265 | `woofbot-lnd` | **WoofBot (LND)** | `v0.9.8` | `21412` | `finance` |
| 266 | `yamtrack` | **Yamtrack** | `0.26.3` | `8742` | `media` |
| 267 | `yucca` | **Yucca** | `0.13.4` | `9910` | `automation` |
| 268 | `yuvomi` | **Yuvomi** | `2.98.0` | `26765` | `utilities, data` |
| 269 | `zabbix` | **Zabbix** | `8.0.0` | `10052` | `network, security` |
| 270 | `zen` | **Zen** | `2.0.0` | `8894` | `utilities, data` |
| 271 | `ziit` | **Ziit** | `1.3.4` | `3029` | `development` |
| 272 | `zoraxy` | **Zoraxy** | `3.3.5` | `8400` | `network, security` |

## License & Third-Party Notices

- **Original code & tooling**: All scripts under `scripts/`, test suites under `scripts/__tests__/` and `apps/__tests__/`, GitHub Actions workflows, and repository documentation are licensed under the [MIT License](./LICENSE).
- **Third-party packages & assets (`apps/`)**: Generated app definitions, auxiliary files under `apps/*/data/`, descriptions, logos, and referenced container images originate from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps), [`getumbrel/umbrel-apps-gallery`](https://github.com/getumbrel/umbrel-apps-gallery), and their respective upstream projects. They are **not relicensed under MIT** and remain subject to their original authors' copyrights, trademarks, and licenses. See [`NOTICE`](./NOTICE) for full details and removal requests.
- **No affiliation**: This is an independent community project and is not affiliated with Umbrel Inc. or Runtipi.
