'use strict';

// Search aliases only: results and coordinates always come from the live provider.
// Do not replace unknown names or infer a hotel branch from a brand name.
const JAPANESE_PLACE_NAMES = [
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
  const entries=JAPANESE_PLACE_NAMES.map(([ja,en])=>[normalize(ja),en]).sort((a,b)=>b[0].length-a[0].length);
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
