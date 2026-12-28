# Pattaya area guide

Public URL: https://socha.github.io/thai-map/pattaya/

Edition v23 adds an explicit Google Search button to every entry and 8 named
dining destinations, bringing this edition to 35 entries in 13 areas. Branch
names, Japanese search aliases and official reference links are included.

Content edition p2 (2026-12-28): all 13 areas expanded. Detail copy totals
12,266 Japanese characters (mean 944 per area, range 863–1,099), compared with
the Bangkok edition's mean of 712. The measure includes overview, destination
names/descriptions, walking plan, visit tips and the additional-places paragraph;
it excludes navigation, references and repeated card previews. The p1 total was
6,352. The 27 destinations and their search aliases remain the same.

Initial edition: 13 travel areas, 27 named destinations. The guide uses original
Japanese descriptions with source links on each area detail. Area markers are
representative locations, not entrance coordinates. Saved facilities always use
coordinates from a user-selected search result.

This edition has its own scripts, data, Photon bounding box and storage names.
Leaflet and `../styles.css` are shared with the Bangkok edition. Changes to shared
assets must be checked in both editions. Keep script version queries updated.

Cookies use `pattaya_…` names and this directory's Path; favorite areas use
`pattaya-saved-areas` in localStorage. Route file/link format remains version 1,
compatible with the Bangkok edition. Import is explicit and previewed.

Mainland/Ko Lan routes require boat travel. The route planner detects a mixture
of stops inside and outside the approximate Ko Lan bounding rectangle and asks
the user to split their road itinerary. It does not supply ferry schedules.

Local design documents are stored outside the published tree:
`DESIGN.md`, `PATTAYA-DESIGN.md`. Local checks: `verify_pattaya.py` and
`verify_sharing.py`, each accepting a base URL. `build_pattaya.py` generated the
initial edition from the Bangkok v21 shell; rerunning it overwrites generated
Pattaya files and should not be done after manual edits without reviewing them.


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
