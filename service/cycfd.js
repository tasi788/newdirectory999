class CycfdService extends ServiceInterface {
  constructor() {
    super('cycfd');
    this.apiUrl = 'https://cycfb.cyhg.gov.tw/DisasterPrevent.aspx?n=5F10482409025004&sms=ED4E0CDDC2EA92E6';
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
        Logger.log(`CYCFD HTTP ${response.getResponseCode()}`);
        return [];
      }

      const content = response.getContentText('UTF-8');
      const tableMatch = /<table[^>]*class="disaster_form"[^>]*>([\s\S]*?)<\/table>/.exec(content);
      if (!tableMatch) {
        Logger.log('CYCFD table not found');
        return [];
      }

      const announcements = [];
      const rowRegex = /<tr>([\s\S]*?)<\/tr>/g;
      let rowMatch;
      while ((rowMatch = rowRegex.exec(tableMatch[1])) !== null) {
        const tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/g;
        const cells = [];
        let tdMatch;
        while ((tdMatch = tdRegex.exec(rowMatch[1])) !== null) {
          cells.push(this.stripHtml(tdMatch[1]).replace(/\s+/g, ' ').trim());
        }
        if (cells.length < 5) continue;

        const inTimeRaw = cells[0];
        const inTime = this.toGregorian(inTimeRaw);
        const type = cells[1];
        const location = cells[2];
        const unit = cells[3];
        const status = cells[4];
        if (!inTime) continue;

        const prefix = this.generateMD5(inTimeRaw + unit);
        const id = `${prefix}_${status}`;

        const announcement = this.formatAnnouncement({
          title: `${location} - ${type}`,
          content: status,
          poster: '',
          create_date: inTime,
          url: this.apiUrl,
          id: id
        });

        announcement.data = {
          inTime,
          type,
          status,
          location,
          unit
        };

        announcements.push(announcement);
      }

      return announcements.sort((a, b) => {
        return this.parseTime(a.create_date) - this.parseTime(b.create_date);
      });
    } catch (e) {
      Logger.log(`Error fetching CYCFD announcements: ${e.message}`);
      return [];
    }
  }

  skip() {
    try {
      const announcements = this.fetch();
      return announcements.map(a => a.id);
    } catch (e) {
      Logger.log(`Error in CYCFD skip: ${e.message}`);
      return [];
    }
  }

  buildMessage(announcement, serviceConfig) {
    const data = announcement.data;
    if (!data) return `New Announcement: ${announcement.title}`;

    let typeEmoji = '🚒';
    if (data.type.includes('救護')) {
      typeEmoji = '🏥';
    }

    const status = data.status || '';
    let statusEmoji = '';
    if (status.includes('出勤') || status.includes('派遣')) statusEmoji = '🚨';
    else if (status.includes('到達')) statusEmoji = '📍';
    else if (status.includes('送往') || status.includes('送醫')) statusEmoji = '🚑';
    else if (status.includes('返隊') || status.includes('任務完成') || status.includes('到院')) statusEmoji = '🏠';

    const displayName = serviceConfig.displayName || '嘉義消防出勤';
    const siteUrl = serviceConfig.url || this.apiUrl;
    const statusText = status || '未填';

    return `${typeEmoji} <a href="${siteUrl}">${displayName}</a> | ${statusText} ${statusEmoji}\n\n` +
      `📍 <b>${data.location}</b> (${data.type})\n` +
      `單位: ${data.unit}\n` +
      `時間: ${data.inTime}`;
  }

  toGregorian(text) {
    const match = /^(\d+)-(\d+)-(\d+)(.*)$/.exec(text || '');
    if (!match) return text;
    let year = parseInt(match[1], 10);
    if (year < 1911) year += 1911;
    return `${year}-${match[2]}-${match[3]}${match[4]}`;
  }

  parseTime(text) {
    const match = /^(\d+)-(\d+)-(\d+)\s+(\d+):(\d+):(\d+)/.exec(text || '');
    if (!match) return 0;
    return new Date(
      parseInt(match[1], 10),
      parseInt(match[2], 10) - 1,
      parseInt(match[3], 10),
      parseInt(match[4], 10),
      parseInt(match[5], 10),
      parseInt(match[6], 10)
    ).getTime();
  }

  generateMD5(text) {
    const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, text, Utilities.Charset.UTF_8);
    let hashString = '';
    for (let i = 0; i < rawHash.length; i++) {
      const byte = rawHash[i];
      if (byte < 0) {
        hashString += (byte + 256).toString(16).padStart(2, '0');
      } else {
        hashString += byte.toString(16).padStart(2, '0');
      }
    }
    return hashString;
  }
}
