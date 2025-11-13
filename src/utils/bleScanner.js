// Web Bluetooth API を使用した BLE スキャン

const PICS_MANUFACTURER_ID = 0x01CE;

/**
 * Web Bluetooth がサポートされているかチェック
 * @returns {boolean} サポート状況
 */
export function isBluetoothSupported() {
  return 'bluetooth' in navigator;
}

/**
 * BLE デバイスをスキャン開始
 * @param {Function} onData - データ受信時のコールバック
 * @returns {Promise<Object>} デバイスオブジェクト
 */
export async function startBleScan(onData) {
  if (!isBluetoothSupported()) {
    throw new Error('このブラウザはWeb Bluetooth APIをサポートしていません。Chrome、Edge、Operaなどをお使いください。');
  }

  try {
    // デバイスを要求
    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { manufacturerData: [{ companyIdentifier: PICS_MANUFACTURER_ID }] }
      ],
      optionalServices: []
    });

    console.log('デバイス選択:', device.name);

    // アドバタイズメントの監視を開始
    device.addEventListener('advertisementreceived', (event) => {
      handleAdvertisement(event, onData);
    });

    await device.watchAdvertisements();
    
    return device;
  } catch (error) {
    console.error('BLEスキャンエラー:', error);
    throw error;
  }
}

/**
 * アドバタイズメントデータを処理
 * @param {Event} event - advertisementreceived イベント
 * @param {Function} onData - データ処理コールバック
 */
function handleAdvertisement(event, onData) {
  const manufacturerData = event.manufacturerData;
  
  for (const [key, value] of manufacturerData) {
    if (key === PICS_MANUFACTURER_ID) {
      const data = new Uint8Array(value.buffer);
      onData(data, event.device, event.rssi);
      break;
    }
  }
}

/**
 * スキャンを停止
 * @param {Object} device - デバイスオブジェクト
 */
export async function stopBleScan(device) {
  if (device && device.watchingAdvertisements) {
    try {
      await device.unwatchAdvertisements();
      console.log('スキャン停止しました');
    } catch (error) {
      console.error('スキャン停止エラー:', error);
    }
  }
}
