# ROYAL CHESS Bluetooth Classic bridge

The Android-only bridge uses Bluetooth Classic RFCOMM with a fixed service UUID. It deliberately does not use BLE or a network relay.

## Pairing model

The first implementation uses Android's system Bluetooth pairing flow. Both phones must be paired in Android Settings before the guest chooses the host from the paired-device list. The host requests temporary discoverability (with Android's system confirmation dialog) and opens the RFCOMM server socket.

## Native API

- `getState()`
- `listPairedDevices()`
- `startServer()`
- `connect({ address })`
- `send({ data })`
- `disconnect()`
- `connection` event: connected / disconnected / error
- `data` event: one UTF-8 JSON message per newline

Frames are capped at 16 KiB. The JS game protocol must additionally validate game ID, sequence, side-to-move, UCI move, and FEN before applying a remote move. Never trust a received move merely because it arrived over a paired Bluetooth connection.

## Android permissions

Android 12+ requires runtime `BLUETOOTH_CONNECT`. Older Android versions use the legacy BLUETOOTH permission. No location permission is requested because this first iteration lists already-paired devices and does not perform discovery scans.

## Lifecycle

The native bridge closes sockets and its I/O executor when the plugin is destroyed. The host must handle a lost connection as a paused match, not as a finished game.
