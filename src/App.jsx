import { useState, useEffect, useCallback } from 'react';
import { startBleScan, stopBleScan, isBluetoothSupported } from './utils/bleScanner';
import { processPics, getStateSymbol, toHexString } from './utils/picsParser';
import './App.css';

function App() {
  const [device, setDevice] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [latestInfo, setLatestInfo] = useState(null);
  const [latestRaw, setLatestRaw] = useState(null);
  const [latestTimestamp, setLatestTimestamp] = useState(null);
  const [lastSignalInfo, setLastSignalInfo] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [rssi, setRssi] = useState(null);

  // データ受信コールバック
  const handleData = useCallback((data, device, rssi) => {
    try {
      const picsInfo = processPics(data);
      const timestamp = new Date();

      setLatestInfo(picsInfo);
      setLatestRaw(data);
      setLatestTimestamp(timestamp);
      setRssi(rssi);

      // Type2のときのみ信号情報を保持
      if (picsInfo.message_type === 2) {
        setLastSignalInfo(picsInfo);
        
        const s1 = picsInfo.pedestrian_signals[0];
        const s2 = picsInfo.pedestrian_signals[1];
        
        setHistory(prev => {
          const newHistory = [...prev, { time: timestamp, s1, s2 }];
          // 最新5件のみ保持
          return newHistory.slice(-5);
        });
      }
    } catch (err) {
      console.error('データ解析エラー:', err);
    }
  }, []);

  // スキャン開始
  const handleStartScan = async () => {
    setError(null);
    try {
      const bleDevice = await startBleScan(handleData);
      setDevice(bleDevice);
      setIsScanning(true);
    } catch (err) {
      setError(err.message);
      console.error('スキャン開始エラー:', err);
    }
  };

  // スキャン停止
  const handleStopScan = async () => {
    if (device) {
      await stopBleScan(device);
      setDevice(null);
      setIsScanning(false);
    }
  };

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (device) {
        stopBleScan(device);
      }
    };
  }, [device]);

  // 過去30秒のデータをフィルタ
  const recentHistory = history.filter(entry => {
    const now = new Date();
    return (now - entry.time) <= 30000; // 30秒
  });

  // タイムスタンプフォーマット
  const formatTime = (date) => {
    if (!date) return '';
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    const s = date.getSeconds().toString().padStart(2, '0');
    const ms = date.getMilliseconds().toString().padStart(3, '0');
    return `${h}:${m}:${s}.${ms}`;
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚦 BLE PICS 信号監視</h1>
        {!isBluetoothSupported() && (
          <div className="warning">
            ⚠️ このブラウザはWeb Bluetooth APIをサポートしていません。
            Chrome、Edge、Operaなどをお使いください。
          </div>
        )}
      </header>

      <div className="controls">
        {!isScanning ? (
          <button 
            onClick={handleStartScan} 
            className="btn-primary"
            disabled={!isBluetoothSupported()}
          >
            📡 スキャン開始
          </button>
        ) : (
          <button onClick={handleStopScan} className="btn-danger">
            ⏹️ スキャン停止
          </button>
        )}
      </div>

      {error && (
        <div className="error">
          ❌ エラー: {error}
        </div>
      )}

      {isScanning && (
        <>
          {/* リアルタイム信号表示 */}
          <section className="signal-monitor">
            <h2>リアルタイム PICS 信号監視</h2>
            <table className="signal-table">
              <thead>
                <tr>
                  <th>時刻(ms)</th>
                  <th>東西</th>
                  <th>南北</th>
                  <th>残り(東西,南北)</th>
                  {rssi !== null && <th>RSSI</th>}
                </tr>
              </thead>
              <tbody>
                {lastSignalInfo ? (
                  <tr>
                    <td>{formatTime(latestTimestamp)}</td>
                    <td className="signal-cell">
                      {getStateSymbol(lastSignalInfo.pedestrian_signals[0].signal_state)}
                    </td>
                    <td className="signal-cell">
                      {getStateSymbol(lastSignalInfo.pedestrian_signals[1].signal_state)}
                    </td>
                    <td>
                      ({lastSignalInfo.pedestrian_signals[0].remaining_time},
                      {lastSignalInfo.pedestrian_signals[1].remaining_time})
                    </td>
                    {rssi !== null && <td>{rssi} dBm</td>}
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="5" className="waiting">受信待ち...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* 解析結果モニタ */}
          {latestInfo && (
            <section className="packet-monitor">
              <h2>高度化PICS アドバタイズ受信モニタ</h2>
              <div className="packet-info">
                <div className="info-line">
                  <strong>[受信時刻]</strong> {formatTime(latestTimestamp)}
                </div>
                <div className="info-line">
                  <strong>[Raw Packet 16進ダンプ]</strong>
                  <div className="hex-dump">{toHexString(latestRaw)}</div>
                </div>
                <div className="info-line">
                  <strong>[解析結果]</strong>
                  <pre className="json-output">
                    {JSON.stringify(latestInfo, null, 2)}
                  </pre>
                </div>
              </div>
            </section>
          )}

          {/* 履歴表示 */}
          {recentHistory.length > 0 && (
            <section className="history">
              <h2>過去30秒間の信号履歴（最大5件）</h2>
              <table className="signal-table">
                <thead>
                  <tr>
                    <th>時刻</th>
                    <th>東西</th>
                    <th>南北</th>
                    <th>残り時間</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHistory.map((entry, idx) => (
                    <tr key={idx}>
                      <td>{formatTime(entry.time)}</td>
                      <td className="signal-cell">
                        {getStateSymbol(entry.s1.signal_state)}
                      </td>
                      <td className="signal-cell">
                        {getStateSymbol(entry.s2.signal_state)}
                      </td>
                      <td>
                        ({entry.s1.remaining_time},{entry.s2.remaining_time})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      <footer className="app-footer">
        <p>Web Bluetooth API を使用したPICS信号監視システム</p>
        <p className="note">
          ⚠️ HTTPS接続またはlocalhostでのみ動作します
        </p>
      </footer>
    </div>
  );
}

export default App;
