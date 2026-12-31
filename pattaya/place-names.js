'use strict';

// Search aliases only: results and coordinates always come from the live provider.
// Do not replace unknown names or infer a hotel branch from a brand name.
const JAPANESE_PLACE_NAMES = [
["カフェパタヤソイ16（ナクルア）", "Cafe Pattaya Soi 16 Naklua"],["ターチュアップの食堂（プラタムナック4）", "ตามสั่งตาจวบ พระตำหนัก 4"],["ターマーチョン（ナージョムティエン）", "ท่ามาชล TA MA CHON นาจอมเทียน"],["ワンペン食堂（ノンヌット周辺バンサレー）", "ร้านอาหารวันเพ็ญ Bangsare Sattahip"],["ティアオペット（カオシーチャン）", "เตี๋ยวเป็ด เขาชีจรรย์ ถนนบานเย็น"],["クルアバーンパージョイ（バンサレー周辺）", "ครัวบ้านป้าจอย วัดเขาคันธมาทน์ สัตหีบ"],["パーワートヌードル（ラン島）", "ก๋วยเตี๋ยวป้าหวาด เกาะล้าน"],["ジェージュム（ラン島ワットマイサムラーン前）", "เจ๊จุ๋ม เกาะล้าน วัดใหม่สำราญ"],["ラン島ジャーンアロイ（ターウェンへ向かう道）", "เกาะล้านจานอร่อย Kohlarn Jarn A Roi"],["メーヌアトーン（バーンアンプー）", "แม่เนื้อทอง ก๋วยเตี๋ยว บ้านอำเภอ"],["ソーンピーノーンボートヌードル（マープラチャン）", "สองพี่น้อง ก๋วยเตี๋ยวเรือ มาบประชัน โป่ง"],["ヒアティーダックヌードル（ノーンダーオシラチャ）", "เฮียตี๋ ก๋วยเตี๋ยวเป็ดตุ๋น น้องดาว ศรีราชา"],
["ターユーヌードル（ナクルア）", "Ta Yu Noodle Naklua"],["ドゥーディーヌードル（パタヤタイ）", "Du Dee Noodles Pattaya Tai"],["ジェーダータートゥイ（カオノーイ）", "Jae Da Ta Tui Soi Khao Noi"],["ガイトゥントンタムラップ（サタヒップ）", "ก๋วยเตี๋ยวไก่ตุ๋น ต้นตำรับ สัตหีบ"],["ジェーゴクイッティアオランラー（サタヒップ）", "เจ๊เงาะ ก๋วยเตี๋ยวลั้นลา สัตหีบ"],["キスフード＆ドリンク（ジョムティエン店）", "Kiss Food Drink Restaurant Jomtien Rompho Market"],
["ナイチャンボートヌードル（テープラシット店）", "Nai Chang Ayutthaya Boat Noodles Thepprasit"],["メーポンシー（スクンビット通り）", "Mae Pong Sri Pattaya Sukhumvit"],["パーイェンタフォー（ポーティサーン）", "Pa Yen Ta Fo Photisan Pattaya"],["ジェートービーフヌードル（北パタヤ）", "Jae Tho Beef Noodles Pattaya"],["パナン（スクンビット通りジョムティエン側）", "Khao Tom Kui Panan Pattaya"],["ナイチャンボートヌードル（バーンアンプー17号店）", "Nai Chang Boat Noodles Ban Amphur 17"],
["デーンダム（パタヤクラーン）", "Dang Dum Central Pattaya Road"],["キスフード＆ドリンク（セカンドロード）", "Kiss Food Drinks Second Road Pattaya"],["テープラシットナイトマーケット", "Thepprasit Night Market"],["ロンポー市場（ジョムティエン）", "Rompho Market Jomtien"],["シェフプリーチャー（ジョムティエン）", "Chef Preecha Pattaya Jomtien Second Road"],["クルアタイランナー（ジョムティエン）", "Krua Thai Lanna Jomtien Second Road"],["ソムタムバーンスアン（スクンビット通り）", "Somtum Baan Suan Pattaya Sukhumvit"],["カノムセンクンヤー（スクンビット33/1方面）", "Khanom Sen Khun Ya Pattaya"],["ジェークンウタイ（ナージョムティエン13）", "Jae Kung Uthai Na Jomtien 13"],["ギムジュヌードル（サタヒップ）", "Gimju Noodle Sattahip"],["ナイブンヌードル（シラチャ）", "Nai Bun Noodles Si Racha"],
["マープラチャン貯水池", "Mabprachan Reservoir"],["カフェイージーライダー（マープラチャン）", "Cafe Easy Rider Mabprachan"],["マープラチャンテラスカフェ＆ビストロ", "Mabprachan Terrace Cafe and Bistro"],["バーンアンプービーチ", "Ban Amphur Beach"],["プリーチャーシーフード（バーンアンプー）", "Preecha Seafood Ban Amphur"],["ワットサタヒップ", "Wat Sattahip"],["ザバイカーズカフェタイランド", "The Bikers Cafe Thailand Sattahip"],["サマーステイカフェ（サタヒップ）", "Summer Stay Cafe Sattahip"],["コーロイ（シラチャ）", "Koh Loi Si Racha"],["ムームアロイ（シラチャ店）", "Mum Aroi Si Racha"],["ルンサワイシーフード（ジョムティエン）", "Lung Sawai Seafood Jomtien"],["マープラチャン", "Mabprachan"],["バーンアンプー", "Ban Amphur"],["サタヒップ", "Sattahip"],["シラチャ", "Si Racha"],["シーラチャ", "Si Racha"],
["ドリフト（ヒルトンパタヤ）", "Drift Hilton Pattaya"],["エッジ（ヒルトンパタヤ）", "Edge Hilton Pattaya"],["ピア21（ターミナル21パタヤ）", "Pier 21 Terminal 21 Pattaya"],["アフターユー（ターミナル21パタヤ店）", "After You Terminal 21 Pattaya"],["ナラタイキュイジーヌ（ターミナル21パタヤ店）", "Nara Thai Cuisine Terminal 21 Pattaya"],["キャベジズ＆コンドームズ（パタヤ店）", "Cabbages and Condoms Pattaya"],["セレイア（ザスタンダードパタヤ）", "Sereia The Standard Pattaya Na Jomtien"],["エスメ（ザスタンダードパタヤ）", "Esme The Standard Pattaya Na Jomtien"],
  [
    "セントラル・パタヤ",
    "Central Pattaya"
  ],
  [
    "パタヤ・ビーチ",
    "Pattaya Beach"
  ],
  [
    "ヒルトン・パタヤ",
    "Hilton Pattaya"
  ],
  [
    "ターミナル21・パタヤ",
    "Terminal 21 Pattaya"
  ],
  [
    "アート・イン・パラダイス",
    "Art in Paradise Pattaya"
  ],
  [
    "ウォンアマット・ビーチ",
    "Wong Amat Beach"
  ],
  [
    "センタラ・グランド・ミラージュ",
    "Centara Grand Mirage Beach Resort Pattaya"
  ],
  [
    "サンクチュアリー・オブ・トゥルース",
    "Sanctuary of Truth"
  ],
  [
    "ナクルア通り",
    "Naklua Road"
  ],
  [
    "バリハイ桟橋",
    "Bali Hai Pier"
  ],
  [
    "ウォーキングストリート",
    "Walking Street Pattaya"
  ],
  [
    "パタヤ・ビューポイント",
    "Pattaya View Point"
  ],
  [
    "ワット・プラヤイ",
    "Wat Phra Yai Pattaya"
  ],
  [
    "ジョムティエン・ビーチ",
    "Jomtien Beach"
  ],
  [
    "ジョムティエン・ビーチロード",
    "Jomtien Beach Road"
  ],
  [
    "ナージョムティエン・ビーチ",
    "Na Jomtien Beach"
  ],
  [
    "ザ・スタンダード・パタヤ・ナージョムティエン",
    "The Standard Pattaya Na Jomtien"
  ],
  [
    "ノンヌット・トロピカル・ガーデン",
    "Nong Nooch Tropical Garden"
  ],
  [
    "スカイ・ガーデン（ノンヌット）",
    "Nong Nooch Sky Garden"
  ],
  [
    "カオシーチャン大仏壁画",
    "Khao Chi Chan"
  ],
  [
    "バンサレー・ビーチ",
    "Bang Saray Beach"
  ],
  [
    "バンサレー桟橋",
    "Bang Saray Pier"
  ],
  [
    "ナーバーン桟橋",
    "Na Baan Pier Koh Larn"
  ],
  [
    "ラン島",
    "Koh Larn"
  ],
  [
    "ターウェン・ビーチ",
    "Tawaen Beach"
  ],
  [
    "ティエン・ビーチ",
    "Tien Beach Koh Larn"
  ],
  [
    "サメー・ビーチ",
    "Samae Beach Koh Larn"
  ],
  [
    "パタヤ",
    "Pattaya"
  ],
  [
    "ナクルア",
    "Naklua"
  ],
  [
    "ナークルア",
    "Naklua"
  ],
  [
    "ジョムティエン",
    "Jomtien"
  ],
  [
    "ナージョムティエン",
    "Na Jomtien"
  ],
  [
    "ウォンアマット",
    "Wong Amat"
  ],
  [
    "バンサレー",
    "Bang Saray"
  ],
  [
    "ラン島",
    "Koh Larn"
  ],
  [
    "ノンヌット",
    "Nong Nooch"
  ],
  [
    "カオシーチャン",
    "Khao Chi Chan"
  ]
,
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
  ['スクンビット','Sukhumvit'],['スクムビット','Sukhumvit'],['シーロム','Silom'],['シロム','Silom'],['サトーン','Sathorn'],['サートーン','Sathorn'],['サイアム','Siam'],['アソーク','Asok'],['アソック','Asok'],['トンロー','Thonglor'],['プロンポン','Phrom Phong'],['エカマイ','Ekkamai'],['ナナ','Nana'],['プルンチット','Ploenchit'],['チットロム','Chit Lom'],['ラチャダムリ','Ratchadamri'],['プラトゥーナム','Pratunam'],['リバーサイド','Riverside'],['スワンナプーム','Suvarnabhumi'],['ドンムアン','Don Mueang'],['カオサン','Khaosan'],['オンヌット','On Nut'],['ラマ9','Rama 9'],['バンナー','Bang Na'],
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

// v35: nearby areas and affordable local stops.
JAPANESE_PLACE_NAMES.push(...[
  [
    "バンセン・ビーチ",
    "Bang Saen Beach Chonburi"
  ],
  [
    "バンセン水族館（ブラパー大学）",
    "Bangsaen Aquarium Burapha University"
  ],
  [
    "ノンモン市場",
    "Nong Mon Market Chonburi"
  ],
  [
    "カオサムムック展望エリア",
    "Khao Sam Muk Chonburi"
  ],
  [
    "ロットコン麺（バンセン）",
    "รสข้น บางแสน"
  ],
  [
    "カ・ティアオ・バーンバーン（バンセン）",
    "ก๊ะเตี๋ยวบ้านบ้าน ณ บางแสน"
  ],
  [
    "ティアオマンガイ（バンセン）",
    "เตี๋ยวมันไก่ บางแสน"
  ],
  [
    "クックキック・マナオ豚麺（バンセン）",
    "กุ๊กกิ๊ก ก๋วยเตี๋ยวหมูสูตรมะนาว บางแสน"
  ],
  [
    "ポーローボー・ボートヌードル（バンセン）",
    "เตี๋ยวเรือ พรบ ณ บางแสน"
  ],
  [
    "アンシラー漁業市場",
    "Ang Sila Fish Market Chonburi"
  ],
  [
    "アンシラー133年旧市場",
    "Ang Sila 133 Years Old Market"
  ],
  [
    "ナージャー・サータイチュー廟",
    "Na Ja Sa Tai Chue Shrine Ang Sila"
  ],
  [
    "ワット・アンシラー",
    "Wat Ang Sila Chonburi"
  ],
  [
    "クンノーンの南部カレー（アンシラー）",
    "แกงใต้คุณน้อง อ่างศิลา"
  ],
  [
    "ガーイガーイ・ムームー（アンシラー）",
    "ง่ายๆหมูๆ อ่างศิลา"
  ],
  [
    "アマタ煮込み麺（アンシラー店）",
    "เตี๋ยวตุ๋นอมตะ อ่างศิลา"
  ],
  [
    "バーンブン麺・チャオガオ（アンシラー）",
    "ก๋วยเตี๋ยวบ้านบึง อ่างศิลา เจ้าเก่า"
  ],
  [
    "コーコーン海南鶏飯（アンシラー店）",
    "โกก้องข้าวมันไก่ไหหลำ อ่างศิลา"
  ],
  [
    "バンプラ貯水池",
    "Bang Phra Reservoir Chonburi"
  ],
  [
    "ワット・バンプラ・ウォラウィハーン",
    "Wat Bang Phra Worawihan Si Racha"
  ],
  [
    "バーンターイバーン集落（バンプラ）",
    "บ้านท้ายบ้าน บางพระ ศรีราชา"
  ],
  [
    "バンプラ海浜公園",
    "สวนสาธารณะชายทะเลบางพระ ศรีราชา"
  ],
  [
    "ウォンセーントーン古式麺（バンプラ店）",
    "ก๋วยเตี๋ยวโบราณวงศ์แสงทอง สาขาบางพระ ชลบุรี"
  ],
  [
    "イムクムぶっかけご飯（バンプラ）",
    "อิ่มคุ้มข้าวแกงบางพระ"
  ],
  [
    "シーウィチャイ豚血スープ（バンプラ）",
    "ศรีวิชัยข้าวเลือดหมูระยอง บางพระ"
  ],
  [
    "ジョムユットインのパッタイ（バンプラ）",
    "ผัดไทยไข่ปูจอมยุทธหญิง บางพระ"
  ],
  [
    "ニッタヤー注文食堂（バンプラ）",
    "นิตยาอาหารตามสั่ง บางพระ ชลบุรี"
  ]
]);
