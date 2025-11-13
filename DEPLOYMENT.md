# GitHub Pagesへのデプロイ手順

## 前提条件
- GitHubリポジトリ `hornet0018/ble-pics-webapp` が作成されていること
- ローカルでgitが設定されていること

## デプロイ手順

### 1. リポジトリの設定確認
```bash
git remote -v
```
originがhttps://github.com/hornet0018/ble-pics-webapp.git であることを確認

### 2. 変更をコミット＆プッシュ
```bash
# すべてのファイルをステージング
git add .

# コミット
git commit -m "feat: React + Web Bluetooth による PICS 信号監視アプリを実装"

# developブランチにプッシュ
git push origin develop
```

### 3. GitHub Pages の設定（初回のみ）

GitHubリポジトリのページで:
1. `Settings` → `Pages` に移動
2. `Source` を `GitHub Actions` に変更
3. 自動的に `.github/workflows/deploy.yml` が検出される

### 4. デプロイの確認

- プッシュ後、`Actions` タブでワークフローの実行状況を確認
- ビルドが成功すると、https://hornet0018.github.io/ble-pics-webapp/ にデプロイされる

## ローカルテスト

### 開発サーバー起動
```bash
npm run dev
```
http://localhost:5173/ble-pics-webapp/ でアクセス

### プロダクションビルド
```bash
npm run build
```

### ビルド結果のプレビュー
```bash
npm run preview
```

## 注意事項

### Web Bluetooth API の制約
- **HTTPS必須**: localhostを除き、HTTPS接続が必要
- **対応ブラウザ**: Chrome、Edge、Opera（Chromiumベース）
  - Firefox: フラグ設定が必要
  - Safari: 未対応
  - iOS Safari: 未対応

### トラブルシューティング

#### ビルドエラーが出る場合
```bash
# 依存関係を再インストール
rm -rf node_modules package-lock.json
npm install
```

#### デプロイが失敗する場合
1. GitHub Actions のログを確認
2. `vite.config.js` の `base` 設定が `/ble-pics-webapp/` になっているか確認
3. リポジトリの `Settings` → `Pages` で GitHub Actions が有効か確認

#### BLE接続できない場合
1. HTTPSでアクセスしているか確認（GitHub Pagesは自動的にHTTPS）
2. ブラウザがWeb Bluetooth APIに対応しているか確認
3. デバイスのBluetoothが有効か確認
4. ブラウザのコンソールでエラーメッセージを確認

## 開発tips

### HMR（Hot Module Replacement）
開発中は自動的にブラウザがリロードされます

### コードフォーマット
必要に応じて `.prettierrc` や `.eslintrc` を追加してください

### TypeScript化
より型安全にしたい場合は、ファイルを `.jsx` → `.tsx` に変更し、
`package.json` に TypeScript の依存関係を追加してください

## 参考リンク

- [Web Bluetooth API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)
