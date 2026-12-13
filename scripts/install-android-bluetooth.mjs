import { cp, readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';

const root = process.cwd();
const nativeSource = join(root, 'native/android/RoyalBluetoothPlugin.java');
const activityPath = join(root, 'android/app/src/main/java/com/royalchess/app/MainActivity.java');
const manifestPath = join(root, 'android/app/src/main/AndroidManifest.xml');
if (!existsSync(nativeSource) || !existsSync(activityPath) || !existsSync(manifestPath)) {
  throw new Error('Expected generated Capacitor Android project or native Bluetooth source is missing.');
}
const pluginTarget = join(root, 'android/app/src/main/java/com/royalchess/app/RoyalBluetoothPlugin.java');
await mkdir(dirname(pluginTarget), { recursive: true });
await cp(nativeSource, pluginTarget);

let activity = await readFile(activityPath, 'utf8');
if (!activity.includes('RoyalBluetoothPlugin.class')) {
  activity = activity.replace(
    'import com.getcapacitor.BridgeActivity;',
    'import com.getcapacitor.BridgeActivity;\nimport android.os.Bundle;'
  );
  if (!activity.includes('import android.os.Bundle;')) {
    activity = activity.replace(
      'import com.getcapacitor.BridgeActivity;',
      'import com.getcapacitor.BridgeActivity;\\nimport android.os.Bundle;'
    );
  }
  activity = activity.replace(
    'super.onCreate(savedInstanceState);',
    'registerPlugin(RoyalBluetoothPlugin.class);\\n    super.onCreate(savedInstanceState);'
  );
  if (!activity.includes('RoyalBluetoothPlugin.class')) {
    throw new Error('Could not safely register RoyalBluetoothPlugin in generated MainActivity.');
  }
  await writeFile(activityPath, activity);
}

let manifest = await readFile(manifestPath, 'utf8');
const permissions = [
  '  <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />',
  '  <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />',
  '  <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />',
  '  <uses-permission android:name="android.permission.BLUETOOTH_ADVERTISE" />'
];
for (const permission of permissions) {
  const name = permission.match(/android:name="([^"]+)"/)[1];
  if (!manifest.includes('android:name="' + name + '"')) {
    manifest = manifest.replace('<application', permission + '\n  <application');
  }
}
if (!manifest.includes('android.hardware.bluetooth')) {
  manifest = manifest.replace('<application', '  <uses-feature android:name="android.hardware.bluetooth" android:required="false" />\n  <application');
}
await writeFile(manifestPath, manifest);
console.log('Installed RoyalBluetoothPlugin, registered it with Capacitor, and added Android Bluetooth permissions.');
