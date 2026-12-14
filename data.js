const TARGET_DEBT = 500000;
const DAILY_LIVING_COST = 3000;
const ATTR_NAMES = { fire: 'M', water: 'C', wind: 'Y', light: 'W' };
const RECIPES = {
  'fire+water:water': { name: 'うるおいの雫薬', basePrice: 1000 },
  'fire+water:equal': { name: 'ゆめいろの霊薬', basePrice: 1400 },
  'fire+water:fire': { name: 'カシスドロップ', basePrice: 1100 },
  'fire+wind:fire': { name: 'ほのおトニック', basePrice: 1400 },
  'fire+wind:equal': { name: 'ひだまりの霊薬', basePrice: 1800 },
  'fire+wind:wind': { name: 'きらめきサルヴ', basePrice: 1500 },
  'fire+light:fire': { name: 'さくらの癒し薬', basePrice: 2400 },
  'fire+light:equal': { name: 'てんしのゆめ', basePrice: 3000 },
  'fire+light:light': { name: 'マシュマロ軟膏', basePrice: 2700 },
  'light+water:water': { name: 'ひょうむの冷薬', basePrice: 2200 },
  'light+water:equal': { name: 'あさつゆの聖水', basePrice: 2800 },
  'light+water:light': { name: 'わたゆきサルヴ', basePrice: 2500 },
  'light+wind:wind': { name: 'ほしあめサルヴ', basePrice: 2600 },
  'light+wind:equal': { name: 'ほしくずの秘薬', basePrice: 3500 },
  'light+wind:light': { name: 'おつきさまの雫', basePrice: 3200 },
  'water+wind:water': { name: 'ミントサルヴ', basePrice: 1200 },
  'water+wind:equal': { name: 'そよかぜの秘薬', basePrice: 1600 },
  'water+wind:wind': { name: 'はやてシロップ', basePrice: 1300 },
  'fire+light+water': { name: 'パステルミスト', basePrice: 6500 },
  'light+water+wind': { name: 'ライムトニック', basePrice: 7200 },
  'fire+light+wind': { name: 'ハニーネクター', basePrice: 8000 },
  'fire+water+wind': { name: '物体X', basePrice: 100, isFailure: true },
  'failure': { name: '物体X', basePrice: 100, isFailure: true },
  'fire+light+water+wind': { name: '特製エリキシル', basePrice: 22000, isElixir: true }
};
const OPENING_SCRIPT = [
  { speaker: 'くずぼし', text: '「……引っ越し完了っと。今日から私たちのお店がオープンです！」' },
  { speaker: 'くずのは', text: '「その前に、帳簿の確認。この家の借入額は50万G」' },
  { speaker: '宮瀬', text: '「この辺の立地にしたら、ずいぶん安い買い物だったな」' },
  { speaker: 'くずのは', text: '「代わりに売上の半分は返済って契約。生活費もあるのを忘れるな」' },
  { speaker: 'くずぼし', text: '「えっ、よく考えたら高い……？　私たち生活できるんでしょうか」' },
  { speaker: '宮瀬', text: '「契約した以上、どうにかするしかないだろ」' },
  { speaker: 'くずのは', text: '「少しずつで済むように、ちゃんと稼ぐ」' },
  { speaker: 'くずぼし', text: '「ううっ、馬車馬のように働かなきゃ」' },
  { speaker: '宮瀬', text: '「まあ俺はほとんど不在だから、がんばれー」' },
  { speaker: 'くずのは', text: '「おししょーが逃げた」' },
  { speaker: 'くずぼし', text: '「ししょーに成長を見せつけるチャンスですね！　返済、頑張りましょう！」' }
];
const ENDING_SCRIPT = [
  { speaker: 'くずぼし', text: '「あれ、お金を回収する人が来なくなりましたね……？」' },
  { speaker: 'くずのは', text: '「50万Gの完済を確認。返し終わったということ」' },
  { speaker: '宮瀬', text: '「これで明日から稼いだ分は全部俺のものってわけだ」' },
  { speaker: 'くずぼし', text: '「みんなでがんばった結果ですね！」' },
  { speaker: 'くずのは', text: '「おししょーは最後まで穀潰しだった」' },
  { speaker: '宮瀬', text: '「一応採取はしただろ」' },
  { speaker: 'くずぼし', text: '「これからも『くずぼしのアトリエ』をごひーきにですっ！」' }
];
const DIALOGUES = {
  gather: ['きれいな薬草を見つけました！','今日はお天気がいいので、森の奥まで採取に行きましょう！','このくらいで十分ですね。'],
  craftPrototype: ['あれれ……ちょっと控えめな出来ですね。次はもう少し詰めてみましょう！'],
  craftStandard: ['できました！　まずはこれで十分ですねっ。'],
  craftGood: ['いい感じです！　ちゃんと薬になりましたね！','ぐるこーん！　きれいにまとまりました！'],
  craftHigh: ['わあっ、高品質です！　とっても上手にできましたね！'],
  craftPerfect: ['大成功！　極上のポーションができましたっ！'],
  craftElixir: ['これは幻のエリキシル剤……！'],
  flyer: ['チラシを撒きました！　これで売れ残りの商品も、きっとお客さんの目に留まりますね！'],
  upgrade: ['ちょっと便利になりました！'],
  upgradeAp: ['身体を鍛えてみました！'],
  repayExtra: ['余裕があるのでちょっと返済しましょう。'],
  newDay: ['おはようございます！','ふぁぁ…おはようございます…','今日もがんばりましょー！'],
  warnAp: ['つかれちゃったなあ。','もううごけません……。','今日はもうここまでにしましょう。'],
  warnShelf: ['棚がいっぱいです……。1日を終えますか？'],
  warnRecipe: ['2色以上の薬草を使って調合しますよ。'],
  warnMoney: ['お金がありません……。'],
  resultDeficit: ['お財布がからっぽです……。'],
  livingShortage: ['ごはん代が足りなくて借金が増えちゃいました……。'],
  hasUnsold: ['売れ残っちゃいました……。かわいい色なのになあ。'],
  questComplete: ['依頼達成ですっ！　依頼主さんもとっても喜んでましたよ！']
};
let state = {
  day: 1, ap: 3, maxAp: 3, apUpgradeCost: 12000,
  money: 5000, debt: 500000, hasSeenEnding: false,
  cauldronSize: 3, cauldronUpgradeCost: 20000,
  shelfCapacity: 4, shelfUpgradeCost: 8000,
  attrBag: new Array(), inventory: new Array(), placedHerbs: new Array(), shelf: new Array(),
  currentQuest: null
};
let herbIdCounter = 1;
let potionIdCounter = 1;
