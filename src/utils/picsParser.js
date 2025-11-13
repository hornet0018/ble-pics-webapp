// PICS データ解析ユーティリティ

/**
 * PICS アドバタイズデータを解析
 * @param {Uint8Array} data - BLEアドバタイズデータ
 * @returns {Object} 解析結果
 */
export function processPics(data) {
  const picsInfo = {};
  const msgType = data[2];
  picsInfo.message_type = msgType;
  picsInfo.message_id = data[3];
  
  // Intersection ID (4バイト)
  const intersectionIdBytes = data.slice(6, 10);
  picsInfo.intersection_id = Array.from(intersectionIdBytes)
    .map(b => b.toString(16).toUpperCase().padStart(2, '0'))
    .join('');

  if (msgType === 0) {
    // Type 0: Identifier
    const identifierBytes = data.slice(10, 24);
    const decoder = new TextDecoder('utf-8');
    picsInfo.identifier = decoder.decode(identifierBytes).replace(/\0/g, '').trim();
  } else if (msgType === 1) {
    // Type 1: 位置情報
    const latBytes = data.slice(10, 14);
    const lonBytes = data.slice(14, 18);
    
    const latView = new DataView(new Uint8Array(latBytes).buffer);
    const lonView = new DataView(new Uint8Array(lonBytes).buffer);
    
    picsInfo.latitude = latView.getInt32(0, false) / 1_000_000;
    picsInfo.longitude = lonView.getInt32(0, false) / 1_000_000;
  } else if (msgType === 2) {
    // Type 2: 歩行者信号情報
    const pedestrianSignals = [];
    
    for (let i = 0; i < 6; i++) {
      if (10 + i < data.length) {
        const signalByte = data[10 + i];
        const remainingTime = (signalByte >> 4) & 0x0F;
        const signalState = signalByte & 0x0F;
        
        pedestrianSignals.push({
          remaining_time: remainingTime >= 8 ? -1 : remainingTime + 1,
          signal_state: getSignalStateName(signalState)
        });
      }
    }
    
    picsInfo.pedestrian_signals = pedestrianSignals;
  }
  
  return picsInfo;
}

/**
 * 信号状態コードから状態名を取得
 * @param {number} state - 信号状態コード
 * @returns {string} 信号状態名
 */
function getSignalStateName(state) {
  const states = {
    0: 'NoSignal',
    1: 'Red',
    2: 'BlinkGreen',
    3: 'Green',
    4: 'None'
  };
  return states[state] || 'Unknown';
}

/**
 * 信号状態に対応する絵文字を取得
 * @param {string} state - 信号状態名
 * @returns {string} 絵文字
 */
export function getStateSymbol(state) {
  const symbols = {
    'NoSignal': ' ',
    'Red': '🔴',
    'BlinkGreen': '🟢(B)',
    'Green': '🟢',
    'None': '・',
    'Unknown': '?'
  };
  return symbols[state] || '?';
}

/**
 * バイト配列を16進数文字列に変換
 * @param {Uint8Array} data - バイト配列
 * @returns {string} 16進数文字列
 */
export function toHexString(data) {
  return Array.from(data)
    .map(b => b.toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');
}
