# Saifa

> Lightning network invoice manager

Saifa is designed to enhance the interoperability and efficiency of applications interacting with the Lightning Network Daemon (LND).

Our project simplifies the integration process, allowing applications to seamlessly connect to LND through an intuitive webhook system. 

With Saifa, users can effortlessly create new invoices using a straightforward REST API, cancel invoices, and receive real-time updates on invoice status.

This system is crafted to streamline operations and facilitate a smoother transaction experience on the Lightning Network, making it an essential tool for developers looking to optimize their applications for better performance and user satisfaction.

## Default Credentials
- **Password**: Optional during installation via `APP_PASSWORD`. If left blank, a random password is automatically generated in `APP_PASSWORD_AUTO` (stored in `app.env` and the container environment).

## Inter-App Connections

This package integrates with **bitcoin, lightning** on the Runtipi shared network (`tipi_main_network`). You can customize the target hostnames, ports, and RPC credentials in the install form fields.

## Links
- **Upstream Version**: `1.0.0`
- **Website**: https://github.com/patranakamo
- **Source Repository**: https://github.com/patranakamo/saifa-be
- **Support**: https://github.com/patranakamo/saifa-be/issues
