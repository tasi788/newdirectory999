// 各縣市消防局即時案件列表共用解析：依表頭文字對應欄位，不依欄位順序。
// fetchUrl 為實際抓取的網址；顯示用網址放在 Config.js 的 url。
const FIRE_DISPATCH_SOURCES = {
  tyfd: 'https://www.tyfd.gov.tw/cht/index.php?act=caselist',
  hcfd: 'https://119.hcfd.gov.tw/DTS/caselist/html',
  mlfd: 'https://119mlfire.mlfd.gov.tw/DTS/caselist/html',
  ntfd: 'https://www.ntfd.gov.tw/index.php?act=caselist',
  ylfd: 'https://119.ylfire.gov.tw/DTS/caselist/html',
  cyfd: 'https://cyfd.chiayi.gov.tw/Common/Getfdcaselist.ashx?mode=Page',
  ptfd: 'https://ptloc119.ptfire.gov.tw/DTS/caselist/html',
  ilfd: 'https://nfa119.e-land.gov.tw/DTS/caselist/html',
  klfd: 'https://klc-dt.klfd.klcg.gov.tw/DTS/caselist/html',
  ttfd: 'https://dt.ttfd.gov.tw/DTS/caselist/html',
  phfd: 'https://119dts.phfd.gov.tw/DTS/caselist/html'
};

const FIRE_DISPATCH_COLUMNS = {
  time: /受理|發生時間/,
  type: /^案類/,
  subType: /^案別$/,
  location: /地點/,
  unit: /派遣分隊/,
  status: /執行狀況|案件狀態/
};

const FIRE_DISPATCH_MAX_AGE_MS = 6 * 60 * 60 * 1000;

class FireDispatchService extends ServiceInterface {
  constructor(serviceName) {
    super(serviceName);
    this.apiUrl = FIRE_DISPATCH_SOURCES[serviceName];
  }

  fetch() {
    try {
      const config = getConfig();
      let fetchUrl = this.apiUrl;
      const options = { muteHttpExceptions: true };
      if (config.PROXY_URL && config.BASIC_AUTH) {
        fetchUrl = `${config.PROXY_URL}/${this.apiUrl}`;
        options.headers = {
          'Authorization': `Basic ${Utilities.base64Encode(config.BASIC_AUTH)}`
        };
      }

      const response = UrlFetchApp.fetch(fetchUrl, options);
      if (response.getResponseCode() !== 200) {
        Logger.log(`${this.serviceName} HTTP ${response.getResponseCode()}`);
        return [];
      }

      return this.parse(response.getContentText('UTF-8'), Date.now());
    } catch (e) {
      Logger.log(`Error fetching ${this.serviceName} announcements: ${e.message}`);
      return [];
    }
  }

  parse(html, now) {
    const rows = this.extractRows(html);
    const headerIndex = rows.findIndex(cells => cells.some(c => FIRE_DISPATCH_COLUMNS.time.test(c)));
    if (headerIndex < 0) {
      Logger.log(`${this.serviceName} header not found`);
      return [];
    }

    const header = rows[headerIndex];
    const column = {};
    for (const [field, pattern] of Object.entries(FIRE_DISPATCH_COLUMNS)) {
      column[field] = header.findIndex(c => pattern.test(c));
    }
    if (column.time < 0 || column.location < 0 || column.status < 0) {
      Logger.log(`${this.serviceName} required columns missing: ${header.join('|')}`);
      return [];
    }

    const announcements = [];
    for (const cells of rows.slice(headerIndex + 1)) {
      if (cells.length !== header.length) continue;

      const timestamp = this.parseTime(cells[column.time]);
      // 頁面常殘留舊案件或範例資料，只取 6 小時內的案件
      if (!timestamp || now - timestamp > FIRE_DISPATCH_MAX_AGE_MS || timestamp - now > 86400000) continue;

      const inTime = Utilities.formatDate(new Date(timestamp), 'Asia/Taipei', 'yyyy/MM/dd HH:mm:ss');
      const type = column.type >= 0 ? cells[column.type] : '';
      const subType = column.subType >= 0 ? cells[column.subType] : '';
      const location = cells[column.location];
      const unit = column.unit >= 0 ? cells[column.unit] : '';
      const status = cells[column.status];
      const fullType = subType ? `${type}-${subType}` : type;

      // 派遣分隊在「已受理」時可能為空，前綴只用受理時間與地點
      const prefix = this.generateMD5(inTime + location);

      const announcement = this.formatAnnouncement({
        title: `${location} - ${fullType}`,
        content: status,
        poster: '',
        create_date: inTime,
        url: this.apiUrl,
        id: `${prefix}_${status}`
      });
      announcement.data = {
        inTime,
        type: this.escapeHtml(fullType),
        status: this.escapeHtml(status),
        location: this.escapeHtml(location),
        unit: this.escapeHtml(unit)
      };
      announcements.push(announcement);
    }

    return announcements.sort((a, b) => this.parseTime(a.create_date) - this.parseTime(b.create_date));
  }

