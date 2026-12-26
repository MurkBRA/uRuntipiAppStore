# OTP-Shelter

> Keep your two-factor codes in an encrypted vault on your Runtipi

OTP-Shelter is an authenticator app, like Google Authenticator or Authy, that you open in your browser. It keeps the secrets behind your two-factor login codes in an encrypted vault on your Runtipi, so they aren't tied to one phone or stored in someone else's cloud.

The vault is encrypted with AES-256 and unlocked by a master password that is never stored. It locks itself after 15 minutes without activity.

Add an account by pasting the setup key or otpauth:// link a site gives you when you turn on two-factor login. Each code shows a countdown and copies with one click. You can search and rename accounts, and hide every code at once when someone is looking.

Export an encrypted backup of the whole vault and import it again with the same master password. SHA-1, SHA-256 and SHA-512, 6- and 8-digit codes and custom time periods are supported.

Your master password can't be recovered or reset. If you lose it, the vault and its backups can't be opened.

## Links
- **Upstream Version**: `1.0.1`
- **Website**: https://github.com/egzola/otp-shelter
- **Source Repository**: https://github.com/egzola/otp-shelter
- **Support**: https://github.com/egzola/otp-shelter/issues
