'use strict';

// Search aliases only: results and coordinates always come from the live provider.
// Do not replace unknown names or infer a hotel branch from a brand name.
const JAPANESE_PLACE_NAMES = [
["アイサロッディー（ターニー通り）", "Aisa Rot Dee Thanon Tani"],["ニポンオーチャーロット（マンコン通り）", "นิพนธ์โอชารส ถนนมังกร"],["ティーティアオトゥップ（サトーン）", "ตี๋เตี๋ยวตึ้บสาทร"],["フライドチキンアットチットロム（ランスアン）", "Fried Chicken At Chit Lom Langsuan"],["パーヤイのヤムネームカオトート（ペッチャブリー5）", "ยำแหนมข้าวทอด ป้าใหญ่ เพชรบุรี 5"],["ターニーカオムーデーン（アーリー店）", "ธานี ข้าวหมูแดง หมูกรอบ อารีย์"],["ポープラティープ（サパーンクワイ店）", "ป.ประทีปก๋วยเตี๋ยวเรือ สะพานควาย"],["カオゲーンスアンチャトゥチャック（カムペーンペット側）", "ร้านข้าวแกง สวนจตุจักร ถนนกำแพงเพชร"],["クイジャップスックラーワン（テーチャワニット通り）", "ก๋วยจั๊บสุขลาวัลย์ เตชะวนิช"],["ゲートティアオ（セントラルラートプラーオ店）", "Kate Teaw Thai Boat Noodles Central Ladprao"],["フードアベニュー（ビッグCプレイスラチャダー）", "Food Avenue Big C Place Ratchada"],["プーイェンタフォー（ラマ9）", "ปุ๊ เย็นตาโฟ พระราม 9"],["トゥックレディー（フードランドスクンビット5）", "Took Lae Dee Foodland Sukhumvit 5"],["シェルポーチャナー（オンヌット）", "เชลล์โภชนา อ่อนนุช"],["ティアオトムセン（クンイム市場）", "เตี๋ยว ต้มเส้น ตลาดคุณยิ้ม อุดมสุข"],["ハイラム鶏飯（ラチャウィニットバンケーオ前）", "ข้าวมันไก่ไหหลำ ราชวินิตบางแก้ว"],["ゴーブーン（オンヌット65〜67）", "โกเบิ้ล ก๋วยเตี๋ยวเรืออยุธยา อ่อนนุช ลาดกระบัง"],["チュラ22鶏飯（ハッピーランドサーイ1）", "ข้าวมันไก่จุฬา 22 แฮปปี้แลนด์สาย 1"],["ウアン鶏飯パイキアオ卵麺（フアマーク29）", "ร้านอ้วนข้าวมันไก่ตอน บะหมี่ไผ่เขียว หัวหมาก29"],["ナムサイハイソー（三色カオモックガイミンブリー市場）", "ข้าวหมกไก่สามสี น้ำใสไฮโซ ตลาดมีนบุรี"],["ルンジャイダックヌードル（プラチャーサムラーン）", "ก๋วยเตี๋ยวเป็ดลุงใจ ประชาสำราญ หนองจอก"],["バミーロンティアム（クーボン店）", "บะหมี่โรงเตี๊ยม คู้บอน"],["タム20（サーイマイ店）", "ตำ 20 เขตสายไหม"],["ナイリムサン鶏飯（ナウォン店）", "ข้าวมันไก่นายลิ่มซัง นาวงประชาพัฒนา"],["クンウィチャイのトムヤム麺（ラックシー）", "ก๋วยเตี๋ยวคุณวิชัย หลักสี่ ทุ่งสองห้อง"],["ルンパー鶏麺（パホンヨーティン55）", "ก๋วยเตี๋ยวไก่ลุงป้า พหลโยธิน 55"],["タラートプルーオーチャー（ラートヤー18）", "ตลาดพลูโอชา ลาดหญ้า 18"],["ポーンチャイカオムーデーン（ウォンウィアンヤイ）", "พรชัยข้าวหมูแดง วงเวียนใหญ่"],["ヒアビー鶏飯（トゥンマンコン4）", "เฮียบี ข้าวมันไก่ตอนสิงคโปร์ ทุ่งมังกร 4"],["メースワニーのカオムーデーン（バーンケー）", "ข้าวหมูแดงบางแค เจ้าเก่า แม่สุวรรณี"],["ジェックチュンのクイジャップ（ボロムラーチャチョンニー103）", "ก๋วยจั๊บน้ำใส ข้าวมันไก่ เจ็กชุง บรมราชชนนี 103"],["パッタイバーンナー（ペッカセーム69）", "ผัดไทยบ้านนา เพชรเกษม 69 บางบอน 3"],["ガパオカオブーム（プラヤーモン三差路）", "กะเพราข้าวบึ้ม สามแยกพระยามน บางบอน"],["メーラオーンのボートヌードル（アナーマイガームチャルーン25）", "ก๋วยเตี๋ยวเรือแม่ละออง อนามัยงามเจริญ 25"],["バーオウィー鶏飯（ラートブーラナ36付近）", "บ่าววีข้าวมันไก่ ราษฎร์บูรณะ 36"],["ルンルアン鶏飯（サートゥプラディット）", "รุ่งเรืองข้าวมันไก่ สาธุประดิษฐ์"],["チャルーンスックポーチャナー（プラチャーソンクロ）", "เจริญสุขโภชนา ประชาสงเคราะห์ 2386"],["ホーイカーヌードル（ミットマイトリー2）", "ก๋วยเตี๋ยวห้อยขา หนองจอก ฮาลาล มิตรไมตรี 2"],
["バミージャップガン（ジャルンクルン23）", "Bamee Jabkang Original"],["ナイエック（ヤワラート通り）", "Nai Ek Roll Noodle Yaowarat"],["セーウ（スクンビット48）", "Saew Sukhumvit 48"],["プーンシンカオマンガイ（ケーハーロムクラオ64）", "Poon Sin Hainanese Chicken Rice Kheha Rom Klao 64"],["ジェーモイキア（タラートノーイ）", "Jae Hmoy Kia Talat Noi"],["オンロックユン（ジャルンクルン通り）", "On Lok Yun Charoen Krung"],
["カオゲーンジェックプイ（マンコン通り）", "Khao Gaeng Jek Pui Mangkon Road"],["ソムタムジェーソー（ピパット2）", "Som Tam Jay So Phiphat 2"],["クワンヘンカオマンガイ（ペッチャブリー通り）", "Kuang Heng Pratu Nam Chicken Rice Phetchaburi Road"],["パーヤックボートヌードル（戦勝記念塔）", "Pa Yak Boat Noodle Ratchawithi 10"],["アーンクイッティアオクアガイ（ルアン通り）", "Ann Guay Tiew Kua Gai Luang Road"],["フードレジェンズ（MBK6階）", "Food Legends by MBK"],
["セープン（タナオ通り）", "Sae Phun Tanao Road"],["ナーンルーン市場（食事と甘味）", "Nang Loeng Market"],["カオゲーンラッタナー（ナーンルーン市場）", "Khao Kaeng Ratna Nang Loeng Market"],["ナンタタイデザート（ナーンルーン市場）", "Nanta Thai Dessert Nang Loeng Market"],["リムラオゴウ（ソンサワット通り）", "Lim Lao Ngow Song Sawat"],["ジョークプリンス", "Jok Prince Bang Rak"],["サグアンシー（ウィッタユ通り）", "Sanguan Sri Wireless Road"],["ゴーアンカオマンガイ（プラトゥーナム）", "Go Ang Kaomunkai Pratunam Phetchaburi"],["ルンルアントゥン（スクンビット26）", "Rung Rueang Tung Pork Noodle Sukhumvit 26"],["バミーコンセーリー（トンロー）", "Bamee Kon Sae Lee Thong Lo"],["ワンラン市場（食堂持ち帰り）", "Wang Lang Market"],
["ジェイファイ", "Jay Fai"],["ナイモンホイトート", "Nai Mong Hoi Thod"],["チャルーンセーンシーロム", "Charoen Saeng Silom"],["プラチャックペットヤーン", "Prachak Pet Yang"],["ワッタナーパーニット（エカマイ）", "Wattana Panich Ekkamai"],["フアンラムプーン（スアンパック通り）", "Huen Lamphun Suan Phak"],
["ティップサマイ（マハチャイ通り店）", "Thipsamai Maha Chai Road"],["グレイハウンドカフェ（サイアムセンター店）", "Greyhound Cafe Siam Center"],["ファクトリーコーヒー（パヤタイ店）", "Factory Coffee Phaya Thai"],["ピア21（ターミナル21アソーク）", "Pier 21 Terminal 21 Asok"],["ロースト（エムクオーティエ店）", "Roast EmQuartier"],["ロースト（ザコモンズトンロー店）", "Roast theCOMMONS Thonglor"],["スークサイアム（アイコンサイアム）", "SOOKSIAM ICONSIAM"],["ジンジャーファームキッチン（アイコンサイアム店）", "Ginger Farm Kitchen ICONSIAM"],
  ['王宮','Grand Palace'],['ワットプラケオ','Wat Phra Kaew'],['サナームルアン','Sanam Luang'],['ミュージアムサイアム','Museum Siam'],
  ['ワットサケット','Wat Saket'],['ワットトライミット','Wat Traimit'],['ワットマンコン','Wat Mangkon'],['ワットパクナム','Wat Paknam'],
  ['ジムトンプソンの家','Jim Thompson House'],['ジムトンプソン','Jim Thompson'],['エラワン廟','Erawan Shrine'],
  ['ルンピニー公園','Lumphini Park'],['ベンジャキティ公園','Benjakitti Park'],['ベンチャシリ公園','Benchasiri Park'],
  ['サイアムパラゴン','Siam Paragon'],['エムクオーティエ','EmQuartier'],['エンポリアム','Emporium'],['エムスフィア','EmSphere'],
  ['チャトゥチャック市場','Chatuchak Market'],['チャトチャック市場','Chatuchak Market'],['アジアティーク','Asiatique'],['リバーシティ','River City'],['マハナコン','Mahanakhon'],
  ['マンダリンオリエンタル','Mandarin Oriental'],['マンダリン','Mandarin'],
  ['オークラプレステージ','Okura Prestige'],['オークラ','Okura'],
  ['グランドニッコー','Grand Nikko'],['ニッコー','Nikko'],['日航','Nikko'],
  ['JALシティ','JAL City'],['ジャルシティ','JAL City'],
  ['シャングリラ','Shangri-La'],['ペニンシュラ','Peninsula'],
  ['ミレニアムヒルトン','Millennium Hilton'],['ダブルツリー','DoubleTree'],['ヒルトン','Hilton'],['コンラッド','Conrad'],['ウォルドーフアストリア','Waldorf Astoria'],
  ['マリオットマーキス','Marriott Marquis'],['マリオット','Marriott'],['マリオットホテル','Marriott Hotel'],
  ['コートヤード','Courtyard'],['シェラトン','Sheraton'],['ウェスティン','Westin'],['セントレジス','St Regis'],['リッツカールトン','Ritz Carlton'],['ルメリディアン','Le Meridien'],['ルネッサンス','Renaissance'],['アロフト','Aloft'],['フォーポインツ','Four Points'],
  ['ハイアットリージェンシー','Hyatt Regency'],['グランドハイアット','Grand Hyatt'],['パークハイアット','Park Hyatt'],['ハイアット','Hyatt'],
  ['インターコンチネンタル','InterContinental'],['ホリデイイン','Holiday Inn'],['ホリデーイン','Holiday Inn'],['クラウンプラザ','Crowne Plaza'],['キンプトン','Kimpton'],['ホテルインディゴ','Hotel Indigo'],
  ['ソフィテル','Sofitel'],['ソーフィテル','Sofitel'],['プルマン','Pullman'],['ノボテル','Novotel'],['ノヴォテル','Novotel'],['メルキュール','Mercure'],['イビス','Ibis'],['モーベンピック','Movenpick'],['モーヴェンピック','Movenpick'],
  ['アナンタラ','Anantara'],['アヴァニ','Avani'],['アバニ','Avani'],['バンヤンツリー','Banyan Tree'],['デュシタニ','Dusit Thani'],['デュシット','Dusit'],['センタラグランド','Centara Grand'],['センタラ','Centara'],['ケンピンスキー','Kempinski'],
  ['フォーシーズンズ','Four Seasons'],['ローズウッド','Rosewood'],['カペラ','Capella'],['スコータイ','Sukhothai'],['スコタイ','Sukhothai'],['アマンナイラート','Aman Nai Lert'],['チャトリウム','Chatrium'],['ラディソン','Radisson'],['モードサトーン','Mode Sathorn'],
  ['グランデセンターポイント','Grande Centre Point'],['グランドセンターポイント','Grande Centre Point'],['センターポイント','Centre Point'],['アスコット','Ascott'],['サマセット','Somerset'],['シタディーン','Citadines'],['サリル','Salil'],['ソラリア西鉄','Solaria Nishitetsu'],['西鉄','Nishitetsu'],['相鉄グランドフレッサ','Sotetsu Grand Fresa'],['相鉄','Sotetsu'],['東横イン','Toyoko Inn'],
  ['バイヨークスカイ','Baiyoke Sky'],['バイヨーク','Baiyoke'],['アンバサダー','Ambassador'],['ナライ','Narai'],['レンブラント','Rembrandt'],['ランドマーク','Landmark'],['アマリ','Amari'],['アドリブ','Ad Lib'],['イースティン','Eastin'],['イーストン','Eastin'],['ジャスミン','Jasmine'],['サマセット','Somerset'],
  ['バンコク','Bangkok'],['スクンビット','Sukhumvit'],['スクムビット','Sukhumvit'],['シーロム','Silom'],['シロム','Silom'],['サトーン','Sathorn'],['サートーン','Sathorn'],['サイアム','Siam'],['アソーク','Asok'],['アソック','Asok'],['トンロー','Thonglor'],['プロンポン','Phrom Phong'],['エカマイ','Ekkamai'],['ナナ','Nana'],['プルンチット','Ploenchit'],['チットロム','Chit Lom'],['ラチャダムリ','Ratchadamri'],['プラトゥーナム','Pratunam'],['リバーサイド','Riverside'],['スワンナプーム','Suvarnabhumi'],['ドンムアン','Don Mueang'],['カオサン','Khaosan'],['オンヌット','On Nut'],['ラマ9','Rama 9'],['バンナー','Bang Na'],
  ['アイコンサイアム','ICONSIAM'],['ターミナル21','Terminal 21'],['セントラルワールド','CentralWorld'],['ワットポー','Wat Pho'],['ワットアルン','Wat Arun'],
  ['ホテル','Hotel'],['リゾート','Resort'],['レジデンス','Residence'],['スイーツ','Suites'],['スイート','Suite'],['ホステル','Hostel'],['ゲストハウス','Guest House'],['タワー','Tower'],['グランド','Grand'],['プレミア','Premier'],['エグゼクティブ','Executive'],['ラグジュアリー','Luxury']
];

