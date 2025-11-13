# BLE PICS 信号監視 Web アプリ

Web Bluetooth APIを使用した高度化PICS（歩行者等支援情報通信システム）のBLEアドバタイズ信号監視アプリケーションです。

## 🌟 機能

- **リアルタイム信号監視**: BLEアドバタイズから歩行者信号の状態をリアルタイムで表示
- **信号履歴**: 過去30秒間の信号変化を記録・表示（最大5件）
- **パケット解析**: 受信したPICSデータの16進ダンプと解析結果を表示
- **レスポンシブデザイン**: スマートフォンからPCまで対応

## 📋 必要要件

- **ブラウザ**: Chrome、Edge、Opera など Web Bluetooth API をサポートするブラウザ
  - [Web Bluetooth API 対応状況](https://caniuse.com/web-bluetooth)
- **接続**: HTTPS または localhost（Web Bluetooth APIの制約）
- **デバイス**: Bluetooth LE対応デバイス

## 🚀 使い方

### オンライン版（GitHub Pages）

https://hornet0018.github.io/ble-pics-webapp/

にアクセスして「スキャン開始」ボタンをクリックしてください。

### ローカル開発

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev

# ビルド
npm run build

# プレビュー
npm run preview
```

## 📦 PICS データ形式

### メッセージタイプ

- **Type 0**: 識別子情報
- **Type 1**: 位置情報（緯度・経度）
- **Type 2**: 歩行者信号情報

### 信号状態

| コード | 状態 | 表示 |
|--------|------|------|
| 0 | NoSignal | (空白) |
| 1 | Red | 🔴 |
| 2 | BlinkGreen | 🟢(B) |
| 3 | Green | 🟢 |
| 4 | None | ・ |

## 🛠️ 技術スタック

- **フレームワーク**: React 18
- **ビルドツール**: Vite 5
- **API**: Web Bluetooth API
- **デプロイ**: GitHub Pages
- **言語**: JavaScript (ES6+)

## 📝 注意事項

- Web Bluetooth APIはHTTPS接続またはlocalhostでのみ動作します
- すべてのブラウザで動作するわけではありません（主にChromiumベース）
- iOS Safariは現在Web Bluetooth APIをサポートしていません
- デバイスによってはスキャン開始時にペアリング画面が表示されます

## 🔧 開発

### プロジェクト構造

```
ble-pics-webapp/
├── src/
│   ├── App.jsx              # メインコンポーネント
│   ├── App.css              # スタイルシート
│   ├── main.jsx             # エントリーポイント
│   ├── index.css            # グローバルスタイル
│   └── utils/
│       ├── bleScanner.js    # BLEスキャン機能
│       └── picsParser.js    # PICSデータ解析
├── index.html               # HTMLテンプレート
├── vite.config.js           # Vite設定
└── package.json             # 依存関係
```

### GitHub Pagesへのデプロイ

このリポジトリは自動的にGitHub Pagesにデプロイされます：

1. `main` または `develop` ブランチにプッシュ
2. GitHub Actionsが自動的にビルド＆デプロイ
3. https://hornet0018.github.io/ble-pics-webapp/ で公開

手動デプロイ:
```bash
npm run deploy
```

## 📜 ライセンス

MIT License

## 🤝 貢献

プルリクエストを歓迎します！

---

**Manufacturer ID**: 0x01CE (PICS用)