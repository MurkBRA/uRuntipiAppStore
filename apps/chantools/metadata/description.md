# chantools CLI

> Rescue funds stuck in Lightning channels

chantools helps you recover bitcoin stuck in Lightning channels when your node has crashed, lost its data or won't start. It is a set of commands you run from a terminal in your browser, made mainly for lnd. A few also work with Core Lightning.

Try your node's normal recovery first, with your seed and channel backup. chantools is for what is still missing after that.

What it can do:
- Find and sweep funds from channels your peers force closed
- Ask an online peer to force close a channel
- Split the funds with your peer when both nodes lost their data
- Show which channels are open, which are closed and which still hold funds
- Make a compacted copy of a channel database, which may help a node that won't start

Sweep and force close commands print the transaction first. Add --publish when you are ready to broadcast it. Your seed stays on your Runtipi, but some commands look up addresses on a public block explorer. You can choose another one with --apiurl.

If you use the Lightning Node app, its files are available read-only in /lnd.

Not sure which command you need? The command generator at https://guggero.github.io/chantools/doc/command-generator.html builds it for you.

⚠️ The forceclose, scbforceclose and removechannel commands can cost you all the funds in a channel if used wrongly. Use them only as a last resort.

## Links
- **Upstream Version**: `v0.14.1-patch.1`
- **Website**: https://github.com/lightninglabs/chantools
- **Source Repository**: https://github.com/lightninglabs/chantools
- **Support**: https://github.com/lightninglabs/chantools/issues