function japanesePlaceQuery(input) {
  const normalize = value => value.normalize('NFKC').replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
  const entries=JAPANESE_PLACE_NAMES.map(([ja,en])=>[normalize(ja).replace(/[\s・･]/g,''),en]).sort((a,b)=>b[0].length-a[0].length);
  const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp(entries.map(([ja])=>Array.from(ja).map(escape).join('[\\s・･]*')).join('|'),'gi');
  const names=new Map(entries.map(([ja,en])=>[ja.toLowerCase(),en]));
  let changed=false;
  const query=normalize(input).replace(pattern,match=>{
    const value=names.get(match.replace(/[\s・･]/g,'').toLowerCase());
    if(!value)return match;changed=true;return ' '+value+' ';
  }).replace(/[・･]/g,' ').replace(/\s+/g,' ').trim().replace(/^ザ (?=[A-Za-z])/,'The ').replace(/ バイ (?=[A-Za-z])/g,' by ');
  return {query,changed,untranslated:/[ぁ-ゖァ-ヶ一-龯]/.test(query)};
}

// v34: Suvarnabhumi airport and surrounding neighborhoods.
JAPANESE_PLACE_NAMES.push(...[
  [
    "マジック・フード・ポイント（空港1階）",
    "Magic Food Point Suvarnabhumi Airport"
  ],
  [
    "ホックリー鶏飯（空港マジック・フード・ポイント）",
    "ข้าวมันไก่ฮกลี้ สนามบินสุวรรณภูมิ"
  ],
  [
    "ナイフア鶏飯（キンケーオ通り）",
    "ข้าวมันไก่นายฮั่ว กิ่งแก้ว"
  ],
  [
    "トー・ルンロート魚団子麺（キンケーオ58）",
    "ต.รุ่งโรจน์ ลูกชิ้นปลา Tornoodle กิ่งแก้ว 58"
  ],
  [
    "ソムポン牛煮込み麺（ラートクラバン）",
    "สมปองก๋วยเตี๋ยวเนื้อตุ๋น ลาดกระบัง"
  ],
  [
    "セープ・ステーション（ラートクラバン14/2）",
    "แซ่บ Station ลาดกระบัง 14/2"
  ],
  [
    "パースのナムプリックご飯（ザ・パセオ・ラートクラバン）",
    "นึกถึงแม่ ข้าวคลุกน้ำพริกป้าสุ The Paseo Latkrabang"
  ],
  [
    "ザ・パセオ・モール（ラートクラバン）",
    "The Paseo Mall Lat Krabang"
  ],
  [
    "ロビンソン・ライフスタイル・ラートクラバン",
    "Robinson Lifestyle Latkrabang"
  ],
  [
    "ワット・ラーンブン",
    "Wat Lan Boon Lat Krabang"
  ],
  [
    "ワット・ラーンブン市場",
    "Wat Lan Boon Market Lat Krabang"
  ],
  [
    "ワット・キンケーオ",
    "Wat King Kaew Samut Prakan"
  ],
  [
    "フアタケー旧市場",
    "Hua Takhe Old Market"
  ],
  [
    "ハッピー・アンド・ヘルシー・バイクレーン（HHBL）",
    "Happy and Healthy Bike Lane Suvarnabhumi"
  ],
  [
    "エアポート・レール・リンク・スワンナプーム駅",
    "Suvarnabhumi Airport Rail Link Station"
  ]
]);

