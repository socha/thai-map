# モバイルUI見直しメモ

## v23：Google検索ボタンと飲食店情報

施設名リンクに加え、全項目に緑色の「Google検索」ボタンを配置。複合項目の選択を変えるとGoogle検索と地図の両方が選択先へ切り替わる。全文を読む導線は保持。両版に8件ずつ、計16件の飲食店・カフェ・フードコートを追加し、支店名を使った検索・地図確認・ルート追加につなぐ。追加店舗の参照先は各地域の「施設・街の案内」に掲載する。

## v22：施設の連続閲覧と検索

施設ごとの開閉操作が探索を遅らせるという利用者のフィードバックにより、両版の施設カードを常時全文表示へ変更。名称をGoogle検索リンクにし、複合見出しも個々の施設名から直接検索できる。検索は新しいタブに開き、元の一覧を読み続けられる。地図・ルート・比較を各項目の直下に配置し、重複した追加ボタンを整理。街の背景説明など補助情報は開閉式を維持する。説明文の削減は行わない。

共通描画は `facility-list.js`。パタヤ版の検索対象はパタヤを指定する。全65地域の本文保持・検索先・操作・幅を `verify_facility_reading.py` で検証する。以下は従来の検討記録であり、施設ごとの折りたたみはv22で置き換えた。

確認日：2026-12-28。日本語サイトだけでなく、海外向けの公開ページと公式ヘルプで操作の流れを比較しました。ログイン後の全画面やインストール済みネイティブアプリを実機検証したものではありません。

