# Blockstream Blind Oracle

> Unlock your Blockstream Jade with your own server

Blockstream Jade is a hardware wallet for bitcoin. You unlock it with a PIN, and a server called a blind oracle helps check that PIN. Blockstream runs one for everyone by default. This app makes your Runtipi the oracle for your Jade instead.

The oracle counts wrong guesses. After three, it deletes its part of the key and Jade erases its wallet, so a thief can't keep trying. You can then restore your wallet from your recovery phrase.

It's called blind because it never learns your PIN, recovery phrase, addresses or balance.

To set it up, open the app, scan the QR code with your Jade, then create or restore your wallet.

- Your Jade needs to be new or factory reset, and needs a camera to scan the code (Jade Plus or Jade Classic).
- The wallet app you use with Jade must be able to reach your Runtipi over Tor or Tailscale. For Tailscale, turn on MagicDNS.
- QR PIN Unlock isn't available with your own oracle.

⚠️ Have your recovery phrase written down before you reset your Jade or uninstall this app. Without the oracle's data, your PIN can no longer unlock your Jade.

## Links
- **Upstream Version**: `0.1.2-patch.1`
- **Website**: https://blockstream.com
- **Source Repository**: https://github.com/Blockstream/blind_pin_server
- **Support**: https://t.me/blockstream_jade
