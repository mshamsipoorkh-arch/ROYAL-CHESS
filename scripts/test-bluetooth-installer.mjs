import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const temp = await mkdtemp(join(tmpdir(), 'royal-bt-installer-'));
try {
  const root = temp;
  const activity = join(root, 'android/app/src/main/java/com/royalchess/app/MainActivity.java');
  const manifest = join(root, 'android/app/src/main/AndroidManifest.xml');
  await mkdir(join(root, 'native/android'), { recursive: true });
  await mkdir(join(root, 'android/app/src/main/java/com/royalchess/app'), { recursive: true });
  await writeFile(activity, 'package com.royalchess.app;\nimport com.getcapacitor.BridgeActivity;\npublic class MainActivity extends BridgeActivity { @Override public void onCreate(Bundle savedInstanceState) { super.onCreate(savedInstanceState); } }\n');
  await writeFile(manifest, '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application android:label="Royal Chess"></application></manifest>');
  await cp(join(process.cwd(), 'native/android/RoyalBluetoothPlugin.java'), join(root, 'native/android/RoyalBluetoothPlugin.java'));
  await cp(join(process.cwd(), 'scripts/install-android-bluetooth.mjs'), join(root, 'install-android-bluetooth.mjs'));
  execFileSync(process.execPath, ['install-android-bluetooth.mjs'], { cwd: root, stdio: 'pipe' });
  let main = await readFile(activity, 'utf8');
  let xml = await readFile(manifest, 'utf8');
  assert.match(main, /registerPlugin\(RoyalBluetoothPlugin\.class\)/);
  assert.match(main, /import android\.os\.Bundle;/);
  assert.equal((xml.match(/android\.permission\.BLUETOOTH_CONNECT/g) || []).length, 1);
  assert.equal((xml.match(/android\.permission\.BLUETOOTH_ADVERTISE/g) || []).length, 1);
  assert.equal((xml.match(/android\.hardware\.bluetooth/g) || []).length, 1);
  await cp(join(root, 'install-android-bluetooth.mjs'), join(root, 'install-android-bluetooth-second.mjs'));
  execFileSync(process.execPath, ['install-android-bluetooth-second.mjs'], { cwd: root, stdio: 'pipe' });
  main = await readFile(activity, 'utf8');
  xml = await readFile(manifest, 'utf8');
  assert.equal((main.match(/registerPlugin\(RoyalBluetoothPlugin\.class\)/g) || []).length, 1);
  assert.equal((xml.match(/android\.permission\.BLUETOOTH_CONNECT/g) || []).length, 1);
  console.log('Bluetooth installer test passed (registration, permissions, idempotency).');
} finally {
  await rm(temp, { recursive: true, force: true });
}
