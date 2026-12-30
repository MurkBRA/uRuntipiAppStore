# Frigate

> Security cameras with private, local AI

Frigate records your security cameras around the clock and uses AI on your own hardware to recognize people, cars, animals, and more. You get alerts for what matters instead of every shadow and swaying branch.

Everything it sees is sorted into alerts and detections, so you can catch up on a whole day in minutes. Your footage is stored on your Runtipi, with no cloud account or subscription.

- Watch all your cameras live on one dashboard
- Review alerts and detections on a timeline, with 24/7 recordings behind them
- Search your footage by describing what you saw
- Recognize faces and license plates, and name the ones you know
- Draw zones so that only the places you care about trigger alerts
- Export clips and group them into cases
- Works with Home Assistant over MQTT

Add your IP cameras in the app's settings, with no configuration files to edit. Object detection, recording, search, and face and license plate recognition are off until you turn them on there. An Intel GPU or a supported AI accelerator is recommended for object detection.

The default password is also your RTSP password.

## Default Credentials
- **Username**: `admin`
- **Password**: Generated automatically in the container console/logs on first launch. View your container logs (`docker logs frigate` or check the Runtipi logs viewer) to retrieve your initial password.
- **Password Reset**: If you need to reset the admin password later, set `auth.reset_admin_password: true` in your Frigate configuration and restart the container.
- **RTSP Stream Password**: Configured via the `APP_RTSP_PASSWORD` field in your Runtipi app configuration.

## Links
- **Upstream Version**: `0.18.4`
- **Website**: https://frigate.video/
- **Source Repository**: https://github.com/blakeblackshear/frigate
- **Support**: https://github.com/blakeblackshear/frigate/issues
