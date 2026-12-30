# uRuntipiAppStore — UmbrelOS App Store Port for Runtipi

Automated, tested port of **298** non-duplicate apps from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps) to the [Runtipi](https://runtipi.io) App Store format (`schema_version: 2` YAML + Dynamic Compose JSON v2).

- **Architecture & Engineering Plan**: [`PLANO_PORT_UMBREL_RUNTIPI.md`](./PLANO_PORT_UMBREL_RUNTIPI.md)
- **Official Runtipi & Disabled Apps Blacklist**: [`blacklist.json`](./blacklist.json)
- **License & Third-Party Scope**: [`LICENSE`](./LICENSE) (MIT for original tooling) · [`NOTICE`](./NOTICE) (Third-party rights & attribution)

## Summary Statistics

- **Ported Active Apps**: **298**
- **Blacklisted Duplicates / Disabled Apps**: **166**

## Ported Apps Catalog (298 Apps)

| # | App ID | Name | Version | Port | Categories |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `adventurelog` | **AdventureLog** | `v0.14.0` | `19442` | `books, utilities, data` |
| 2 | `agent-zero` | **Agent Zero** | `v2.16` | `3015` | `ai` |
| 3 | `agora` | **Agora** | `1.30.7-alpine` | `12080` | `utilities, data` |
| 4 | `airtrail` | **AirTrail** | `3.16.0` | `3256` | `utilities, data` |
| 5 | `akaunting` | **Akaunting** | `3.3.3` | `8773` | `finance` |
| 6 | `albyhub` | **Alby Hub ✨** | `1.24.11` | `59000` | `finance` |
| 7 | `am-i-exposed` | **am-i.exposed** | `0.48.0` | `4080` | `finance` |
| 8 | `anything-llm` | **AnythingLLM** | `1.21.0` | `3031` | `ai` |
| 9 | `appsmith` | **Appsmith** | `v2.8.4` | `25946` | `development` |
| 10 | `appwrite` | **Appwrite** | `1.30.8-alpine` | `8197` | `development` |
| 11 | `arcane` | **Arcane** | `v2.17.3` | `3552` | `development` |
| 12 | `artcraft` | **ArtCraft** | `0.24.6` | `8277` | `media` |
| 13 | `auralog` | **AuraLog** | `1.1.3` | `3850` | `ai` |
| 14 | `bark-wallet` | **Bark Wallet** | `0.14.1` | `4004` | `finance` |
| 15 | `based-pool-dashboard` | **BASED Pool Dashboard** | `1.2.1` | `6780` | `finance` |
| 16 | `bassin` | **Bassin** | `5cfae74` | `5008` | `finance` |
| 17 | `bch-explorer` | **BCH Explorer** | `5aaa85f134724d4ba8337f5e55d74ef03229787f` | `3019` | `finance` |
| 18 | `bentopdf` | **BentoPDF** | `2.8.12` | `8730` | `utilities, data` |
| 19 | `bffless` | **BFFless** | `umbrel` | `5537` | `development` |
| 20 | `bisq2-node` | **Bisq 2 Node** | `2.1.16.0` | `8390` | `finance` |
| 21 | `bitaxe-sentry` | **Bitaxe Sentry** | `v0.8.0` | `7070` | `finance` |
| 22 | `bitbalance` | **bitBalance** | `1.0.25` | `3710` | `finance` |
| 23 | `bitboard` | **bitBoard** | `1.0.2` | `3711` | `finance` |
| 24 | `bitcoin-cash-node` | **Bitcoin Cash Node** | `50d3654258790f2e08f8fa696c7c99e62e88cfa2` | `3330` | `finance` |
| 25 | `bitcoin-knots` | **Bitcoin Knots** | `1.2.13` | `2105` | `finance` |
| 26 | `bitcoin-regtest-dashboard` | **Bitcoin Regtest Dashboard** | `1.2.0` | `3022` | `finance` |
| 27 | `bitfeed` | **Bitfeed** | `v2.3.4` | `8314` | `finance` |
| 28 | `bitwatch` | **Bitwatch** | `1.8.0` | `3117` | `finance` |
| 29 | `bleskomat-server` | **Bleskomat Server** | `1.3.4` | `25049` | `finance` |
| 30 | `blinko` | **Blinko** | `1.8.9` | `20146` | `utilities, data` |
| 31 | `blockstream-blind-oracle` | **Blockstream Blind Oracle** | `v0.0.36` | `3344` | `finance` |
| 32 | `bloglite` | **bloglite** | `3.1.0` | `8232` | `social` |
| 33 | `bluewallet` | **BlueWallet Lightning** | `v1.4.1` | `3008` | `finance` |
| 34 | `bolt12-pay` | **BOLT12 Pay** | `0.4.5.1` | `8367` | `finance` |
| 35 | `booklore` | **BookLore** | `v2.4.0` | `6060` | `books, utilities, data` |
| 36 | `brave` | **Brave** | `1.101.68` | `3436` | `network` |
| 37 | `btc-rpc-explorer` | **BTC RPC Explorer** | `3.5.1` | `3002` | `finance` |
| 38 | `btcpay-server` | **BTCPay Server** | `2.5.1` | `3003` | `finance` |
| 39 | `btctracker` | **BTC Tracker** | `0.8.0` | `3947` | `finance` |
| 40 | `buzz` | **Buzz Relay** | `1.1.0` | `3025` | `social` |
| 41 | `calibre-web-automated` | **Calibre-Web Automated** | `v4.0.8` | `24060` | `books, utilities, data` |
| 42 | `campfire` | **Campfire** | `1.11.0` | `8004` | `social` |
| 43 | `canary` | **Canary Wallet** | `1.7.4` | `3005` | `finance` |
| 44 | `caravan` | **Caravan** | `1.20.1` | `8376` | `finance` |
| 45 | `cashu-me` | **Cashu.me Wallet** | `0.1.1` | `3194` | `finance` |
| 46 | `chainforensics` | **ChainForensics** | `1.2.0` | `3016` | `finance` |
| 47 | `chantools` | **chantools CLI** | `v0.14.1-umbrel` | `7682` | `finance` |
| 48 | `circuitbreaker` | **Circuit Breaker** | `v0.5.1` | `9235` | `finance` |
| 49 | `cobalt` | **cobalt** | `11.7.1` | `9009` | `media, music` |
| 50 | `convertx` | **ConvertX** | `0.20.0` | `8386` | `books, utilities, data` |
| 51 | `copyparty` | **copyparty** | `1.20.29` | `3923` | `utilities, data` |
| 52 | `core-lightning` | **Core Lightning** | `26.09` | `2103` | `finance` |
| 53 | `core-lightning-rtl` | **Ride The Lightning (Core Lightning)** | `v0.15.19` | `3100` | `finance` |
| 54 | `cryptgeon` | **Cryptgeon** | `2.9.3` | `8760` | `utilities, data` |
| 55 | `cryptpad` | **CryptPad** | `2026.10.2` | `3790` | `utilities, data` |
| 56 | `datum` | **DATUM** | `v0.5.1` | `21000` | `finance` |
| 57 | `dcrdex` | **Bison Wallet** | `v1.0.5` | `5758` | `finance` |
| 58 | `dcrpulse` | **Decred Pulse** | `1.0.3` | `8735` | `finance` |
| 59 | `deepsea` | **DeepSea Dashboard** | `2.2.1` | `5300` | `finance` |
| 60 | `dockhand` | **Dockhand** | `1.0.62` | `3866` | `development` |
| 61 | `docuseal` | **DocuSeal** | `3.4.4` | `8387` | `photography, utilities, data` |
| 62 | `dojo` | **Dojo** | `1.30.0` | `3027` | `finance` |
| 63 | `domain-locker` | **Domain Locker** | `0.3.0` | `8839` | `network, security` |
| 64 | `donetick` | **Donetick** | `v0.1.91` | `27781` | `utilities, data` |
| 65 | `downtify` | **Downtify** | `3.16.1` | `8789` | `media, music` |
| 66 | `dropgate-server` | **Dropgate Server** | `3.0.14` | `52443` | `utilities, data` |
| 67 | `dtan-server` | **DTAN Server** | `v0.2.0` | `8022` | `network` |
| 68 | `dumbpad` | **DumbPad** | `1.0.4` | `26406` | `utilities, data` |
| 69 | `ee-gateway` | **EE Gateway** | `0.6.5` | `26231` | `network` |
| 70 | `ekko-studio` | **Ekko Studio** | `0.8.48` | `6063` | `ai` |
| 71 | `elastic` | **Elastic** | `9.6.0` | `5601` | `network, security` |
| 72 | `electrumx` | **ElectrumX** | `1.0.1` | `23042` | `finance` |
| 73 | `element` | **Element** | `v1.12.38` | `25597` | `social` |
| 74 | `elements` | **Elements Core** | `v0.0.3` | `3042` | `finance` |
| 75 | `enclosed` | **Enclosed** | `1.16.1-rootless` | `8788` | `utilities, data` |
| 76 | `endurain` | **Endurain** | `0.22.4` | `8865` | `social` |
| 77 | `ente` | **Ente Photos** | `b8e87d0` | `4280` | `utilities, data` |
| 78 | `ersatztv-legacy` | **ErsatzTV Legacy** | `26.17.0` | `8409` | `media, music` |
| 79 | `etherpad` | **Etherpad** | `3.4.0` | `9002` | `utilities, data` |
| 80 | `executor` | **Executor** | `1.6.12` | `4788` | `ai` |
| 81 | `fedimint-gateway` | **Fedimint Lightning Gateway** | `v0.13.1` | `21335` | `finance` |
| 82 | `fedimintd` | **Fedimint** | `v0.13.1` | `28099` | `finance` |
| 83 | `fizzy` | **Fizzy** | `5f45e54` | `8005` | `social` |
| 84 | `foldergram` | **Foldergram** | `1.4.2` | `4141` | `books, utilities, data` |
| 85 | `formicaio` | **Formicaio** | `0.3.0` | `52100` | `finance` |
| 86 | `freeport` | **Freeport** | `0.7.1` | `1988` | `network` |
| 87 | `frigate` | **Frigate** | `0.18.4` | `5004` | `automation` |
| 88 | `fulcrum` | **Fulcrum** | `1.0.2` | `2109` | `finance` |
| 89 | `fulcrum-bch` | **Fulcrum (BCH)** | `de5bab336c06fddf5c5a4acd71f303c865c46413` | `3024` | `finance` |
| 90 | `gitea-mirror` | **Gitea Mirror** | `3.99.4` | `4322` | `development` |
| 91 | `gitingest` | **Gitingest** | `0.3.1` | `8895` | `development` |
| 92 | `gitlab` | **GitLab** | `19.7.0` | `8929` | `development` |
| 93 | `glasshome` | **GlassHome** | `1.6.0` | `3123` | `automation` |
| 94 | `gobrrr-pool` | **Go Brrr Pool** | `1.2.4` | `21421` | `finance` |
| 95 | `gupt` | **Gupt** | `2026.11.23` | `8423` | `social` |
| 96 | `habitica` | **Habitica** | `5.55.4` | `3944` | `utilities, data` |
| 97 | `hashrate-autopilot` | **Hashrate Autopilot** | `1.18.4` | `3018` | `finance` |
| 98 | `helipad` | **Helipad** | `0.2.2` | `2112` | `finance` |
| 99 | `hermes-agent` | **Hermes Agent** | `v1.1.1-6` | `18790` | `ai` |
| 100 | `hermitstash` | **HermitStash** | `1.16.2` | `3081` | `utilities, data` |
| 101 | `hestiacp` | **Hestia Control Panel** | `1.8.0.0` | `9083` | `network, security` |
| 102 | `holesail-switchboard` | **Holesail Switchboard** | `v2.0.8` | `3160` | `network, security` |
| 103 | `home-assistant-fusion-ui` | **HA-Fusion** | `2024.10.1` | `5023` | `automation` |
| 104 | `homehub` | **HomeHub** | `0.7.1` | `5059` | `utilities, data` |
| 105 | `homey` | **Homey** | `13.6.1` | `4859` | `automation` |
| 106 | `hortusfox` | **HortusFox** | `6.5` | `8838` | `photography, utilities, data` |
| 107 | `influxdb` | **InfluxDB** | `1.11.4` | `8888` | `development` |
| 108 | `influxdb2` | **InfluxDB 2** | `2.10.3` | `8886` | `development` |
| 109 | `invio` | **Invio** | `2.7.2` | `26954` | `finance` |
| 110 | `iobroker` | **ioBroker** | `12.0.0` | `8105` | `automation` |
| 111 | `ipfs-podcasting` | **IPFS Podcasting** | `0.6` | `23718` | `utilities, data` |
| 112 | `iris-drive` | **Iris Drive** | `v0.1.64` | `38190` | `utilities, data` |
| 113 | `jam` | **Jam** | `v0.4.1-clientserver-v0.9.11` | `5002` | `finance` |
| 114 | `jotty` | **Jotty** | `1.33.0` | `8345` | `utilities, data` |
| 115 | `jupyterlab` | **JupyterLab** | `lab-4.7.0` | `8899` | `development` |
| 116 | `just-download` | **Just. Download.** | `v1.0.9` | `3684` | `media` |
| 117 | `kan` | **kan** | `0.9.0` | `8373` | `utilities, data` |
| 118 | `kitchenowl` | **KitchenOwl** | `0.9.1` | `8474` | `utilities, data` |
| 119 | `koel` | **Koel** | `10.0.0` | `8337` | `media, music` |
| 120 | `kokoro` | **Kokoro** | `0.11.0` | `8877` | `ai` |
| 121 | `komodo` | **Komodo** | `2.4.0` | `9120` | `development` |
| 122 | `krystal-bull` | **Krystal Bull** | `1.9.7` | `21774` | `finance` |
| 123 | `langflow` | **Langflow** | `1.14.1` | `8862` | `ai` |
| 124 | `lawallet-nwc` | **LaWallet NWC** | `2.12.0` | `2288` | `finance` |
| 125 | `lazylibrarian` | **LazyLibrarian** | `87313122` | `5299` | `media` |
| 126 | `leafwiki` | **LeafWiki** | `0.15.2` | `8066` | `utilities, data` |
| 127 | `librechat` | **LibreChat** | `0.8.7` | `7050` | `ai` |
| 128 | `libredb-studio` | **LibreDB Studio** | `2.7.0` | `8832` | `development` |
| 129 | `libreoffice` | **LibreOffice** | `25.8.7` | `5001` | `utilities, data` |
| 130 | `lightning` | **Lightning Node** | `v1.3.4` | `2101` | `finance` |
| 131 | `lightning-terminal` | **Lightning Terminal** | `0.18.0` | `3004` | `finance` |
| 132 | `lightningmate` | **Lightning Mate** | `0.10.1` | `3742` | `finance` |
| 133 | `lively` | **Lively** | `0.2.0` | `8401` | `utilities, data` |
| 134 | `ln-visualizer` | **LnVisualizer** | `0.0.28` | `5646` | `finance` |
| 135 | `lnbits` | **LNbits** | `1.7.1` | `3007` | `finance` |
| 136 | `lnbits-holesail-proxy` | **LNbits Holesail Proxy** | `v1.0.7` | `3107` | `finance` |
| 137 | `lndg` | **LNDg** | `v1.11.1` | `8889` | `finance` |
| 138 | `lnswitchboard` | **lnSwitchboard** | `0.3.2` | `22121` | `finance` |
| 139 | `localai` | **LocalAI** | `v5.3.1` | `8793` | `ai` |
| 140 | `lonestrike` | **LoneStrike** | `3.9.30` | `32226` | `finance` |
| 141 | `lonestrike-cash` | **LoneStrike Cash** | `v3.9.30` | `3023` | `finance` |
| 142 | `lunalytics` | **Lunalytics** | `0.10.23` | `8183` | `network, security` |
| 143 | `mailarchiver` | **Mail Archiver** | `2612.1` | `5006` | `utilities, data` |
| 144 | `mailflow` | **MailFlow** | `4.8.0` | `3395` | `network, security` |
| 145 | `mainsail` | **Mainsail** | `2.20.0` | `8070` | `utilities, data` |
| 146 | `manifold-fedimint-guardian` | **Manifold Fedimint Guardian** | `09b75d1973176e6a12898fdcd9261e626262f001` | `8483` | `finance` |
| 147 | `mattermost` | **Mattermost** | `12.2.1` | `8765` | `social` |
| 148 | `maybe` | **Maybe** | `0.6.0` | `3063` | `finance` |
| 149 | `mazanoke` | **Mazanoke** | `1.1.7` | `3474` | `photography, utilities, data` |
| 150 | `meshchatx` | **MeshChatX** | `4.13.0` | `8985` | `social` |
| 151 | `miner-sentinel` | **MinerSentinel** | `1.2.1` | `3082` | `finance` |
| 152 | `miniweed-tunnel` | **Tunnel** | `1.7.4` | `3026` | `network, security` |
| 153 | `monetr` | **Monetr** | `1.23.0` | `8379` | `finance` |
| 154 | `monize` | **Monize** | `1.24.3` | `3663` | `finance` |
| 155 | `morphos` | **Morphos server** | `0.6.0` | `3778` | `photography, utilities, data` |
| 156 | `murmur` | **Murmur** | `0.26.1` | `18793` | `ai` |
| 157 | `music-assistant` | **Music Assistant** | `2.11.2` | `8896` | `media, music` |
| 158 | `myspeed` | **MySpeed** | `1.0.9` | `5216` | `network` |
| 159 | `mytube` | **MyTube** | `1.11.33` | `5551` | `media` |
| 160 | `namecoin` | **Namecoin Core** | `32.1` | `18082` | `finance` |
| 161 | `namecoin-electrumx` | **Namecoin ElectrumX** | `1.16.0` | `18084` | `finance` |
| 162 | `neko` | **Neko** | `3.2.0` | `3880` | `network, security` |
| 163 | `netbird` | **NetBird** | `1.30.7-alpine` | `8479` | `network, security` |
| 164 | `networkingtoolbox` | **Networking Toolbox** | `1.6.0` | `3686` | `development` |
| 165 | `nginx-proxy-manager` | **Nginx Proxy Manager** | `2.17.1` | `4498` | `network, security` |
| 166 | `nostr-relay` | **Nostr Relay** | `v1.2.1` | `4848` | `social` |
| 167 | `nostr-vpn` | **Nostr VPN** | `v4.1.27` | `38180` | `network, security` |
| 168 | `nostrudel` | **noStrudel** | `1.1.0` | `3149` | `social` |
| 169 | `notediscovery` | **NoteDiscovery** | `0.37.0` | `8736` | `utilities, data` |
| 170 | `nutstash-wallet` | **Nutstash Wallet** | `0.1.10` | `4173` | `finance` |
| 171 | `obsidian` | **Obsidian** | `1.16.2` | `3435` | `utilities, data` |
| 172 | `octoprint` | **OctoPrint** | `2.0.2` | `5003` | `utilities, data` |
| 173 | `omada-controller` | **Omada Controller** | `2.11.9-alpine` | `8074` | `network, security` |
| 174 | `omnitools` | **OmniTools** | `0.7.0` | `22424` | `photography, utilities, data` |
| 175 | `oniondrop` | **OnionDrop** | `0.2.0` | `8397` | `utilities, data` |
| 176 | `onlyoffice-nextcloud` | **ONLYOFFICE Docs** | `1.0.4` | `3014` | `utilities, data` |
| 177 | `opencloud` | **OpenCloud** | `1.30.6-alpine` | `8844` | `utilities, data` |
| 178 | `opencode` | **OpenCode** | `2.6.7` | `4096` | `ai` |
| 179 | `opengist` | **Opengist** | `1.16.0` | `6157` | `development` |
| 180 | `openhabittracker` | **OpenHabitTracker** | `1.2.7` | `8425` | `utilities, data` |
| 181 | `openhands` | **OpenHands** | `1.10.0` | `3993` | `ai` |
| 182 | `openreader` | **OpenReader** | `1.30.7-alpine` | `3391` | `ai` |
| 183 | `openresty-manager` | **OpenResty Manager** | `2.4.8` | `34567` | `network, security` |
| 184 | `openthread-border-router` | **OpenThread Border Router** | `2.11.9-alpine` | `7586` | `automation` |
| 185 | `ordinals` | **Ordinals** | `0.29.1` | `4000` | `finance` |
| 186 | `originless` | **Originless** | `0.1.0` | `3232` | `photography, utilities, data` |
| 187 | `otp-shelter` | **OTP-Shelter** | `1.0.2` | `3713` | `utilities, data` |
| 188 | `pages` | **Pages** | `0.1.3` | `8377` | `development` |
| 189 | `paperclip` | **Paperclip** | `2026.1106.0` | `8860` | `ai` |
| 190 | `papra` | **Papra** | `26.8.0` | `23892` | `utilities, data` |
| 191 | `passky-client` | **Passky Client** | `10.6.0` | `5052` | `utilities, data` |
| 192 | `passky-server` | **Passky Server** | `10.3.0` | `5050` | `utilities, data` |
| 193 | `pastefy` | **Pastefy** | `7.1.6` | `9900` | `development` |
| 194 | `pearcircle-seeder` | **PearCircle Seeder** | `1.1.4` | `8731` | `network` |
| 195 | `peartune` | **PearTune** | `0.2.61` | `8741` | `media, music` |
| 196 | `peerloom-seeder` | **PeerLoom Seeder** | `1.0.2` | `8761` | `network, security` |
| 197 | `peerswap` | **PeerSwap** | `7.0.2` | `1984` | `finance` |
| 198 | `perplexica` | **Vane** | `v1.12.2` | `3444` | `ai` |
| 199 | `picoclaw` | **PicoClaw** | `v0.3.1-launcher` | `18800` | `ai` |
| 200 | `picsur` | **Picsur** | `0.5.6` | `8286` | `photography, utilities, data` |
| 201 | `pigallery2` | **PiGallery2** | `4.0.0` | `8480` | `books, utilities, data` |
| 202 | `plane` | **Plane** | `1.30.7-alpine` | `8762` | `utilities, data` |
| 203 | `pocketbase` | **PocketBase** | `0.40.6` | `5400` | `development` |
| 204 | `pogolo` | **pogolo** | `v1.x` | `5663` | `finance` |
| 205 | `portainer-business` | **Portainer Business** | `2.45.6` | `9015` | `development` |
| 206 | `postiz` | **Postiz** | `2.31.0` | `4007` | `social` |
| 207 | `poznote` | **Poznote** | `7.8.4` | `8389` | `utilities, data` |
| 208 | `public-pool` | **Public Pool** | `1.30.7-alpine` | `2019` | `finance` |
| 209 | `public-pool-web` | **Public Pool's Web** | `0.2.0` | `2021` | `finance` |
| 210 | `pyload-ng` | **pyload-ng** | `0.5.0` | `26317` | `utilities, data` |
| 211 | `questarr` | **Questarr** | `1.7.3` | `5099` | `media` |
| 212 | `readeck` | **Readeck** | `0.23.6` | `20887` | `books, utilities, data` |
| 213 | `readur` | **Readur** | `3.2.0` | `19289` | `utilities, data` |
| 214 | `reaparr` | **Reaparr** | `1.0.0` | `7001` | `media, music` |
| 215 | `reitti` | **Reitti** | `5.14.4` | `20684` | `utilities, data` |
| 216 | `remmina` | **Remmina** | `1.4.43` | `8764` | `network, security` |
| 217 | `restreamer` | **Restreamer** | `2.12.0` | `20264` | `media, music` |
| 218 | `ride-the-lightning` | **Ride The Lightning** | `v0.15.19` | `3001` | `finance` |
| 219 | `robosats` | **RoboSats** | `v0.8.9-alpha` | `12596` | `finance` |
| 220 | `rocketchat` | **Rocket.Chat** | `9.1.2` | `3112` | `social` |
| 221 | `romarr` | **ROMarr** | `1.32.0` | `6868` | `media` |
| 222 | `rotki` | **rotki** | `1.44.3` | `23617` | `finance` |
| 223 | `route96` | **Route96** | `0.8.1` | `25904` | `social` |
| 224 | `rustdesk-server` | **RustDesk Server** | `1.30.7-alpine` | `21080` | `network, security` |
| 225 | `rusty-kaspad` | **Rusty Kaspad** | `v0.4.1` | `4321` | `finance` |
| 226 | `saifa` | **Saifa** | `v1.3.2` | `9989` | `finance` |
| 227 | `satoshi-dashboard` | **Satoshi Dashboard** | `v1.1.0` | `8410` | `finance` |
| 228 | `satsale` | **SatSale** | `0.1.13` | `22702` | `finance` |
| 229 | `satsbook` | **Satsbook** | `2.1.0` | `3017` | `finance` |
| 230 | `satwatch` | **sat.watch** | `1.1.8` | `3883` | `finance` |
| 231 | `scanservjs` | **scanservjs** | `v3.3.0` | `2903` | `utilities, data` |
| 232 | `seafile` | **Seafile** | `14.0.12` | `8920` | `books, utilities, data` |
| 233 | `seedtool` | **Bitcoin Seed Tool** | `2.3.0` | `8147` | `finance` |
| 234 | `shopstr` | **Shopstr** | `0.7.5` | `30402` | `finance` |
| 235 | `skybro` | **SkyBro** | `1.6.2` | `7437` | `network` |
| 236 | `slink` | **Slink** | `1.14.9` | `8811` | `books, utilities, data` |
| 237 | `snapdrop` | **Snapdrop** | `version-b8b78cc2` | `22763` | `utilities, data` |
| 238 | `snort` | **Snort** | `v0.5.6` | `52027` | `social` |
| 239 | `snowflake` | **Tor Snowflake Proxy** | `v1.6.0` | `3800` | `network` |
| 240 | `solidtime` | **Solidtime** | `0.25.0` | `8770` | `utilities, data` |
| 241 | `spacebot` | **Spacebot** | `v0.5.0` | `19898` | `ai` |
| 242 | `sparkkiosk` | **Sparkkiosk** | `v1.0.0` | `21214` | `finance` |
| 243 | `specter-desktop` | **Specter Desktop** | `v2.5.0` | `25441` | `finance` |
| 244 | `sphinx-relay` | **Sphinx Relay** | `v2.5.2` | `3300` | `social` |
| 245 | `sportarr` | **Sportarr** | `4.1.18.1128` | `1867` | `media` |
| 246 | `sqlitebrowser` | **SQLite Browser** | `3.13.1` | `8887` | `development` |
| 247 | `squeaknode` | **Squeaknode** | `v0.3.4` | `12994` | `social` |
| 248 | `squeakroad` | **Squeak Road** | `v0.1.14` | `18200` | `finance` |
| 249 | `stash` | **Stash** | `1.1.0` | `5173` | `ai` |
| 250 | `strix` | **Strix** | `2.2.0` | `24438` | `automation` |
| 251 | `super-productivity` | **Super Productivity** | `20.4.0` | `8020` | `utilities, data` |
| 252 | `sure` | **Sure** | `2026.12.9` | `3064` | `finance` |
| 253 | `suredbits-wallet` | **Suredbits Wallet** | `1.9.7` | `3020` | `finance` |
| 254 | `sv2-ui` | **Stratum V2 UI** | `v0.8.2` | `8077` | `finance` |
| 255 | `swingmusic` | **Swing Music** | `3.1.0` | `1970` | `media, music` |
| 256 | `synapse` | **Synapse** | `1.167.1` | `20060` | `social` |
| 257 | `syslog-ng` | **Syslog-ng** | `0.17.1` | `5142` | `network` |
| 258 | `tdex` | **TDEX Provider** | `2.6.4-alpine` | `9094` | `finance` |
| 259 | `technitium-dns` | **Technitium DNS Server** | `15.6.2` | `5380` | `network, security` |
| 260 | `tela` | **tela** | `0.12.6` | `8780` | `utilities, data` |
| 261 | `telegrapho` | **Telegrapho** | `1.0.1` | `3712` | `network` |
| 262 | `termix` | **Termix** | `2.9.2` | `6444` | `development` |
| 263 | `thinkdashboard` | **ThinkDashboard** | `v0.7.6` | `8229` | `utilities, data` |
| 264 | `threema` | **Threema Web** | `2.6.5` | `8855` | `social` |
| 265 | `thunderhub` | **ThunderHub** | `0.19.1` | `24188` | `finance` |
| 266 | `titra` | **Titra** | `1.3.1` | `3471` | `utilities, data` |
| 267 | `torbrowser` | **Tor Browser** | `15.0.17` | `5832` | `network` |
| 268 | `torq` | **Torq** | `2.2.9` | `7028` | `finance` |
| 269 | `toshi-moto` | **Toshi Moto** | `1.37.3` | `8021` | `finance` |
| 270 | `transmute` | **Transmute** | `2.5.0` | `3313` | `photography, utilities, data` |
| 271 | `trek` | **TREK** | `5.3.1` | `24648` | `photography, utilities, data` |
| 272 | `trip` | **Trip** | `1.50.1` | `8980` | `photography, utilities, data` |
| 273 | `tududi` | **Tududi** | `2.1.10` | `3382` | `utilities, data` |
| 274 | `tunnelsats` | **TunnelSats** | `3.6.6` | `9739` | `finance` |
| 275 | `twenty` | **Twenty** | `2.75.3` | `2020` | `utilities, data` |
| 276 | `urbit` | **Urbit** | `v4.6` | `21955` | `network` |
| 277 | `urbit-bitcoin-connector` | **Urbit Bitcoin Connector** | `latest` | `9090` | `finance` |
| 278 | `usocial` | **usocial** | `v0.1.5-buster` | `8448` | `social` |
| 279 | `valorgrid` | **ValorGrid** | `3.36.4` | `1325` | `finance` |
| 280 | `vert` | **VERT** | `9d2c9d8` | `3884` | `books, utilities, data` |
| 281 | `wanderer` | **Wanderer** | `0.21.2` | `3111` | `books, utilities, data` |
| 282 | `wavelog` | **Wavelog** | `3.2.7` | `22784` | `social` |
| 283 | `wazuh` | **Wazuh** | `5.0.0` | `8402` | `network, security` |
| 284 | `wealthfolio` | **Wealthfolio** | `3.14.1` | `19334` | `finance` |
| 285 | `webcheck` | **WebCheck** | `2.4.0` | `3093` | `network, security` |
| 286 | `wger` | **wger** | `1.30.7-alpine` | `8450` | `books, utilities, data` |
| 287 | `wingfit` | **Wingfit** | `5.3.1` | `8950` | `utilities, data` |
| 288 | `woofbot` | **WoofBot (without Lightning)** | `0.9.8` | `22182` | `finance` |
| 289 | `woofbot-lnd` | **WoofBot (LND)** | `v0.9.8` | `21412` | `finance` |
| 290 | `yamtrack` | **Yamtrack** | `0.26.3` | `8742` | `media` |
| 291 | `yucca` | **Yucca** | `0.13.4` | `9910` | `automation` |
| 292 | `yuvomi` | **Yuvomi** | `2.101.1` | `26765` | `utilities, data` |
| 293 | `zabbix` | **Zabbix** | `8.0.1` | `10052` | `network, security` |
| 294 | `zen` | **Zen** | `2.0.0` | `8894` | `photography, utilities, data` |
| 295 | `zennotes` | **ZenNotes** | `2.102.1` | `7879` | `utilities, data` |
| 296 | `ziit` | **Ziit** | `1.3.5` | `3029` | `development` |
| 297 | `zoraxy` | **Zoraxy** | `3.3.5` | `8400` | `network, security` |
| 298 | `zwave-js-ui` | **Z-Wave JS UI** | `11.28.1` | `8291` | `automation` |

## License & Third-Party Notices

- **Original code & tooling**: All scripts under `scripts/`, test suites under `scripts/__tests__/` and `apps/__tests__/`, GitHub Actions workflows, and repository documentation are licensed under the [MIT License](./LICENSE).
- **Third-party packages & assets (`apps/`)**: Generated app definitions, auxiliary files under `apps/*/data/`, descriptions, logos, and referenced container images originate from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps), [`getumbrel/umbrel-apps-gallery`](https://github.com/getumbrel/umbrel-apps-gallery), and their respective upstream projects. They are **not relicensed under MIT** and remain subject to their original authors' copyrights, trademarks, and licenses. See [`NOTICE`](./NOTICE) for full details and removal requests.
- **No affiliation**: This is an independent community project and is not affiliated with Umbrel Inc. or Runtipi.
