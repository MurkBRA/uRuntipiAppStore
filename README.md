# uRuntipiAppStore — UmbrelOS App Store Port for Runtipi

Automated, tested port of **265** non-duplicate apps from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps) to the [Runtipi](https://runtipi.io) App Store format (`schema_version: 2` YAML + Dynamic Compose JSON v2).

- **Architecture & Engineering Plan**: [`PLANO_PORT_UMBREL_RUNTIPI.md`](./PLANO_PORT_UMBREL_RUNTIPI.md)
- **Official Runtipi & Disabled Apps Blacklist**: [`blacklist.json`](./blacklist.json)
- **License & Third-Party Scope**: [`LICENSE`](./LICENSE) (MIT for original tooling) · [`NOTICE`](./NOTICE) (Third-party rights & attribution)

## Summary Statistics

- **Ported Active Apps**: **265**
- **Blacklisted Duplicates / Disabled Apps**: **163**

## Ported Apps Catalog (265 Apps)

| # | App ID | Name | Version | Port | Categories |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `adventurelog` | **AdventureLog** | `v0.14.0` | `19442` | `utilities, data` |
| 2 | `agent-zero` | **Agent Zero** | `v2.16` | `3015` | `ai` |
| 3 | `agora` | **Agora** | `1.30.7-alpine` | `12080` | `utilities, data` |
| 4 | `airtrail` | **AirTrail** | `3.14.0` | `3256` | `utilities, data` |
| 5 | `akaunting` | **Akaunting** | `3.3.1` | `8773` | `finance` |
| 6 | `albyhub` | **Alby Hub ✨** | `1.24.8` | `59000` | `finance` |
| 7 | `am-i-exposed` | **am-i.exposed** | `0.43.3` | `4080` | `finance` |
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
| 23 | `bitcoin-cash-node` | **Bitcoin Cash Node** | `8bb17f3689d837dbd370ac0d35e4a158ea12b75a` | `3330` | `finance` |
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
| 38 | `calibre-web-automated` | **Calibre-Web Automated** | `v4.0.8` | `24060` | `books, utilities, data` |
| 39 | `campfire` | **Campfire** | `1.6.0` | `8004` | `social` |
| 40 | `canary` | **Canary Wallet** | `1.7.3` | `3005` | `finance` |
| 41 | `cashu-me` | **Cashu.me Wallet** | `0.1.1` | `3194` | `finance` |
| 42 | `chainforensics` | **ChainForensics** | `1.2.0` | `3016` | `finance` |
| 43 | `chantools` | **chantools CLI** | `v0.14.1-umbrel` | `7682` | `finance` |
| 44 | `circuitbreaker` | **Circuit Breaker** | `v0.5.1` | `9235` | `finance` |
| 45 | `cobalt` | **cobalt** | `11.5` | `9009` | `media, music` |
| 46 | `convertx` | **ConvertX** | `0.20.0` | `8386` | `utilities, data` |
| 47 | `copyparty` | **copyparty** | `1.20.28` | `3923` | `books, utilities, data` |
| 48 | `core-lightning` | **Core Lightning** | `26.09` | `2103` | `finance` |
| 49 | `core-lightning-rtl` | **Ride The Lightning (Core Lightning)** | `v0.15.18` | `3100` | `finance` |
| 50 | `cryptgeon` | **Cryptgeon** | `2.9.3` | `8760` | `utilities, data` |
| 51 | `datum` | **DATUM** | `v0.5.1` | `21000` | `finance` |
| 52 | `dcrdex` | **Bison Wallet** | `v1.0.5` | `5758` | `finance` |
| 53 | `dcrpulse` | **Decred Pulse** | `1.0.3` | `8735` | `finance` |
| 54 | `deepsea` | **DeepSea Dashboard** | `v2.0.4` | `5300` | `finance` |
| 55 | `docuseal` | **DocuSeal** | `3.4.1` | `8387` | `utilities, data` |
| 56 | `dojo` | **Dojo** | `1.29.3` | `3027` | `finance` |
| 57 | `domain-locker` | **Domain Locker** | `0.3.0` | `8839` | `network, security` |
| 58 | `donetick` | **Donetick** | `0.1.91` | `27781` | `utilities, data` |
| 59 | `downtify` | **Downtify** | `3.15.0` | `8789` | `media, music` |
| 60 | `dropgate-server` | **Dropgate Server** | `3.0.13` | `52443` | `utilities, data` |
| 61 | `dtan-server` | **DTAN Server** | `v0.2.0` | `8022` | `network` |
| 62 | `dumbpad` | **DumbPad** | `1.0.4` | `26406` | `utilities, data` |
| 63 | `ee-gateway` | **EE Gateway** | `0.6.5` | `26231` | `network` |
| 64 | `ekko-studio` | **Ekko Studio** | `0.8.33` | `6063` | `ai` |
| 65 | `electrumx` | **ElectrumX** | `1.0.1` | `23042` | `finance` |
| 66 | `element` | **Element** | `1.12.36` | `25597` | `social` |
| 67 | `elements` | **Elements Core** | `v0.0.3` | `3042` | `finance` |
| 68 | `enclosed` | **Enclosed** | `1.16.1` | `8788` | `utilities, data` |
| 69 | `endurain` | **Endurain** | `0.21.2` | `8865` | `social` |
| 70 | `ersatztv-legacy` | **ErsatzTV Legacy** | `26.14.0` | `8409` | `media` |
| 71 | `etherpad` | **Etherpad** | `3.3.22` | `9002` | `utilities, data` |
| 72 | `fedimint-gateway` | **Fedimint Lightning Gateway** | `v0.13.1` | `21335` | `finance` |
| 73 | `fedimintd` | **Fedimint** | `v0.13.1` | `28099` | `finance` |
| 74 | `fizzy` | **Fizzy** | `5f45e54` | `8005` | `social` |
| 75 | `foldergram` | **Foldergram** | `1.4.2` | `4141` | `books, utilities, data` |
| 76 | `formicaio` | **Formicaio** | `0.3.0` | `52100` | `finance` |
| 77 | `freeport` | **Freeport** | `0.7.1` | `1988` | `network` |
| 78 | `frigate` | **Frigate** | `0.18.3` | `5004` | `automation` |
| 79 | `fulcrum` | **Fulcrum** | `1.0.2` | `2109` | `finance` |
| 80 | `fulcrum-bch` | **Fulcrum (BCH)** | `56c54ace144de796cbd095f857ed9f051ea4d18b` | `3024` | `finance` |
| 81 | `gitea-mirror` | **Gitea Mirror** | `3.62.2` | `4322` | `development` |
| 82 | `gitingest` | **Gitingest** | `0.3.1` | `8895` | `development` |
| 83 | `gitlab` | **GitLab** | `19.6.2` | `8929` | `development` |
| 84 | `glasshome` | **GlassHome** | `1.5.1` | `3123` | `automation` |
| 85 | `gobrrr-pool` | **Go Brrr Pool** | `1.2.4` | `21421` | `finance` |
| 86 | `gupt` | **Gupt** | `2026.11.23` | `8423` | `social` |
| 87 | `habitica` | **Habitica** | `5.53.1` | `3944` | `utilities, data` |
| 88 | `hashrate-autopilot` | **Hashrate Autopilot** | `1.18.4` | `3018` | `finance` |
| 89 | `helipad` | **Helipad** | `0.2.2` | `2112` | `finance` |
| 90 | `hermes-agent` | **Hermes Agent** | `v0.23.5-2` | `18790` | `ai` |
| 91 | `hermitstash` | **HermitStash** | `1.16.2` | `3081` | `utilities, data` |
| 92 | `hestiacp` | **Hestia Control Panel** | `1.8.0.0` | `9083` | `network, security` |
| 93 | `holesail-switchboard` | **Holesail Switchboard** | `v2.0.8` | `3160` | `network, security` |
| 94 | `home-assistant-fusion-ui` | **HA-Fusion** | `2024.10.1` | `5023` | `automation` |
| 95 | `homehub` | **HomeHub** | `0.7.0` | `5059` | `books, utilities, data` |
| 96 | `homey` | **Homey** | `13.5.5` | `4859` | `automation` |
| 97 | `hortusfox` | **HortusFox** | `6.4` | `8838` | `utilities, data` |
| 98 | `influxdb` | **InfluxDB** | `1.11.4` | `8888` | `development` |
| 99 | `influxdb2` | **InfluxDB 2** | `2.10.1` | `8886` | `development` |
| 100 | `invio` | **Invio** | `2.6.0` | `26954` | `finance` |
| 101 | `iobroker` | **ioBroker** | `12.0.0` | `8105` | `automation` |
| 102 | `ipfs-podcasting` | **IPFS Podcasting** | `0.6` | `23718` | `utilities, data` |
| 103 | `jam` | **Jam** | `v0.4.1-clientserver-v0.9.11` | `5002` | `finance` |
| 104 | `jotty` | **Jotty** | `1.30.0` | `8345` | `utilities, data` |
| 105 | `jupyterlab` | **JupyterLab** | `lab-4.6.6` | `8899` | `development` |
| 106 | `just-download` | **Just. Download.** | `v1.0.9` | `3684` | `media` |
| 107 | `kan` | **kan** | `0.8.0` | `8373` | `utilities, data` |
| 108 | `kitchenowl` | **KitchenOwl** | `0.9.1` | `8474` | `utilities, data` |
| 109 | `kokoro` | **Kokoro** | `0.10.0` | `8877` | `ai` |
| 110 | `komodo` | **Komodo** | `2.3.4` | `9120` | `development` |
| 111 | `krystal-bull` | **Krystal Bull** | `1.9.7` | `21774` | `finance` |
| 112 | `langflow` | **Langflow** | `1.13.5` | `8862` | `ai` |
| 113 | `lawallet-nwc` | **LaWallet NWC** | `2.11.0` | `2288` | `finance` |
| 114 | `lazylibrarian` | **LazyLibrarian** | `c537b374` | `5299` | `media` |
| 115 | `leafwiki` | **LeafWiki** | `0.15.1` | `8066` | `books, utilities, data` |
| 116 | `librechat` | **LibreChat** | `0.8.7` | `7050` | `ai` |
| 117 | `libredb-studio` | **LibreDB Studio** | `1.3.0` | `8832` | `development` |
| 118 | `libreoffice` | **LibreOffice** | `25.8.7` | `5001` | `utilities, data` |
| 119 | `lightning` | **Lightning Node** | `v1.3.3` | `2101` | `finance` |
| 120 | `lightning-terminal` | **Lightning Terminal** | `0.17.11` | `3004` | `finance` |
| 121 | `lightningmate` | **Lightning Mate** | `0.9.1` | `3742` | `finance` |
| 122 | `lively` | **Lively** | `0.2.0` | `8401` | `utilities, data` |
| 123 | `ln-visualizer` | **LnVisualizer** | `0.0.28` | `5646` | `finance` |
| 124 | `lnbits` | **LNbits** | `1.7.1` | `3007` | `finance` |
| 125 | `lnbits-holesail-proxy` | **LNbits Holesail Proxy** | `v1.0.7` | `3107` | `finance` |
| 126 | `lndg` | **LNDg** | `v1.11.1` | `8889` | `finance` |
| 127 | `lnswitchboard` | **lnSwitchboard** | `0.3.2` | `22121` | `finance` |
| 128 | `localai` | **LocalAI** | `v5.1.1` | `8793` | `ai` |
| 129 | `lonestrike` | **LoneStrike** | `3.7.6` | `32226` | `finance` |
| 130 | `lunalytics` | **Lunalytics** | `0.10.23` | `8183` | `network` |
| 131 | `mailarchiver` | **Mail Archiver** | `2611.3` | `5006` | `utilities, data` |
| 132 | `mailflow` | **MailFlow** | `4.5.2` | `3395` | `network` |
| 133 | `mainsail` | **Mainsail** | `2.19.0` | `8070` | `utilities, data` |
| 134 | `manifold-fedimint-guardian` | **Manifold Fedimint Guardian** | `cce6c56bb9cbf6d3dfa082b3f6be278ea9cf59e0` | `8483` | `finance` |
| 135 | `mattermost` | **Mattermost** | `12.1.1` | `8765` | `social` |
| 136 | `maybe` | **Maybe** | `0.6.0` | `3063` | `finance` |
| 137 | `mazanoke` | **Mazanoke** | `1.1.7` | `3474` | `photography, utilities, data` |
| 138 | `meshchatx` | **MeshChatX** | `4.12.2` | `8985` | `social` |
| 139 | `miner-sentinel` | **MinerSentinel** | `v1.2.0` | `3082` | `finance` |
| 140 | `monetr` | **Monetr** | `1.22.3` | `8379` | `finance` |
| 141 | `morphos` | **Morphos server** | `0.6.0` | `3778` | `photography, utilities, data` |
| 142 | `murmur` | **Murmur** | `0.16.0` | `18793` | `ai` |
| 143 | `music-assistant` | **Music Assistant** | `2.10.15` | `8896` | `media, music` |
| 144 | `myspeed` | **MySpeed** | `1.0.9` | `5216` | `network` |
| 145 | `namecoin` | **Namecoin Core** | `32.1` | `18082` | `finance` |
| 146 | `namecoin-electrumx` | **Namecoin ElectrumX** | `1.16.0` | `18084` | `finance` |
| 147 | `neko` | **Neko** | `3.2.0` | `3880` | `network` |
| 148 | `netbird` | **NetBird** | `1.30.7-alpine` | `8479` | `network, security` |
| 149 | `networkingtoolbox` | **Networking Toolbox** | `1.6.0` | `3686` | `development` |
| 150 | `nginx-proxy-manager` | **Nginx Proxy Manager** | `2.17.1` | `4498` | `network, security` |
| 151 | `nostr-relay` | **Nostr Relay** | `v1.2.1` | `4848` | `social` |
| 152 | `nostr-vpn` | **Nostr VPN** | `v4.1.24` | `38180` | `network, security` |
| 153 | `nostrudel` | **noStrudel** | `1.1.0` | `3149` | `social` |
| 154 | `notediscovery` | **NoteDiscovery** | `0.36.2` | `8736` | `utilities, data` |
| 155 | `nutstash-wallet` | **Nutstash Wallet** | `0.1.10` | `4173` | `finance` |
| 156 | `obsidian` | **Obsidian** | `1.15.1` | `3435` | `utilities, data` |
| 157 | `octoprint` | **OctoPrint** | `2.0.2` | `5003` | `utilities, data` |
| 158 | `omada-controller` | **Omada Controller** | `2.11.9-alpine` | `8074` | `network` |
| 159 | `omnitools` | **OmniTools** | `0.7.0` | `22424` | `photography, utilities, data` |
| 160 | `onlyoffice-nextcloud` | **ONLYOFFICE Docs** | `1.0.4` | `3014` | `utilities, data` |
| 161 | `opencode` | **OpenCode** | `2.4.4` | `4096` | `ai` |
| 162 | `opengist` | **Opengist** | `1.16.0` | `6157` | `development` |
| 163 | `openhabittracker` | **OpenHabitTracker** | `1.2.6` | `8425` | `utilities, data` |
| 164 | `openhands` | **OpenHands** | `1.10.0` | `3993` | `ai` |
| 165 | `openreader` | **OpenReader** | `1.30.7-alpine` | `3391` | `ai` |
| 166 | `openresty-manager` | **OpenResty Manager** | `2.4.8` | `34567` | `network, security` |
| 167 | `openthread-border-router` | **OpenThread Border Router** | `0.5.0` | `7586` | `automation` |
| 168 | `ordinals` | **Ordinals** | `0.29.1` | `4000` | `finance` |
| 169 | `originless` | **Originless** | `0.1.0` | `3232` | `utilities, data` |
| 170 | `paperclip` | **Paperclip** | `2026.1106.0` | `8860` | `ai` |
| 171 | `papra` | **Papra** | `26.7.1` | `23892` | `utilities, data` |
| 172 | `passky-client` | **Passky Client** | `8.1.1` | `5052` | `utilities, data` |
| 173 | `passky-server` | **Passky Server** | `10.0.0` | `5050` | `utilities, data` |
| 174 | `pastefy` | **Pastefy** | `7.1.6` | `9900` | `development` |
| 175 | `pearcircle-seeder` | **PearCircle Seeder** | `1.1.4` | `8731` | `network` |
| 176 | `peerswap` | **PeerSwap** | `7.0.2` | `1984` | `finance` |
| 177 | `perplexica` | **Vane** | `v1.12.2` | `3444` | `ai` |
| 178 | `picoclaw` | **PicoClaw** | `v0.3.1-launcher` | `18800` | `ai` |
| 179 | `picsur` | **Picsur** | `0.5.6` | `8286` | `photography, utilities, data` |
| 180 | `plane` | **Plane** | `1.30.7-alpine` | `8762` | `utilities, data` |
| 181 | `pocketbase` | **PocketBase** | `0.40.6` | `5400` | `development` |
| 182 | `pogolo` | **pogolo** | `v1.x` | `5663` | `finance` |
| 183 | `portainer-business` | **Portainer Business** | `2.45.4` | `9015` | `development` |
| 184 | `poznote` | **Poznote** | `6.162.0` | `8389` | `utilities, data` |
| 185 | `public-pool` | **Public Pool** | `1.30.7-alpine` | `2019` | `finance` |
| 186 | `public-pool-web` | **Public Pool's Web** | `0.2.0` | `2021` | `finance` |
| 187 | `pyload-ng` | **pyload-ng** | `0.5.0` | `26317` | `utilities, data` |
| 188 | `readeck` | **Readeck** | `0.23.6` | `20887` | `books, utilities, data` |
| 189 | `readur` | **Readur** | `3.1.5` | `19289` | `photography, utilities, data` |
| 190 | `reitti` | **Reitti** | `5.13.3` | `20684` | `photography, utilities, data` |
| 191 | `remmina` | **Remmina** | `1.4.43` | `8764` | `network` |
| 192 | `restreamer` | **Restreamer** | `2.12.0` | `20264` | `utilities, data` |
| 193 | `ride-the-lightning` | **Ride The Lightning** | `v0.15.18` | `3001` | `finance` |
| 194 | `robosats` | **RoboSats** | `v0.8.8-alpha` | `12596` | `finance` |
| 195 | `rocketchat` | **Rocket.Chat** | `9.0.0` | `3112` | `social` |
| 196 | `rotki` | **rotki** | `1.44.3` | `23617` | `finance` |
| 197 | `route96` | **Route96** | `0.8.1` | `25904` | `social` |
| 198 | `rustdesk-server` | **RustDesk Server** | `1.30.7-alpine` | `21080` | `network, security` |
| 199 | `rusty-kaspad` | **Rusty Kaspad** | `v0.4.1` | `4321` | `finance` |
| 200 | `saifa` | **Saifa** | `v1.3.2` | `9989` | `finance` |
| 201 | `satoshi-dashboard` | **Satoshi Dashboard** | `v1.1.0` | `8410` | `finance` |
| 202 | `satsale` | **SatSale** | `0.1.13` | `22702` | `finance` |
| 203 | `satsbook` | **Satsbook** | `2.1.0` | `3017` | `finance` |
| 204 | `satwatch` | **sat.watch** | `1.1.8` | `3883` | `finance` |
| 205 | `scanservjs` | **scanservjs** | `v3.3.0` | `2903` | `utilities, data` |
| 206 | `seafile` | **Seafile** | `14.0.9` | `8920` | `books, utilities, data` |
| 207 | `seedtool` | **Bitcoin Seed Tool** | `2.3.0` | `8147` | `finance` |
| 208 | `shopstr` | **Shopstr** | `0.7.5` | `30402` | `finance` |
| 209 | `skybro` | **SkyBro** | `1.6.2` | `7437` | `network` |
| 210 | `slink` | **Slink** | `1.14.6` | `8811` | `photography, utilities, data` |
| 211 | `snapdrop` | **Snapdrop** | `version-b8b78cc2` | `22763` | `utilities, data` |
| 212 | `snort` | **Snort** | `v0.5.6` | `52027` | `social` |
| 213 | `snowflake` | **Tor Snowflake Proxy** | `v1.6.0` | `3800` | `network, security` |
| 214 | `solidtime` | **Solidtime** | `0.23.0` | `8770` | `utilities, data` |
| 215 | `spacebot` | **Spacebot** | `v0.5.0` | `19898` | `ai` |
| 216 | `sparkkiosk` | **Sparkkiosk** | `v1.0.0` | `21214` | `finance` |
| 217 | `specter-desktop` | **Specter Desktop** | `2.4.0` | `25441` | `finance` |
| 218 | `sphinx-relay` | **Sphinx Relay** | `v2.5.2` | `3300` | `social` |
| 219 | `sqlitebrowser` | **SQLite Browser** | `3.13.1` | `8887` | `development` |
| 220 | `squeaknode` | **Squeaknode** | `v0.3.4` | `12994` | `social` |
| 221 | `squeakroad` | **Squeak Road** | `v0.1.14` | `18200` | `finance` |
| 222 | `stash` | **Stash** | `1.0.1` | `5173` | `ai` |
| 223 | `strix` | **Strix** | `2.2.0` | `24438` | `automation` |
| 224 | `super-productivity` | **Super Productivity** | `20.2.0` | `8020` | `utilities, data` |
| 225 | `sure` | **Sure** | `2026.11.30` | `3064` | `finance` |
| 226 | `suredbits-wallet` | **Suredbits Wallet** | `1.9.7` | `3020` | `finance` |
| 227 | `sv2-ui` | **Stratum V2 UI** | `v0.8.2` | `8077` | `finance` |
| 228 | `swingmusic` | **Swing Music** | `v3.0.0` | `1970` | `media, music` |
| 229 | `synapse` | **Synapse** | `1.166.0` | `20060` | `social` |
| 230 | `syslog-ng` | **Syslog-ng** | `0.17.1` | `5142` | `network` |
| 231 | `tdex` | **TDEX Provider** | `2.6.4-alpine` | `9094` | `finance` |
| 232 | `technitium-dns` | **Technitium DNS Server** | `15.6.2` | `5380` | `network, security` |
| 233 | `tela` | **tela** | `0.12.2` | `8780` | `utilities, data` |
| 234 | `telegrapho` | **Telegrapho** | `1.0.1` | `3712` | `network` |
| 235 | `termix` | **Termix** | `2.9.2` | `6444` | `development` |
| 236 | `thinkdashboard` | **ThinkDashboard** | `v0.7.6` | `8229` | `utilities, data` |
| 237 | `threema` | **Threema Web** | `2.6.5` | `8855` | `utilities, data` |
| 238 | `thunderhub` | **ThunderHub** | `0.19.1` | `24188` | `finance` |
| 239 | `titra` | **Titra** | `1.2.1` | `3471` | `utilities, data` |
| 240 | `torbrowser` | **Tor Browser** | `15.0.17` | `5832` | `network` |
| 241 | `torq` | **Torq** | `2.2.9` | `7028` | `finance` |
| 242 | `toshi-moto` | **Toshi Moto** | `1.37.3` | `8021` | `finance` |
| 243 | `transmute` | **Transmute** | `2.2.0` | `3313` | `utilities, data` |
| 244 | `trip` | **Trip** | `1.50.1` | `8980` | `utilities, data` |
| 245 | `tunnelsats` | **TunnelSats** | `3.6.4` | `9739` | `finance` |
| 246 | `twenty` | **Twenty** | `2.66.2` | `2020` | `utilities, data` |
| 247 | `urbit` | **Urbit** | `v4.6` | `21955` | `network` |
| 248 | `urbit-bitcoin-connector` | **Urbit Bitcoin Connector** | `latest` | `9090` | `finance` |
| 249 | `usocial` | **usocial** | `v0.1.5-buster` | `8448` | `social` |
| 250 | `valorgrid` | **ValorGrid** | `3.36.4` | `1325` | `finance` |
| 251 | `vert` | **VERT** | `9d2c9d8` | `3884` | `utilities, data` |
| 252 | `wanderer` | **Wanderer** | `0.21.2` | `3111` | `utilities, data` |
| 253 | `wavelog` | **Wavelog** | `3.2.5` | `22784` | `social` |
| 254 | `wealthfolio` | **Wealthfolio** | `3.13.1` | `19334` | `finance` |
| 255 | `webcheck` | **WebCheck** | `2.4.0` | `3093` | `network, security` |
| 256 | `wger` | **wger** | `1.30.7-alpine` | `8450` | `utilities, data` |
| 257 | `wingfit` | **Wingfit** | `5.3.1` | `8950` | `utilities, data` |
| 258 | `woofbot` | **WoofBot (without Lightning)** | `0.9.8` | `22182` | `finance` |
| 259 | `woofbot-lnd` | **WoofBot (LND)** | `v0.9.8` | `21412` | `finance` |
| 260 | `yamtrack` | **Yamtrack** | `0.26.3` | `8742` | `media` |
| 261 | `yucca` | **Yucca** | `0.13.4` | `9910` | `automation` |
| 262 | `yuvomi` | **Yuvomi** | `2.98.0` | `26765` | `utilities, data` |
| 263 | `zabbix` | **Zabbix** | `8.0.0` | `10052` | `network, security` |
| 264 | `zen` | **Zen** | `2.0.0` | `8894` | `utilities, data` |
| 265 | `zoraxy` | **Zoraxy** | `3.3.5` | `8400` | `network, security` |

## License & Third-Party Notices

- **Original code & tooling**: All scripts under `scripts/`, test suites under `scripts/__tests__/` and `apps/__tests__/`, GitHub Actions workflows, and repository documentation are licensed under the [MIT License](./LICENSE).
- **Third-party packages & assets (`apps/`)**: Generated app definitions, auxiliary files under `apps/*/data/`, descriptions, logos, and referenced container images originate from [`getumbrel/umbrel-apps`](https://github.com/getumbrel/umbrel-apps), [`getumbrel/umbrel-apps-gallery`](https://github.com/getumbrel/umbrel-apps-gallery), and their respective upstream projects. They are **not relicensed under MIT** and remain subject to their original authors' copyrights, trademarks, and licenses. See [`NOTICE`](./NOTICE) for full details and removal requests.
- **No affiliation**: This is an independent community project and is not affiliated with Umbrel Inc. or Runtipi.
