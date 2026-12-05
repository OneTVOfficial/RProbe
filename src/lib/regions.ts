import type { Region } from '../types';

/**
 * 演示用机房列表。
 * 坐标仅用于抽象投影图上的散点位置，不绘制任何国界线。
 */
export const REGIONS: readonly Region[] = [
  // —— 亚洲 ——
  { code: 'hk', city: '香港', country: '中国香港', badge: 'HK', continent: '亚洲', lat: 22.32, lon: 114.17 },
  { code: 'tw', city: '台北', country: '中国台湾', badge: 'TW', continent: '亚洲', lat: 25.03, lon: 121.56 },
  { code: 'mo', city: '澳门', country: '中国澳门', badge: 'MO', continent: '亚洲', lat: 22.2, lon: 113.54 },
  { code: 'tyo', city: '东京', country: '日本', badge: 'JP', continent: '亚洲', lat: 35.68, lon: 139.69 },
  { code: 'osa', city: '大阪', country: '日本', badge: 'JP', continent: '亚洲', lat: 34.69, lon: 135.5 },
  { code: 'sel', city: '首尔', country: '韩国', badge: 'KR', continent: '亚洲', lat: 37.57, lon: 126.98 },
  { code: 'sin', city: '新加坡', country: '新加坡', badge: 'SG', continent: '亚洲', lat: 1.35, lon: 103.82 },
  { code: 'bom', city: '孟买', country: '印度', badge: 'IN', continent: '亚洲', lat: 19.08, lon: 72.88 },
  { code: 'blr', city: '班加罗尔', country: '印度', badge: 'IN', continent: '亚洲', lat: 12.97, lon: 77.59 },
  { code: 'bkk', city: '曼谷', country: '泰国', badge: 'TH', continent: '亚洲', lat: 13.76, lon: 100.5 },
  { code: 'cgk', city: '雅加达', country: '印度尼西亚', badge: 'ID', continent: '亚洲', lat: -6.21, lon: 106.85 },
  { code: 'mnl', city: '马尼拉', country: '菲律宾', badge: 'PH', continent: '亚洲', lat: 14.6, lon: 120.98 },
  { code: 'sgn', city: '胡志明市', country: '越南', badge: 'VN', continent: '亚洲', lat: 10.82, lon: 106.63 },
  { code: 'dxb', city: '迪拜', country: '阿联酋', badge: 'AE', continent: '亚洲', lat: 25.2, lon: 55.27 },
  { code: 'ist', city: '伊斯坦布尔', country: '土耳其', badge: 'TR', continent: '亚洲', lat: 41.01, lon: 28.98 },

  // —— 欧洲 ——
  { code: 'fra', city: '法兰克福', country: '德国', badge: 'DE', continent: '欧洲', lat: 50.11, lon: 8.68 },
  { code: 'ams', city: '阿姆斯特丹', country: '荷兰', badge: 'NL', continent: '欧洲', lat: 52.37, lon: 4.9 },
  { code: 'lon', city: '伦敦', country: '英国', badge: 'GB', continent: '欧洲', lat: 51.51, lon: -0.13 },
  { code: 'par', city: '巴黎', country: '法国', badge: 'FR', continent: '欧洲', lat: 48.86, lon: 2.35 },
  { code: 'sto', city: '斯德哥尔摩', country: '瑞典', badge: 'SE', continent: '欧洲', lat: 59.33, lon: 18.07 },
  { code: 'hel', city: '赫尔辛基', country: '芬兰', badge: 'FI', continent: '欧洲', lat: 60.17, lon: 24.94 },
  { code: 'waw', city: '华沙', country: '波兰', badge: 'PL', continent: '欧洲', lat: 52.23, lon: 21.01 },
  { code: 'mad', city: '马德里', country: '西班牙', badge: 'ES', continent: '欧洲', lat: 40.42, lon: -3.7 },
  { code: 'mil', city: '米兰', country: '意大利', badge: 'IT', continent: '欧洲', lat: 45.46, lon: 9.19 },
  { code: 'vie', city: '维也纳', country: '奥地利', badge: 'AT', continent: '欧洲', lat: 48.21, lon: 16.37 },
  { code: 'prg', city: '布拉格', country: '捷克', badge: 'CZ', continent: '欧洲', lat: 50.08, lon: 14.44 },
  { code: 'zrh', city: '苏黎世', country: '瑞士', badge: 'CH', continent: '欧洲', lat: 47.37, lon: 8.54 },
  { code: 'dub', city: '都柏林', country: '爱尔兰', badge: 'IE', continent: '欧洲', lat: 53.35, lon: -6.26 },
  { code: 'osl', city: '奥斯陆', country: '挪威', badge: 'NO', continent: '欧洲', lat: 59.91, lon: 10.75 },
  { code: 'otp', city: '布加勒斯特', country: '罗马尼亚', badge: 'RO', continent: '欧洲', lat: 44.43, lon: 26.1 },

  // —— 北美洲 ——
  { code: 'iad', city: '弗吉尼亚', country: '美国', badge: 'US', continent: '北美洲', lat: 39.04, lon: -77.49 },
  { code: 'sjc', city: '圣何塞', country: '美国', badge: 'US', continent: '北美洲', lat: 37.34, lon: -121.89 },
  { code: 'nyc', city: '纽约', country: '美国', badge: 'US', continent: '北美洲', lat: 40.71, lon: -74.01 },
  { code: 'dfw', city: '达拉斯', country: '美国', badge: 'US', continent: '北美洲', lat: 32.78, lon: -96.8 },
  { code: 'sea', city: '西雅图', country: '美国', badge: 'US', continent: '北美洲', lat: 47.61, lon: -122.33 },
  { code: 'ord', city: '芝加哥', country: '美国', badge: 'US', continent: '北美洲', lat: 41.88, lon: -87.63 },
  { code: 'mia', city: '迈阿密', country: '美国', badge: 'US', continent: '北美洲', lat: 25.76, lon: -80.19 },
  { code: 'lax', city: '洛杉矶', country: '美国', badge: 'US', continent: '北美洲', lat: 34.05, lon: -118.24 },
  { code: 'yyz', city: '多伦多', country: '加拿大', badge: 'CA', continent: '北美洲', lat: 43.65, lon: -79.38 },
  { code: 'yvr', city: '温哥华', country: '加拿大', badge: 'CA', continent: '北美洲', lat: 49.28, lon: -123.12 },
  { code: 'yul', city: '蒙特利尔', country: '加拿大', badge: 'CA', continent: '北美洲', lat: 45.5, lon: -73.57 },
  { code: 'mex', city: '墨西哥城', country: '墨西哥', badge: 'MX', continent: '北美洲', lat: 19.43, lon: -99.13 },

  // —— 南美洲 ——
  { code: 'gru', city: '圣保罗', country: '巴西', badge: 'BR', continent: '南美洲', lat: -23.55, lon: -46.63 },
  { code: 'gig', city: '里约热内卢', country: '巴西', badge: 'BR', continent: '南美洲', lat: -22.91, lon: -43.17 },
  { code: 'eze', city: '布宜诺斯艾利斯', country: '阿根廷', badge: 'AR', continent: '南美洲', lat: -34.6, lon: -58.38 },
  { code: 'scl', city: '圣地亚哥', country: '智利', badge: 'CL', continent: '南美洲', lat: -33.45, lon: -70.67 },
  { code: 'bog', city: '波哥大', country: '哥伦比亚', badge: 'CO', continent: '南美洲', lat: 4.71, lon: -74.07 },
  { code: 'lim', city: '利马', country: '秘鲁', badge: 'PE', continent: '南美洲', lat: -12.05, lon: -77.04 },

  // —— 非洲 ——
  { code: 'jnb', city: '约翰内斯堡', country: '南非', badge: 'ZA', continent: '非洲', lat: -26.2, lon: 28.05 },
  { code: 'cpt', city: '开普敦', country: '南非', badge: 'ZA', continent: '非洲', lat: -33.92, lon: 18.42 },
  { code: 'los', city: '拉各斯', country: '尼日利亚', badge: 'NG', continent: '非洲', lat: 6.52, lon: 3.38 },
  { code: 'cai', city: '开罗', country: '埃及', badge: 'EG', continent: '非洲', lat: 30.04, lon: 31.24 },
  { code: 'nbo', city: '内罗毕', country: '肯尼亚', badge: 'KE', continent: '非洲', lat: -1.29, lon: 36.82 },
  { code: 'cmn', city: '卡萨布兰卡', country: '摩洛哥', badge: 'MA', continent: '非洲', lat: 33.57, lon: -7.59 },

  // —— 大洋洲 ——
  { code: 'syd', city: '悉尼', country: '澳大利亚', badge: 'AU', continent: '大洋洲', lat: -33.87, lon: 151.21 },
  { code: 'mel', city: '墨尔本', country: '澳大利亚', badge: 'AU', continent: '大洋洲', lat: -37.81, lon: 144.96 },
  { code: 'per', city: '珀斯', country: '澳大利亚', badge: 'AU', continent: '大洋洲', lat: -31.95, lon: 115.86 },
  { code: 'bne', city: '布里斯班', country: '澳大利亚', badge: 'AU', continent: '大洋洲', lat: -27.47, lon: 153.03 },
  { code: 'akl', city: '奥克兰', country: '新西兰', badge: 'NZ', continent: '大洋洲', lat: -36.85, lon: 174.76 },
];

/** 各洲的基础延迟（相对位于东亚的观测点，毫秒），仅用于生成逼真的演示数值 */
export const CONTINENT_LATENCY: Record<Region['continent'], [number, number]> = {
  亚洲: [18, 78],
  欧洲: [150, 235],
  北美洲: [165, 290],
  南美洲: [310, 395],
  非洲: [265, 360],
  大洋洲: [175, 265],
};

/** 大洲在筛选器中的展示顺序 */
export const CONTINENT_ORDER: Region['continent'][] = [
  '亚洲',
  '欧洲',
  '北美洲',
  '南美洲',
  '非洲',
  '大洋洲',
];
