function getConfig() {
  const scriptProperties = PropertiesService.getScriptProperties();
  
  const botToken = scriptProperties.getProperty('TELEGRAM_BOT_TOKEN');
  const chatId = scriptProperties.getProperty('TELEGRAM_CHAT_ID');
  const sheetId = scriptProperties.getProperty('SHEET_ID');
  const proxyUrl = scriptProperties.getProperty('PROXY_URL');
  const basicAuth = scriptProperties.getProperty('BASIC_AUTH');
  const apdfToken = scriptProperties.getProperty('APDF_TOKEN');
  
  return {
    TELEGRAM_BOT_TOKEN: botToken,
    TELEGRAM_CHAT_ID: chatId,
    SHEET_ID: sheetId,
    PROXY_URL: proxyUrl,
    BASIC_AUTH: basicAuth,
    APDF_TOKEN: apdfToken,
    
    SERVICES: CONFIG_SERVICES
  };
}

const CONFIG_SERVICES = [
  {
    name: 'jyb',
    displayName: '巧巧郎',
    url: 'https://www.kkren.com.tw/',
    enabled: true,
    messageThreadId: 19
  },
  {
    name: 'seednet',
    displayName: 'Seednet',
    url: 'https://service.seed.net.tw',
    enabled: true,
    messageThreadId: 108
  },
  {
    name: 'elf',
    displayName: '一路發',
    url: 'https://www.elf.com.tw',
    enabled: true,
    messageThreadId: 105

  },
  {
    name: 'fet',
    displayName: '遠傳電信',
    url: 'https://www.fetnet.net',
    enabled: true,
    messageThreadId: 93
  },
  {
    name: 'hinet',
    displayName: '中華電信',
    url: 'https://www.hinet.net',
    enabled: true,
    messageThreadId: 90
  },
  {
    name: 'homeplus',
    displayName: '中嘉寬頻',
    url: 'https://www.homeplus.net.tw',
    enabled: true,
    messageThreadId: 134
  },
  {
    name: 'costco',
    displayName: '好市多',
    url: 'https://www.costco.com.tw',
    enabled: true,
    messageThreadId: 267
  },
  {
    name: 'taiwanmobile',
    displayName: '台灣大哥大',
    url: 'https://www.taiwanmobile.com',
    enabled: true,
    messageThreadId: 317
  },
  {
    name: 'cpc',
    displayName: '台灣中油',
    url: 'https://www.cpc.com.tw',
    enabled: true,
    messageThreadId: 439
  },
  {
    name: 'smc',
    displayName: '台灣海纜動態',
    url: 'https://smc.peering.tw',
    enabled: true,
    messageThreadId: 751
  },
  {
    name: 'tncfd',
    displayName: '台南消防出勤',
    url: 'https://119dts.tncfd.gov.tw/DTS/caselist/html',
    enabled: true,
    messageThreadId: 965,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'tpcfd',
    displayName: '台北消防出勤',
    url: 'https://service119.tfd.gov.tw/service119/citizenCase/caseList',
    enabled: true,
    messageThreadId: 1358,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'tccfd',
    displayName: '台中消防出勤',
    url: 'https://www.fire.taichung.gov.tw/caselist/index.asp?Parser=99,8,226,,,,,,,,1',
    enabled: true,
    messageThreadId: 1791,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ntpcfd',
    displayName: '新北消防出勤',
    url: 'https://e.ntpc.gov.tw/v3/api/map/dynamic/layer/rescue',
    enabled: true,
    messageThreadId: 9277,
    pruneSeparator: '_' 
  },
  {
    name: 'kcfd',
    displayName: '高雄消防出勤',
    url: 'https://119dts.fdkc.gov.tw/tyfdapp/webControlKC?page=Tfqve7Vz8sjTOllavM2iqQ==&f=IC2SZJqIMDj1EwKMezrgvw==',
    enabled: true,
    messageThreadId: 38480,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'chfd',
    displayName: '彰化消防出勤',
    url: 'https://www.chfd.gov.tw/RealInfo/index.aspx?Parser=99,3,29',
    enabled: true,
    messageThreadId: 38488,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'cycfd',
    displayName: '嘉義消防出勤',
    url: 'https://cycfb.cyhg.gov.tw/DisasterPrevent.aspx?n=5F10482409025004&sms=ED4E0CDDC2EA92E6',
    enabled: true,
    messageThreadId: 615148,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'tyfd',
    displayName: '桃園消防出勤',
    url: 'https://www.tyfd.gov.tw/cht/index.php?act=caselist',
    enabled: false,
    messageThreadId: 666059,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'hcfd',
    displayName: '新竹市消防出勤',
    url: 'https://119.hcfd.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666060,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'mlfd',
    displayName: '苗栗消防出勤',
    url: 'https://119mlfire.mlfd.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666061,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ntfd',
    displayName: '南投消防出勤',
    url: 'https://www.ntfd.gov.tw/index.php?act=caselist',
    enabled: false,
    messageThreadId: 666062,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ylfd',
    displayName: '雲林消防出勤',
    url: 'https://119.ylfire.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666063,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'cyfd',
    displayName: '嘉義市消防出勤',
    url: 'https://cyfd.chiayi.gov.tw/DisasterPrevent.aspx?n=12579&sms=0',
    enabled: false,
    messageThreadId: 666064,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ptfd',
    displayName: '屏東消防出勤',
    url: 'https://ptloc119.ptfire.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666065,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ilfd',
    displayName: '宜蘭消防出勤',
    url: 'https://nfa119.e-land.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666066,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'klfd',
    displayName: '基隆消防出勤',
    url: 'https://klc-dt.klfd.klcg.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666067,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'ttfd',
    displayName: '臺東消防出勤',
    url: 'https://dt.ttfd.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666068,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'phfd',
    displayName: '澎湖消防出勤',
    url: 'https://119dts.phfd.gov.tw/DTS/caselist/html',
    enabled: false,
    messageThreadId: 666069,
    pruneSeparator: '_',
    enableMessageEdit: true
  },
  {
    name: 'fa',
    displayName: '農業部漁業署',
    url: 'https://www.fa.gov.tw/list.php?theme=Ship_notice',
    enabled: true,
    messageThreadId: 73549
  }
];

function viewScriptProperties() {
  const scriptProperties = PropertiesService.getScriptProperties();
  const props = scriptProperties.getProperties();
  
  for (const key in props) {
    const value = props[key];
    const maskedValue = key.includes('TOKEN') ? value.substring(0, 10) + '...' : value;
    Logger.log(`${key}: ${maskedValue}`);
  }
}