| 比較したサービス | 公開情報から確認した導線 | このサイトへの反映 |
| --- | --- | --- |
| [Google Maps](https://support.google.com/maps/answer/7280933?co=GENIE.Platform%3DAndroid&hl=en) | 検索・地図上の場所 → 場所の情報 → 保存。リストのハンドルを押して順番を変更 | 地図の上に検索を配置。施設カードの「＋」から確認・追加へ。ルートは番号とドラッグハンドルを併記 |
| [Airbnb](https://www.airbnb.com/help/article/479) | 検索後に Filters から必要な条件を選んで候補を絞る | 最初は検索と地図を優先。詳細な絞り込みは開閉式。適用中の条件と解除は常に確認可能 |
| [Tripadvisor Trips](https://www.tripadvisor.com/Trips) | 保存した場所を旅の計画にまとめる入口を独立させる | 「保存した場所」と「訪問順のルート」を分け、保存場所からもルートへ追加可能 |
| [Wanderlog](https://wanderlog.com/blog/2024/10/14/is-there-a-free-trip-planner/) | 検索した場所を地図に出し、訪問先をドラッグで日程に組み込む | 地点番号と地図を対応付け、順番変更・逆順・経路再検索を同じルート画面で行う |

他社のロゴ・画面画像・レビュー・評価点は転用していません。予約や有料プランの機能も追加していません。

## 情報の優先順位

1. **探す**：スマホでは地域検索・施設検索を地図より上へ。主要操作は画面下の固定ナビから利用。
2. **比較する**：地域は短い説明、施設は名称＋説明の冒頭をカードに表示。施設名や本文で地域内を絞り込める。
3. **詳しく見る**：施設の説明は文ごとに区切り、全文は開閉式。「街の紹介」「歩き方」「訪問時のヒント」も必要なときだけ開く。
4. **計画に入れる**：施設カードの「＋」から検索候補の位置を確認してルートへ。複数施設を含む見出しは施設選択を表示する。
5. **移動する**：ルート地図に順番と道路の経路を表示。Googleマップへのリンクも用意。

バンコクのメイン地図・詳細地図・ルート地図は `details` 要素の中に入れていません。説明を折りたたんでも地図は閉じません。地図／一覧の明示的な表示切り替えは継続しています。

## 文章と施設情報

- 既存の52地域の説明を保持。地域の要点を冒頭に出し、詳しい文章を読む前に街の特徴をつかめるようにした。
- 施設カードは既存説明の最初の一文を抜き出して提示し、全文は文単位に分けた。新しい営業時間・料金・口コミ評価を推測で付け足してはいない。
- 施設ごとの地図リンクとルート追加を同じカードに配置。施設座標は検索候補で確認し、地域の代表座標で代用しない。
- Googleマップは施設名で検索し、現在の営業・経路は外部で確認可能。公式情報への既存リンクも残している。

## 操作と検証

アイコンには操作名の `aria-label` とツールチップを付け、標準のボタン・開閉要素・入力欄を使う。音声入力は検索と旅メモに対応し、認識結果の確認後に反映する。メモは既存の内容を残して追記する。

画面幅320〜1440pxのはみ出し、開閉と地図の独立、施設絞り込み、アイコンからの保存、検索、Cookie、ルート並べ替え、現在地、音声認識イベントをブラウザで検証する。音声認識の実際の精度は利用端末とブラウザのサービスに依存する。

390×844px、同じ位置情報・52地域の条件で、公開中の改修前版（v17）と改修後を比較した。初期ページ全体の高さは14,494pxから1,489px、検索欄の上端は約1,061pxから約101pxになった。地域データは削除しておらず、52件を一覧内でスクロールできる。これはページ外側の縦移動量の比較で、操作回数やユーザーテストの成功率を測ったものではない。

## 追加改善（v20）

新たに [Google MapsのAndroid向けカテゴリー探索](https://support.google.com/maps/answer/4610185?co=GENIE.Platform%3DAndroid) と [Airbnbの比較機能](https://www.airbnb.com/help/article/4274) を確認。前者は検索バー付近の目的別カテゴリー、後者は見どころ・場所などを共通の項目で横並びにする導線が参考になる。Airbnbの当該ヘルプは米国内の住宅向け機能と説明している。このサイトでは宿泊予約やAIによる口コミ評価を再現せず、既存ガイドの施設情報を比較する形にした。

- 地図の上に「寺院・歴史／食・市場／カフェ／買い物／緑・水辺」を置き、絞り込みパネルを開かずに探索できる。
- 施設を最大3件選び、エリア・見どころ・楽しみ方・周辺の回り方を比較。別の地域の施設も混ぜられる。比較表から位置を確認し、ルートへ追加できる。
- 詳細画面下部に戻る・比較・ルートの操作を固定。長い説明を読んでも先頭に戻らず操作できる。
- 歩き方と訪問時のヒントを一文ずつ箇条書きにした。元の文章は削除していない。
- 複数施設を含む見出しは、施設・駅・通りごとの選択肢に分離。名称内の中黒は保持し、選んだ場所に合わせて地図リンクを更新する。
- 比較候補はページ内の一時状態。保存したい旅程は既存のCookie保存ルートへ入れる。名称・説明だけから営業時間、価格、評価、移動時間を補ってはいない。


## v24: Local shops and wider Pattaya coverage (2026-12-28)

Added 6 Bangkok restaurants and 7 Pattaya-area restaurants/cafes, including
independent and family-run businesses. Ownership is attributed only where
supported; the list also contains regional multi-location restaurants.
Source links are recorded in each area guide. No fixed hours or prices added.

Pattaya now has 17 areas and 46 facility entries. New areas: Mabprachan Lake,
Ban Amphur, Sattahip and Si Racha. Initial map fits all areas; GPS does not
move it automatically. Photon bbox: 100.68,12.55,101.15,13.25. Japanese aliases
and branch-specific search names accompany all added facilities. Outlying
areas use searchCity in Google search/maps and comparison links.

Day-trip suggestions group east, south and north destinations for motorcycle
travel. Routing remains OSRM walking/driving, with a visible limitation note:
motorcycle access restrictions are not represented. New Pattaya itineraries
default to driving; existing saved travel modes are preserved. No storage
schema or cookie path changed. Favorites accept all 17 area IDs.

Validation: 69 area dialogs, full facility copy, Google buttons/new tabs,
selected map/route targets, responsive widths 320-1440, initial map extent
with remote GPS, Japanese search bbox, saved favorites including ID 17,
preserved walking cookie, boat guard, and cross-edition storage isolation.


## v25：手頃な食事を優先（2026-12-28）

ユーザーの継続的な編集方針：飲食情報は安い店を多く掲載する。高級な飲食店は不要。
バンコク・パタヤそれぞれ11件の食堂・麺店・市場等を追加。ホテル内ダイニング、
高価格帯の専門店などの掲載を整理し、施設そのものの地図上の目印は維持する。
各項目に料理、普通盛りや一皿料理の選び方、支店・地域の区別、情報源を記載。
価格は推測で一律に付けない。確認できた99バーツの掲載例は確認年月・飲み物別・
現地価格優先を明記。営業時間や最安を断定しない。

既存の絞り込みに「安い食事」を追加。説明の「手頃な食事｜」を含む地域を抽出し、
URLのtheme=budgetで状態を共有できる。新規22件に加え、既存のピア21等も対象。
地域ID・保存スキーマ・Cookieパス・利用者が保存した店やルートは変更しない。
公開の施設項目数：バンコク179件、パタヤ47件（景勝地や複合施設も含む）。
検証：全69地域の詳細、検索リンク、22件の日本語検索変換、安い食事の絞り込み、
高級飲食店の非掲載、スマホ表示、パタヤの地図範囲と保存データの保持。


## v26：一皿料理の追加（2026-12-29）

安い店の情報をさらに増やす依頼により、バンコク・パタヤ各6件、計12件を追加。
前回の22件と合わせて34件の手頃な食事先を追加した。個人店だけでなく、
安価な料理を選べるフードコートや同一店の別支店も含む。
新規施設は「手頃な食事｜」を付け、既存の「安い食事」絞り込み対象にする。
小鉢麺の価格と一食分の合計、白粥のみの価格とおかず代を区別する。
パナンの公式掲載例は鶏ガパオご飯75バーツ・豚チャーハン小77バーツ。
確認年月日、飲み物別を明記。古い記事の価格は現在価格として転記しない。
既存の高級飲食店の除外方針は継続。保存データ・地図範囲・地域IDは変更なし。
施設項目数はバンコク185、パタヤ53（景勝地・複合施設も含む）。
追加12件の日本語検索名・単一施設の選択肢・情報源・キャッシュ版を更新。
