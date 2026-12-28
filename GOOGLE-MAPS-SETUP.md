# Google連携の初回設定

実装日: 2026-12-29。APIキー未設定時は既存のPhoton / OpenStreetMap / OSRMで動作します。Google連携のUI・保存・共有はテスト用SDKで検証しています。実際のGoogle APIによるホテル検索とGoogle背景地図の描画は、有効なキーを設定してから検証する必要があります。

## 初回だけ必要な設定

1. [Google Cloud](https://console.cloud.google.com/)でプロジェクトを選択・作成し、課金アカウントを関連付けます。
2. Maps JavaScript API、Places API (New)、Routes APIを有効にします。
3. ブラウザ用APIキーを作り、アプリケーション制限を「ウェブサイト」に設定します。許可する参照元は `https://socha.github.io/*`。ブラウザが送るRefererからページのパスが省略される場合があるため、ホスト単位で制限します。開発用キーは別にして `http://127.0.0.1:8765/*` を許可します。API制限も上記3つに絞ります。
4. 各APIの割当上限を設定します。予算通知だけでは利用は止まりません。以下の注意を確認してください。
5. [このリポジトリのActions Secrets](https://github.com/socha/thai-map/settings/secrets/actions)へ `GOOGLE_MAPS_API_KEY` という名前でキーを保存します。チャットやソースコードへキーを貼る必要はありません。
6. 実検索・背景地図の確認後、Repository variable `GOOGLE_MAPS_ENABLED` を `true` にし、[公開ワークフロー](https://github.com/socha/thai-map/actions/workflows/pages.yml)を実行します。以後はmainへの更新で自動公開されます。

この初回設定はGoogleの課金アカウント所有者の操作が必要です。サイトを閲覧する人のログインや、日常の改修ごとの認証は不要です。

ブラウザ用キーは公開ページの通信から確認できる性質があります。GitHub SecretはGit履歴・作業ログへの混入を防ぎますが、公開ページ内でキーを秘密にする仕組みではありません。参照元・API・割当の制限が必要です。

## 料金と上限

- 施設の名称・住所・位置を取得するText Search Proは、調査時点で月5,000件の無料枠。検索のたびに毎文字の候補取得は行わず、検索ボタン押下時のみ呼び出します。
- 保存した施設を再表示するPlace Details Proも別の月5,000件枠です。同じページ内でホテル一覧・ルートが同じ施設を参照する場合は取得をまとめます。
- 月5,000件の区分だけを呼ぶメソッドは、日161件以下なら31日でも4,991件になります。ただし請求先アカウントの他プロジェクトからの利用も含めて確認が必要です。
- 地図表示（Dynamic Maps）、Routesは別料金区分・別無料枠です。メイン地図以外に詳細・検索候補・ルートの地図を開くと、地図ロードが増えます。
- Routesは地点数や指定機能により料金区分が変わる場合があります。全区分を確認してから割当を決めます。
- 無料枠を超えない制限を設定した場合、上限到達後は機能が停止します。「無制限で無料」ではありません。クライアント側の回数カウンターは課金防止策にしていません。

最新の[料金表](https://developers.google.com/maps/billing-and-pricing/pricing)、[Placesの割当説明](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing)、[費用管理](https://developers.google.com/maps/billing-and-pricing/manage-costs)を確認してください。

## 実装・互換性

- `map-services.js`: Google SDKの読み込み、場所検索、施設IDからの復元、Google Routesの呼び出し。
- Google検索では入力した日本語・英語・タイ語をそのまま送信します。各都市の範囲は優先地域に使い、範囲外のホテルを除外しません。
- 地図はGoogle Maps JavaScript APIをGoogleMutant 0.15.0経由で表示し、従来の地域ラベル、GPS、保存ピン、ルート編集を維持します。依存ライブラリは `vendor/google-mutant/` にライセンス付きで保存しています。
- Google施設の識別子は `G:PlaceID`。従来の `N` / `W` / `R` 識別子と共存します。既存Cookie名・都市別パスを保持します。
- Google施設のCookieは識別IDのみ。ルート・共有では識別ID、訪問順、利用者が入力したルート名を保存します。取得した名称・住所・座標はメモリ上に限り、ファイル・共有URL・Cookieに含めません。
- 復元に失敗しても識別IDと順序を残し、再読み込みボタンを表示します。位置が未取得のピンを緯度0・経度0へ表示しません。
- Googleモードの検索・経路が失敗しても、黙って別データ源に切り替えません。Googleの施設データをOSRMへ送信しません。
- Googleが無効なサイトでGoogle施設を含む共有ルートを開く場合、識別IDは保持できますが、名称・位置の復元は有効化までできません。
- `privacy.html` に公開の利用条件・プライバシー説明があります。

## 有効化前の実機確認

1. Tonsoi Hathairatを検索し、目的のホテルの名称・住所・位置が一致することを確認します。Google Hotelsの掲載だけで検索APIの成功を判断しません。
2. 日本語のホテル・施設名、タイ語名、同名の別支店、検索結果0件を確認します。
3. バンコク・パタヤのメイン・詳細・検索候補・ルート地図でGoogleロゴと地図の出典表示、ズーム・ドラッグ・GPSを確認します。
4. 保存、再読み込み、ドラッグ順序変更、共有の受け取り、実際の経路検索を確認します。
5. API制限・割当と請求レポートで、想定したAPI・料金区分だけが使用されていることを確認します。

設定を無効に戻す場合は `GOOGLE_MAPS_ENABLED=false` で再公開します。Googleの識別IDは残るので、再有効化後に復元できます。