// v35: nearby areas and affordable local stops.
JAPANESE_PLACE_NAMES.push(...[
  [
    "シーナコーンクアンカン公園",
    "Sri Nakhon Khuean Khan Park Bang Kachao"
  ],
  [
    "バーンナムプン水上市場",
    "Bang Nam Phueng Floating Market"
  ],
  [
    "ワット・バーンナムプンノーク",
    "Wat Bang Nam Phueng Nok"
  ],
  [
    "シャム闘魚博物館",
    "Siamese Fighting Fish Gallery Bang Kachao"
  ],
  [
    "プルーム煮込み麺（ペットフン23）",
    "ก๋วยเตี๋ยวปลื้ม พระประแดง"
  ],
  [
    "ムー・タムルン麺（バーンナムプン市場）",
    "ก๋วยเตี๋ยวหมูตำลึง บางน้ำผึ้ง"
  ],
  [
    "イムエム（バーンナムプン市場）",
    "อิ่มเอม ตลาดน้ำบางน้ำผึ้ง"
  ],
  [
    "ルーク・クンタム（バーンナムプン市場）",
    "ร้านลูกคุณธรรม ตลาดน้ำบางน้ำผึ้ง"
  ],
  [
    "メー・ピムジャイのタコー菓子",
    "แม่พิมพ์ใจ ขนมตะโก้สูตรโบราณ ตลาดน้ำบางน้ำผึ้ง"
  ],
  [
    "ワット・ポラマイイガワー",
    "Wat Poramaiyikawat Ko Kret"
  ],
  [
    "コ・クレット・ポッタリー・ビレッジ",
    "Ko Kret Pottery Village"
  ],
  [
    "ワット・サナームヌア",
    "Wat Sanam Nuea Pak Kret"
  ],
  [
    "クレット島市場",
    "Ko Kret Market"
  ],
  [
    "クンデーンのカオチェー（クレット島）",
    "ข้าวแช่คุณแดง เกาะเกร็ด"
  ],
  [
    "ピーノーイのカオチェー（クレット島）",
    "ข้าวแช่เกาะเกร็ด พี่หน่อย"
  ],
  [
    "メー・トーントゥームのタイ菓子",
    "ขนมไทยแม่ทองเติม เกาะเกร็ด"
  ],
  [
    "チャーホームティー（クレット島）",
    "ร้านชาหอมที เกาะเกร็ด"
  ],
  [
    "ナムウォン・カフェ（クレット島）",
    "น้ำวน คาเฟ่ เกาะเกร็ด"
  ],
  [
    "サムットプラーカーン・ラーニングパーク＆シティタワー",
    "Samut Prakan Learning Park and City Tower"
  ],
  [
    "パークナム市場",
    "Pak Nam Market Samut Prakan"
  ],
  [
    "プラ・サムットチェディー",
    "Phra Samut Chedi Samut Prakan"
  ],
  [
    "エラワン博物館",
    "Erawan Museum Samut Prakan"
  ],
  [
    "ジェーヌー鶏飯（パークナム）",
    "เจ๊หนู ข้าวมันไก่ ปากน้ำ สมุทรปราการ"
  ],
  [
    "クイティアオ・プラーソット（パークナム）",
    "ก๋วยเตี๋ยวปลาสด ปากน้ำ"
  ],
  [
    "クルア・サームピーノーン（BTSパークナム）",
    "ครัวสามพี่น้อง BTS ปากน้ำ สมุทรปราการ"
  ],
  [
    "ムックヤーン・パークナム",
    "หมึกย่างปากน้ำ สมุทรปราการ สุนทรศาลทูล 4"
  ],
  [
    "HAVE A GOOD YUM（パークナム市場）",
    "HAVE A GOOD YUM ตลาดปากน้ำ"
  ]
]);
