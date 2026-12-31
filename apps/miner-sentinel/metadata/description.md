# MinerSentinel

> Multi-make Bitcoin mining monitor for home ASIC fleets

Keep an eye on all your home Bitcoin miners from one dashboard. MinerSentinel tracks the hashrate, temperature, power use and shares of each miner, alerts you when something goes wrong, and can restart a miner that has frozen.

It works with Bitaxe, NerdQAxe, NMAxe and NerdNOS miners, and with the Avalon Nano 3, Nano 3S and Q.

- See your whole fleet at a glance, or open a miner for its charts and hardware details
- Get alerts on Telegram, Discord, ntfy, Gotify or a webhook when a miner goes offline, freezes, runs hot or sets a new best share
- Restart frozen miners automatically, or turn this off in Settings
- Reboot a miner, set its fan speed, or adjust its frequency, voltage or work mode, depending on the model
- Follow your solo mining stats on CKPool, Public Pool, BTC PoW Lab or Parasite Pool
- See your best shares and the estimated odds of beating your record
- Estimate what your miners cost to run, using your own electricity price
- Find Bitaxe, NerdQAxe and Avalon miners on your network, or add any supported miner by its IP address

NerdNOS miners can be monitored, but not controlled or restarted from the app. The history of your miners is stored on your Runtipi.

## Default Credentials
- **Username**: Optional during installation via `DJANGO_SUPERUSER_USERNAME`. If left blank, defaults to `tipi`.
- **Email**: Optional during installation via `DJANGO_SUPERUSER_EMAIL`. If left blank, defaults to `tipi@tipi.local`.
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).
- *Note: Initial admin credentials are applied on first launch only; changing them later does not modify an existing account.*

## Links
- **Upstream Version**: `1.2.1`
- **Website**: https://github.com/dcbert/miner-sentinel
- **Source Repository**: https://github.com/dcbert/miner-sentinel
- **Support**: https://github.com/dcbert/miner-sentinel/issues