  // 支援 <table><tr><td> 與桃園的 <div class="tr"><div class="td">
  extractRows(html) {
    const clean = html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<span class="title">[\s\S]*?<\/span>/g, '');
    const rowRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>|<div class="tr">((?:\s*<div class="t[hd]\b[^"]*">[\s\S]*?<\/div>)+)/g;
    const cellRegex = /<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>|<div class="t[hd]\b[^"]*">([\s\S]*?)<\/div>/g;

    const rows = [];
    let rowMatch;
    while ((rowMatch = rowRegex.exec(clean)) !== null) {
      const rowHtml = rowMatch[1] !== undefined ? rowMatch[1] : rowMatch[2];
      const cells = [];
      let cellMatch;
      cellRegex.lastIndex = 0;
      while ((cellMatch = cellRegex.exec(rowHtml)) !== null) {
        const cellHtml = cellMatch[2] !== undefined ? cellMatch[2] : cellMatch[3];
        cells.push(this.stripHtml(cellHtml).replace(/\s+/g, ' ').trim());
      }
      if (cells.length > 0) rows.push(cells);
    }
    return rows;
  }

  // 支援 2026/11/25 09:45:11、2026-11-25 08:21、民國 115-11-25 09:45:11
  parseTime(text) {
    const match = /^(\d{2,4})[\/-](\d{1,2})[\/-](\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(text || '');
    if (!match) return 0;
    let year = parseInt(match[1], 10);
    if (year < 1911) year += 1911;
    const pad = n => String(n).padStart(2, '0');
    const iso = `${year}-${pad(match[2])}-${pad(match[3])}T${pad(match[4])}:${match[5]}:${match[6] || '00'}+08:00`;
    const timestamp = new Date(iso).getTime();
    return isNaN(timestamp) ? 0 : timestamp;
  }

  skip() {
    try {
      return this.fetch().map(a => a.id);
    } catch (e) {
      Logger.log(`Error in ${this.serviceName} skip: ${e.message}`);
      return [];
    }
  }

  buildMessage(announcement, serviceConfig) {
    const data = announcement.data;
    if (!data) return `New Announcement: ${announcement.title}`;

    const typeEmoji = data.type.includes('救護') ? '🏥' : '🚒';

    const status = data.status || '';
    let statusEmoji = '';
    if (status.includes('受理') || status.includes('派遣')) statusEmoji = '🚨';
    else if (status.includes('出動') || status.includes('處理中') || status.includes('執行中')) statusEmoji = '💨';
    else if (status.includes('到達')) statusEmoji = '📍';
    else if (status.includes('火已滅')) statusEmoji = '🧯';
    else if (status.includes('送醫')) statusEmoji = '🚑';
    else if (status.includes('到院') || status.includes('離院')) statusEmoji = '🏥';
    else if (status.includes('返隊中')) statusEmoji = '🔙';
    else if (status.includes('已返隊')) statusEmoji = '🏠';

    const displayName = serviceConfig.displayName || this.serviceName;
    const siteUrl = serviceConfig.url || this.apiUrl;

    return `${typeEmoji} <a href="${siteUrl}">${displayName}</a> | ${status || '未填'} ${statusEmoji}\n\n` +
      `📍 <b>${data.location}</b> (${data.type})\n` +
      `單位: ${data.unit || '未填'}\n` +
      `時間: ${data.inTime}`;
  }

  generateMD5(text) {
    const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, text, Utilities.Charset.UTF_8);
    let hashString = '';
    for (let i = 0; i < rawHash.length; i++) {
      const byte = rawHash[i];
      hashString += (byte < 0 ? byte + 256 : byte).toString(16).padStart(2, '0');
    }
    return hashString;
  }
}
