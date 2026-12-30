# Restreamer

> Live stream to many platforms at once

Restreamer is a live video streaming server. It takes one feed and sends it to many places at the same time. Point it at a network camera, or stream to it from OBS, then paste in your stream keys and switch on the platforms you want.

To let people watch your stream from Restreamer itself without your Runtipi password, create your Restreamer login first. Then right-click Restreamer on your Runtipi home screen, open Settings and turn off "Require Runtipi login". Anyone who can reach the app's address can then watch, but changing anything still needs your Restreamer login.

YouTube, Twitch, Kick, Facebook, Vimeo, Owncast and more than 30 other services and protocols are built in. There is no subscription, and no limit on how many you use at once beyond your upload speed.

A step-by-step setup checks your video and audio before you go live. Each camera or show gets its own channel, with its own destinations you can turn on and off separately. One page shows the live picture, viewers, bitrate and uptime, and Restreamer reconnects by itself if a source drops out.

If your video is already in a format the platform accepts, Restreamer can pass it on without converting it, so adding destinations takes very little processing power.

There is also a built-in player, and a page that lists every channel so you can switch between them while you watch.

To stream from OBS, first turn on the RTMP server in Restreamer's system settings.

## Links
- **Upstream Version**: `2.12.0`
- **Website**: https://datarhei.com/
- **Source Repository**: https://github.com/datarhei/restreamer
- **Support**: https://github.com/datarhei/restreamer/issues
