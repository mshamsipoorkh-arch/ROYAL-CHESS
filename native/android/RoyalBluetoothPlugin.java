package com.royalchess.app;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;


import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(
    name = "RoyalBluetooth",
    permissions = {
        @Permission(
            alias = "bluetoothConnect",
            strings = { Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_ADVERTISE }
        )
    }
)
public final class RoyalBluetoothPlugin extends Plugin {
    private static final String SERVICE_NAME = "RoyalChessDuel";
    private static final UUID SERVICE_UUID =
        UUID.fromString("8f3d2b70-6c41-4a9b-9a73-2e8c0d51a610");
    private static final int MAX_FRAME_BYTES = 16384;

    private final ExecutorService io = Executors.newCachedThreadPool();
    private final AtomicBoolean closed = new AtomicBoolean(true);
    private final Object writeLock = new Object();
    private BluetoothAdapter adapter;
    private BluetoothServerSocket serverSocket;
    private BluetoothSocket socket;
    private BufferedInputStream input;
    private BufferedOutputStream output;
    private String role = "none";

    private BluetoothAdapter adapter() {
        if (adapter == null) adapter = BluetoothAdapter.getDefaultAdapter();
        return adapter;
    }

    private boolean hasConnectPermission() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S ||
            (getContext().checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)
                == android.content.pm.PackageManager.PERMISSION_GRANTED &&
             getContext().checkSelfPermission(Manifest.permission.BLUETOOTH_ADVERTISE)
                == android.content.pm.PackageManager.PERMISSION_GRANTED);
    }

    private void requirePermission(PluginCall call, String method) {
        if (hasConnectPermission()) {
            if ("paired".equals(method)) listPairedDevicesNow(call);
            else if ("server".equals(method)) startServerNow(call);
            else connectNow(call);
            return;
        }
        requestPermissionForAlias("bluetoothConnect", call, "permissionResult");
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        if (!hasConnectPermission()) {
            call.reject("برای استفاده از بلوتوث، مجوز اتصال لازم است.", "BLUETOOTH_PERMISSION_DENIED");
            return;
        }
        String action = call.getString("_royalAction", "");
        if ("paired".equals(action)) listPairedDevicesNow(call);
        else if ("server".equals(action)) startServerNow(call);
        else connectNow(call);
    }

    @PluginMethod
    public void getState(PluginCall call) {
        BluetoothAdapter a = adapter();
        JSObject result = new JSObject();
        result.put("supported", a != null);
        result.put("enabled", a != null && hasConnectPermission() && a.isEnabled());
        result.put("permissionRequired", a != null && !hasConnectPermission());
        result.put("connected", socket != null && socket.isConnected() && !closed.get());
        result.put("role", role);
        call.resolve(result);
    }

    @PluginMethod
    public void listPairedDevices(PluginCall call) {
        call.setKeepAlive(false);
        call.getData().put("_royalAction", "paired");
        requirePermission(call, "paired");
    }

    private void listPairedDevicesNow(PluginCall call) {
        BluetoothAdapter a = adapter();
        if (a == null) { call.reject("این دستگاه بلوتوث کلاسیک ندارد.", "BLUETOOTH_UNSUPPORTED"); return; }
        try {
            Set<BluetoothDevice> bonded = a.getBondedDevices();
            JSArray devices = new JSArray();
            if (bonded != null) for (BluetoothDevice d : bonded) {
                JSObject item = new JSObject();
                item.put("name", d.getName() == null ? "دستگاه بلوتوث" : d.getName());
                item.put("address", d.getAddress());
                devices.put(item);
            }
            JSObject result = new JSObject();
            result.put("devices", devices);
            call.resolve(result);
        } catch (SecurityException e) {
            call.reject("مجوز مشاهده دستگاه‌های جفت‌شده داده نشد.", "BLUETOOTH_PERMISSION_DENIED");
        }
    }

    @PluginMethod
    public void startServer(PluginCall call) {
        call.getData().put("_royalAction", "server");
        requirePermission(call, "server");
    }

    private void startServerNow(PluginCall call) {
        BluetoothAdapter a = adapter();
        if (a == null) { call.reject("این دستگاه بلوتوث کلاسیک ندارد.", "BLUETOOTH_UNSUPPORTED"); return; }
        if (!a.isEnabled()) { call.reject("ابتدا بلوتوث گوشی را روشن کنید.", "BLUETOOTH_DISABLED"); return; }
        stopConnection();
        closed.set(false);
        role = "host";
        try {
            // Android requires the user to approve temporary discoverability.
            Intent discoverable = new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE);
            discoverable.putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 300);
            getActivity().startActivity(discoverable);
            serverSocket = a.listenUsingRfcommWithServiceRecord(SERVICE_NAME, SERVICE_UUID);
            JSObject started = new JSObject();
            started.put("started", true);
            call.resolve(started);
            io.execute(() -> {
                try {
                    BluetoothSocket accepted = serverSocket.accept();
                    try { serverSocket.close(); } catch (IOException ignored) {}
                    serverSocket = null;
                    if (closed.get()) { accepted.close(); return; }
                    attachSocket(accepted);
                } catch (IOException | SecurityException e) {
                    emitConnection("error", e.getMessage());
                    stopConnection();
                }
            });
        } catch (IOException | SecurityException e) {
            stopConnection();
            call.reject("شروع میزبانی بلوتوث ناموفق بود: " + e.getMessage(), "BLUETOOTH_SERVER_FAILED");
        }
    }

    @PluginMethod
    public void connect(PluginCall call) {
        call.getData().put("_royalAction", "connect");
        requirePermission(call, "connect");
    }

    private void connectNow(PluginCall call) {
        BluetoothAdapter a = adapter();
        if (a == null) { call.reject("این دستگاه بلوتوث کلاسیک ندارد.", "BLUETOOTH_UNSUPPORTED"); return; }
        if (!a.isEnabled()) { call.reject("ابتدا بلوتوث گوشی را روشن کنید.", "BLUETOOTH_DISABLED"); return; }
        String address = call.getString("address", "");
        if (address.isEmpty()) { call.reject("دستگاه انتخاب نشده است.", "DEVICE_REQUIRED"); return; }
        stopConnection();
        closed.set(false);
        role = "guest";
        io.execute(() -> {
            try {
                BluetoothDevice device = a.getRemoteDevice(address);
                BluetoothSocket candidate = device.createRfcommSocketToServiceRecord(SERVICE_UUID);
                candidate.connect();
                if (closed.get()) { candidate.close(); return; }
                attachSocket(candidate);
                JSObject result = new JSObject();
                result.put("connected", true);
                call.resolve(result);
            } catch (IOException | SecurityException | IllegalArgumentException e) {
                stopConnection();
                call.reject("اتصال بلوتوث برقرار نشد: " + e.getMessage(), "BLUETOOTH_CONNECT_FAILED");
            }
        });
    }

    private void attachSocket(BluetoothSocket connected) throws IOException {
        socket = connected;
        input = new BufferedInputStream(connected.getInputStream());
        output = new BufferedOutputStream(connected.getOutputStream());
        emitConnection("connected", connected.getRemoteDevice().getName());
        io.execute(this::readLoop);
    }

    private void readLoop() {
        ByteArrayOutputStream frame = new ByteArrayOutputStream();
        try {
            int value;
            while (!closed.get() && (value = input.read()) != -1) {
                if (value == '\n') {
                    String line = frame.toString("UTF-8");
                    frame.reset();
                    if (!line.isEmpty()) {
                        JSObject event = new JSObject();
                        event.put("data", line);
                        notifyListeners("data", event);
                    }
                } else {
                    if (frame.size() >= MAX_FRAME_BYTES) throw new IOException("Frame too large");
                    frame.write(value);
                }
            }
            if (!closed.get()) emitConnection("disconnected", "ارتباط از دستگاه مقابل بسته شد.");
        } catch (IOException e) {
            if (!closed.get()) emitConnection("disconnected", e.getMessage());
        } finally {
            stopConnection();
        }
    }

    @PluginMethod
    public void send(PluginCall call) {
        String data = call.getString("data", "");
        if (data.isEmpty() || data.length() > MAX_FRAME_BYTES) {
            call.reject("پیام خالی یا بیش از اندازه بزرگ است.", "INVALID_FRAME");
            return;
        }
        if (closed.get() || output == null || socket == null || !socket.isConnected()) {
            call.reject("اتصال بلوتوث برقرار نیست.", "NOT_CONNECTED");
            return;
        }
        try {
            synchronized (writeLock) {
                output.write(data.getBytes(StandardCharsets.UTF_8));
                output.write('\n');
                output.flush();
            }
            JSObject result = new JSObject();
            result.put("sent", true);
            call.resolve(result);
        } catch (IOException e) {
            call.reject("ارسال حرکت ناموفق بود: " + e.getMessage(), "BLUETOOTH_SEND_FAILED");
            stopConnection();
        }
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        stopConnection();
        JSObject result = new JSObject();
        result.put("disconnected", true);
        call.resolve(result);
    }

    private void emitConnection(String state, String detail) {
        JSObject event = new JSObject();
        event.put("state", state);
        event.put("detail", detail == null ? "" : detail);
        event.put("role", role);
        notifyListeners("connection", event);
    }

    private void stopConnection() {
        closed.set(true);
        try { if (serverSocket != null) serverSocket.close(); } catch (IOException ignored) {}
        try { if (socket != null) socket.close(); } catch (IOException ignored) {}
        try { if (input != null) input.close(); } catch (IOException ignored) {}
        try { if (output != null) output.close(); } catch (IOException ignored) {}
        serverSocket = null;
        socket = null;
        input = null;
        output = null;
        role = "none";
    }

    @Override
    protected void handleOnDestroy() {
        stopConnection();
        io.shutdownNow();
        super.handleOnDestroy();
    }
}
