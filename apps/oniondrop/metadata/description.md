# OnionDrop

> A private file drop powered by OnionShare

OnionDrop is a private file-receiving app. It uses the official OnionShare engine to create persistent onion inboxes that can be accessed through Tor Browser. Trusted people can upload files or send anonymous text messages without creating an account, revealing their IP address, or relying on a third-party cloud service.

Each inbox can be configured separately. You can decide whether it accepts files, messages, or both, and optionally protect it with a private access key. Inboxes can also be given an expiration time, a storage limit that takes the inbox offline once it is exceeded (the upload that crosses it is still kept), and automatic startup so they return online after OnionDrop or Runtipi restarts.

All received content is stored locally on your own Runtipi. OnionDrop provides a clear interface for managing inboxes, copying invitation details, displaying QR codes, reviewing received files, downloading them, deleting them, and checking the OnionShare service logs.

Persistent OnionShare receive configurations can also be imported and exported. This allows an existing onion identity to be moved between compatible OnionShare installations and OnionDrop without changing the onion address. OnionDrop combines OnionShare compatibility with a simple, always-available Runtipi interface for private file intake.

## Links
- **Upstream Version**: `0.2.0`
- **Website**: https://github.com/dennysubke/oniondrop
- **Source Repository**: https://github.com/dennysubke/oniondrop
- **Support**: https://github.com/dennysubke/oniondrop/issues
