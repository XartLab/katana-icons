// SPDX-License-Identifier: MIT
// 行业名 → 可选图形。先看公司名里的字（更准），再看行业（中国证监会行业分类、GICS 中文名），都认不出用 OTHER。
// 顺序就是优先级：靠前的先匹配。一行里给几个图形，按代码挑一个，同行业的公司才不会全是一个样。

const BY_NAME = [
  [/银行/, ['bank']],
  [/证券|期货/, ['candles']],
  [/保险|人寿|财险/, ['umbrella']],
  [/酒/, ['bottle']],
  [/航空|机场/, ['plane']],
  [/铁路|高铁|轨道/, ['train']],
  [/港|航运|海运|船/, ['ship']],
  [/光伏|太阳能|阳光电/, ['solar']],
  [/风电|风能/, ['turbine']],
  [/锂|电池/, ['battery']],
  [/芯|微电子|半导/, ['chip', 'board']],
  [/光学|镜/, ['lens']],
  [/机器人/, ['robot']],
  [/黄金|钻石|珠宝/, ['gem', 'ingot']],
  [/煤/, ['pickaxe']],
  [/水务|水业/, ['pipe']],
  [/燃气/, ['flame']],
  [/鞋/, ['shoe']],
  [/影视|影业|电影/, ['film']],
  [/游戏/, ['gamepad']],
]

const BY_INDUSTRY = [
  [/银行|货币金融|抵押|储蓄/, ['bank', 'vault']],
  [/投资银行/, ['candles', 'merge', 'coins']],
  [/资本市场|金融交易/, ['candles', 'pie']],
  [/保险/, ['umbrella']],
  [/信贷|金融|支付|控股|综合$|企业集团|工业集团/, ['coins', 'pie', 'vault']],
  [/酒店|住宿|度假/, ['bed', 'key']],
  [/餐/, ['cutlery', 'cup']],
  [/酒、饮料|饮料/, ['bottle', 'cup']],
  [/酿酒|啤酒/, ['bottle']],
  [/畜牧|肉/, ['cow', 'can']],
  [/渔/, ['fish']],
  [/林业|木材/, ['tree']],
  [/农用药剂|农副|农业|农产品|农、林/, ['wheat', 'leaf']],
  [/食品/, ['can', 'wheat', 'cutlery']],
  [/烟草/, ['leaf']],
  [/鞋|皮革/, ['shoe']],
  [/纺织|化学纤维/, ['needle', 'shirt']],
  [/服装|服饰/, ['shirt', 'bag']],
  [/家具|家庭|居家|家用/, ['sofa', 'house']],
  [/生物科技|生命科学/, ['dna', 'flask', 'microscope']],
  [/医药|制药|药品/, ['pill', 'flask', 'dna']],
  [/医疗|保健|卫生/, ['cross', 'pulse', 'microscope']],
  [/个人护理/, ['drop', 'leaf']],
  [/半导体/, ['chip', 'board', 'memory']],
  [/计算机、通信|电子制造|电子元件|电子设备/, ['chip', 'board', 'screen', 'phone', 'memory', 'lens', 'antenna']],
  [/电脑|技术产品|消费电子/, ['screen', 'memory', 'phone']],
  [/软件|信息科技|信息技术|数据处理/, ['code', 'server', 'cloud', 'screen']],
  [/互联网|互动媒体/, ['globe', 'cloud', 'server']],
  [/通信|电信|卫星/, ['antenna', 'satellite', 'phone']],
  [/游戏|互动家庭娱乐/, ['gamepad']],
  [/赌/, ['dice']],
  [/电影|广播|影视|电视|娱乐$|文化/, ['film', 'megaphone']],
  [/出版|印刷|新闻/, ['book']],
  [/广告/, ['megaphone']],
  [/教育/, ['cap', 'book']],
  [/体育|消闲|文教/, ['ball', 'gamepad']],
  [/仪器|仪表/, ['gauge', 'microscope', 'radar']],
  [/汽车|机动车|摩托/, ['car', 'tire', 'bearing']],
  [/轮胎|橡胶/, ['tire', 'molecule', 'nut']],
  [/航天航空|航空航天/, ['plane', 'rocket', 'radar', 'train', 'ship']],
  [/客运航空|航空运输|机场/, ['plane']],
  [/铁路/, ['train']],
  [/水上运输|海上运输/, ['ship']],
  [/道路运输|地面货运/, ['truck']],
  [/物流|仓储|多式联运|邮政/, ['parcel', 'truck']],
  [/电气|重型电气/, ['motor', 'coil', 'plug', 'battery', 'bulb', 'solar']],
  [/独立电力|电力|公用事业/, ['bolt', 'turbine', 'plug', 'bulb']],
  [/燃气/, ['flame']],
  [/水的|水公用|水利/, ['pipe', 'valve']],
  [/石油|天然气|燃料/, ['derrick', 'drop', 'flame', 'pipe']],
  [/煤/, ['pickaxe']],
  [/黄金|贵金属|贵重/, ['ingot', 'gem']],
  [/采选|采矿|开采/, ['pickaxe', 'gem']],
  [/有色金属|黑色金属|钢铁|铝/, ['ingot', 'nut']],
  [/金属制品|金属、/, ['nut', 'wrench', 'ingot']],
  [/专用设备/, ['robot', 'crane', 'gear', 'valve', 'wrench']],
  [/通用设备|工业机械/, ['gear', 'bearing', 'valve', 'motor', 'wrench']],
  [/建筑机械|重型运输/, ['crane', 'truck']],
  [/化学|化工|气体/, ['beaker', 'molecule', 'flask']],
  [/非金属矿物|建筑材料|建筑产品/, ['bricks', 'gem']],
  [/建筑|装饰|装修|土木/, ['crane', 'bridge', 'bricks']],
  [/环境|环保|废弃|生态|公共设施/, ['recycle', 'leaf', 'tree']],
  [/造纸|纸/, ['book', 'parcel']],
  [/房地产|REIT|房屋|住宅|物业/, ['office', 'house', 'key']],
  [/零售|专卖/, ['bag', 'cart']],
  [/批发|经销|贸易|分销/, ['parcel', 'cart', 'globe']],
  [/专业技术|研究|咨询|科技推广/, ['bulb', 'microscope', 'pie']],
  [/商务服务|人力|支持服务|办公|租赁|特殊消费者|居民|安全/, ['office', 'key', 'megaphone']],
]

const OTHER = ['merge', 'pie', 'globe', 'office', 'coins', 'gem', 'bolt', 'gear', 'leaf', 'rocket']

/** 这家公司用哪个图形；seed 相同结果就相同。 */
export function motifFor(industry, name, seed) {
  const hit = BY_NAME.find(([test]) => test.test(name)) ?? BY_INDUSTRY.find(([test]) => test.test(industry))
  const choices = hit?.[1] ?? OTHER
  return choices[(seed >>> 20) % choices.length]
}

/** 映射里提到的全部图形名，检查时用。 */
export const USED = [...new Set([...BY_NAME, ...BY_INDUSTRY].flatMap(([, names]) => names).concat(OTHER))]
