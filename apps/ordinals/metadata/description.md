# Ordinals

> Explore Bitcoin runes and inscriptions on your own node

Ordinals is a block explorer for everything people have inscribed on Bitcoin: art, text, web pages and more, each attached to a single satoshi. It also covers runes, the tokens that live on Bitcoin. It reads from your own Bitcoin node and builds its own index, so you can look things up without relying on someone else's website.

Open any inscription to see its content, number, title, traits and the collection it belongs to. Browse the latest inscriptions, collections and galleries, or go block by block. Check any rune's supply and how far its mint has got. Search for blocks, transactions and outputs, or look up a satoshi's name and rarity. There is also a clock that counts Bitcoin's blocks instead of hours.

The first index covers the whole Bitcoin blockchain and may take several days. New inscriptions and runes appear once it has caught up.

Command-line wallet

Create a wallet, inscribe your own files, and mint or send runes with the ord wallet command. Open Terminal in Runtipi Settings, choose Ordinals, and type ord wallet --help to see what it can do. Write down the recovery phrase it shows when you create a wallet. Inscribing costs Bitcoin network fees.

Optional indexes (Runtipi 2.0 or later)

Address lookups, individual satoshi tracking and local storage of inscription transactions are off by default. To turn them on, right-click Ordinals on your home screen and choose Settings → Advanced → Environment variables. Choose true for the features you want, or App default (off) to turn them off. Inscriptions and runes always stay on.

Changing these needs a new index, which starts from scratch and may take several days. Saving the setting and restarting keeps the old index.

1. Choose your options, click Apply and restart, and wait for the restart to finish.

2. Right-click Ordinals again, choose Stop, and wait until it has fully stopped.

3. Open Files → Apps → ordinals → data → ord. Right-click only index.redb and choose Trash. Keep the wallets folder and all other files: they can contain wallet data and pending etchings. If you use a test network, index.redb is inside its subfolder (testnet3, testnet4, signet or regtest).

4. Click Ordinals on your home screen to start it. To check the active indexes and progress, add /status to its address in your browser.

The old index stays in Trash and still uses disk space. Once you are happy with the new one, you can delete that index.redb file from Trash. Rebuilding the index does not fix older, incompatible command-line wallets.

How often progress is saved

While catching up, Ordinals saves its progress every 100 blocks. You can change this with ORD_COMMIT_INTERVAL in the same settings. Lower values save more often and can reduce memory use; higher values may be faster but can use more memory. This keeps your existing index.

Disclaimer: The Ordinals app does not control, filter, or moderate the content hosted on the Bitcoin blockchain. Consequently, you may come across NSFW (Not Safe For Work), objectionable, or unlawful material while using the app.

## Inter-App Connections

This package integrates with **bitcoin** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `0.29.1-patch.1`
- **Website**: https://ordinals.com/
- **Source Repository**: https://github.com/ordinals/ord
- **Support**: https://discord.gg/ordinals
