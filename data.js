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
  { speaker: 'くずぼし', text: '「ついにこの日が来ましたね！　私たちのお店が始まります！」' },
  { speaker: 'くずのは', text: '「その前に、帳簿の確認。借入額は50万G」' },
  { speaker: '宮瀬', text: '「開店早々、現実的だな」' },
  { speaker: 'くずのは', text: '「現実の話だから。売上の半分は返済。残りで生活費を出す」' },
  { speaker: 'くずぼし', text: '「ううっ、改めて聞くと大きな金額ですね……！」' },
  { speaker: '宮瀬', text: '「まあ、少しずつ返せばいいんじゃないか」' },
  { speaker: 'くずのは', text: '「少しずつで済むように、ちゃんと稼ぐ」' },
  { speaker: 'くずぼし', text: '「はい！　私も頑張ります！　ししょーも一緒に頑張りましょうね！」' },
  { speaker: '宮瀬', text: '「困ったら言えば。できることならやるよ」' },
  { speaker: 'くずのは', text: '「だから、困る前から手伝って」' },
  { speaker: 'くずぼし', text: '「それでは、まずは最初の一歩です！　『くずぼしのアトリエ』、開店です！」' }
];;
const ENDING_SCRIPT = [
  { speaker: 'くずぼし', text: '「あれ、お金を回収する人が来なくなりましたね……？」' },
  { speaker: 'くずのは', text: '「50万Gの完済を確認。返し終わったということ」' },
  { speaker: '宮瀬', text: '「これで明日から稼いだ分は全部俺たちのものってわけだ」' },
  { speaker: 'くずぼし', text: '「みんなでがんばった結果ですね」' },
  { speaker: 'くずのは', text: '「おししょーは最後まで穀潰しだった」' },
  { speaker: '宮瀬', text: '「一応採取はしただろ」' },
  { speaker: 'くずぼし', text: '「これからも『くずぼしのアトリエ』、みんなで楽しく続けていきましょうねっ！」' }
];
const DIALOGUES = {
  gather: [
    'くずぼし「ししょー、見てください！　きれいな薬草を見つけました！」',
    'くずぼし「今日はお天気がいいので、森の奥まで採取に行きましょう」',
    'くずのは「採取完了」',
    'くずのは「くずぼし、無理するな。自分がやる」',
    '宮瀬「これくらい採れれば十分だろ」',
    '宮瀬「早くアトリエ戻るぞ」'
  ],
  craftPerfect: [
    'くずぼし「大成功です！　お鍋いっぱいの最高品質ですねっ！」',
    'くずのは「完璧。文句なしの仕上がり」',
    '宮瀬「悪くないな。これなら高く売れそうだ」'
  ],
  craftGood: [
    'くずぼし「ぐるこーん！」',
    'くずぼし「くずのはちゃん、こっちのお鍋も混ぜてもらえますか？」',
    '宮瀬「くずのは、そっちの瓶とって」',
    '宮瀬「それでいいんじゃない」',
    'くずのは「調合完了。棚に並べる」'
  ],
  craftElixir: [
    'くずぼし「ししょー！　くずのはちゃん！　すごい光り方してますよー！」',
    '宮瀬「……おい、これ本当にできたのか。大したもんだな」',
    'くずのは「最高傑作。すごくレアってこと」'
  ],
  upgrade: [
    'くずぼし「もっとたくさん作れますね」',
    'くずのは「設備拡張完了。効率が上がる」',
    '宮瀬「広くなった分、片付けも頼むぞ」'
  ],
  upgradeAp: [
    'くずぼし「元気もりもりです！」',
    '宮瀬「もう少しだけ付き合ってやるよ」',
    'くずのは「体力上限の増加を確認」'
  ],
  repayExtra: [
    'くずぼし「えへへ、借金がまた減りましたね！　この調子です！」',
    'くずのは「繰り上げ返済完了。残債が減った」',
    '宮瀬「助かる」'
  ],
  newDay: [
    'くずぼし「おはようございます、ししょー！　今日も返済がんばりましょう！」',
    '宮瀬「もう朝か……」',
    'くずのは「おししょー、邪魔。開店準備する」'
  ],
  warnAp: [
    'くずのは「体力限界。今日はもう休め」',
    '宮瀬「俺はもう動かんぞ。さっさと店閉めろ」'
  ],
  warnShelf: [
    'くずぼし「棚がいっぱいです！　1日を終えて売っちゃいましょう！」',
    'くずのは「空きがない。先に売れ」'
  ],
  warnRecipe: [
    'くずのは「条件が足りない。異なる2属性以上を入れて」',
    '宮瀬「ん？　属性が1種類だけじゃ調合できないぞ」'
  ],
  warnMoney: [
    'くずのは「資金不足。今は払えない」',
    '宮瀬「金が足りないな。まずは薬を売って稼ぐぞ」'
  ],
  resultDeficit: [
    'くずぼし「あれ？　お財布がからっぽです」',
    '宮瀬「……おい、今日まったく儲かってないぞ」',
    'くずのは「収支マイナス。赤字」'
  ],
  livingShortage: [
    '宮瀬「明日から生きていけるのか？」',
    'くずぼし「ししょー、ごはん代が足りなくて借金が増えちゃいました……！」',
    'くずのは「生活費不足。借金上乗せ。明日は稼ぐ」'
  ],
  hasUnsold: [
    'くずぼし「売れ残っちゃいました……」',
    '宮瀬「……まあ、明日は売れるだろ。たぶん」',
    'くずのは「在庫あり。次はもっと質のいいものを作る」'
  ],
  questComplete: [
    'くずぼし「依頼達成ですっ！　依頼主さんもとっても喜んでましたよ！」',
    'くずのは「納品完了。特別報酬を受け取った」',
    '宮瀬「よしよし、臨時収入だな。この調子で頼むぞ」'
  ]
};
let state = {
  day: 1, ap: 3, maxAp: 3, apUpgradeCost: 8000,
  money: 5000, debt: 500000, hasSeenEnding: false,
  cauldronSize: 3, cauldronUpgradeCost: 15000,
  shelfCapacity: 4, shelfUpgradeCost: 10000,
  attrBag: new Array(), inventory: new Array(), placedHerbs: new Array(), shelf: new Array(),
  currentQuest: null
};
let herbIdCounter = 1;
let potionIdCounter = 1;
