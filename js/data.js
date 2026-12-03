// Data Layer — supports both API mode (Express+MySQL) and localStorage fallback
const API_BASE = window.location.origin;
const USE_API = true; // Set to false to use localStorage only

const DB = {
  _prefix: 'lanhai_',
  _data: null,

  init() {
    const raw = localStorage.getItem(this._prefix + 'data');
    if (raw) {
      this._data = JSON.parse(raw);
    } else {
      this._seedLocal();
      this.save();
    }
    return this;
  },

  _seedLocal() {
    this._data = {
      creators: [
        { id: 1, name: '威尔', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/wei-er.jpg.jpg', video: '/uploads/videos/wei-er.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 21 },
        { id: 2, name: '维维', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/wei-wei.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 20 },
        { id: 3, name: '穆维娲', country: '西班牙', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/mu-weihua.jpg.jpg', video: '/uploads/videos/mu-weihua.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 19 },
        { id: 4, name: '约纳坦', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/yue-natan.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 18 },
        { id: 5, name: '吉蒂', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ji-di.jpg.jpg', video: '/uploads/videos/ji-di.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 17 },
        { id: 6, name: '史蒂金', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/shi-jin.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 16 },
        { id: 7, name: '格里克', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ge-li-ke.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 15 },
        { id: 8, name: '安德', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/an-de.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 14 },
        { id: 9, name: '维娜可', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/wei-na-ke.jpg.jpg', video: '/uploads/videos/wei-na-ke.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 13 },
        { id: 10, name: '马儿科', country: '意大利', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ma-er-ke.jpg.jpg', video: '/uploads/videos/ma-er-ke.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 12 },
        { id: 11, name: '艾玛莉亚', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ai-ma-li-ya.jpg.jpg', video: '/uploads/videos/ai-ma-li-ya.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 11 },
        { id: 12, name: '巴克斯', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ba-ke-si.jpg.jpg', video: '/uploads/videos/ba-ke-si.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 10 },
        { id: 13, name: '琼妮', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/qiong-ni.jpg.jpg', video: '/uploads/videos/qiong-ni.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 9 },
        { id: 14, name: '瓦妮莎', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/wa-ni-sha.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 8 },
        { id: 15, name: '巴奇', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/ba-qi.jpg.jpg', video: '/uploads/videos/ba-qi.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 7 },
        { id: 16, name: '卢卡斯', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/lu-ka-si.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 6 },
        { id: 17, name: '内瓦多', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/nei-wa-duo.jpg.jpg', video: '/uploads/videos/nei-wa-duo.mp4', status: '已入驻', createdAt: Date.now() - 86400000 * 5 },
        { id: 18, name: '瓦努', country: '美国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/wa-nu.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 4 },
        { id: 19, name: '默克', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/mo-ke.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 3 },
        { id: 20, name: '耶娃', country: '德国', type: '种草视频', role: '素人', price: 39.9, photo: 'images/models/ye-wa.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 * 2 },
        { id: 21, name: '詹妮弗', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/zhan-ni-fu.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() - 86400000 },
        { id: 22, name: '詹森', country: '美国', type: '种草视频', role: '影响者', price: 39.9, photo: 'images/models/zhan-sen.jpg.jpg', video: '', status: '已入驻', createdAt: Date.now() },
      ],
      customers: [
        { id: 1, name: '张伟', company: '深圳锐创科技', email: 'zhang@example.com', phone: '13800138001', wechat: 'zhangwei', status: '已成交', notes: '长期合作客户', createdAt: Date.now() - 86400000 * 30 },
        { id: 2, name: '李娜', company: '广州出海电商', email: 'lina@example.com', phone: '13800138002', wechat: 'lina88', status: '洽谈中', notes: '咨询品牌视频', createdAt: Date.now() - 86400000 * 10 },
      ],
      orders: [
        { id: 1, customer_id: 1, customer_name: '张伟', creator_id: 1, creator_name: '威尔', type: '种草视频', quantity: 10, total_amount: 399, status: '已完成', notes: '', createdAt: Date.now() - 86400000 * 20 },
        { id: 2, customer_id: 2, customer_name: '李娜', creator_id: 3, creator_name: '穆维娅', type: '品牌视频', quantity: 3, total_amount: 149.7, status: '进行中', notes: '需要西班牙语', createdAt: Date.now() - 86400000 * 5 },
      ],
      feedbacks: [
        { id: 1, text: '澜海纵横的创作者质量非常高，视频拍摄专业，转化效果远超预期。合作以来我们的ROI提升了3倍。', author: '深圳某跨境大卖 张总', avatar: 'images/avatar-1.jpg' },
        { id: 2, text: '价格透明，服务到位。39.9美金的价格能做出这样的视频质量，真的很超值。已经长期合作了。', author: '广州某品牌出海 李总', avatar: 'images/avatar-2.jpg' },
        { id: 3, text: '从选人到交片，整个流程非常顺畅。运营团队响应快，售后也很靠谱，强烈推荐。', author: '杭州某跨境电商 王总', avatar: 'images/avatar-3.jpg' },
      ],
      settings: {
        siteName: '澜海纵横', slogan: '让品牌被世界看见',
        heroTitle: '让中国品牌', heroHighlight: '被世界看见',
        heroSub: '海外种草视频 / UGC视频 / 品牌营销，一站式跨境视频营销解决方案',
        adminPassword: 'admin123',
      }
    };
  },

  // --- API Helpers ---
  async _fetch(url, opts = {}) {
    if (!USE_API) return null;
    try {
      const res = await fetch(API_BASE + url, {
        headers: { 'Content-Type': 'application/json', ...opts.headers },
        ...opts,
      });
      if (!res.ok) throw new Error(await res.text());
      return await res.json();
    } catch (e) {
      console.warn('API call failed, using localStorage:', e.message);
      return null;
    }
  },

  // --- Creators ---
  async getCreators() {
    if (USE_API) {
      const data = await this._fetch('/api/creators');
      if (data) return data;
    }
    return (this._data ? this._data.creators : []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  async addCreator(creator) {
    if (USE_API) {
      const data = await this._fetch('/api/creators', {
        method: 'POST',
        body: JSON.stringify(creator),
        headers: { 'Content-Type': 'application/json' }
      });
      if (data) return data;
    }
    creator.id = Date.now(); creator.createdAt = Date.now();
    this._data.creators.push(creator); this.save();
    return creator;
  },

  async updateCreator(id, updates) {
    if (USE_API) {
      const data = await this._fetch('/api/creators/' + id, {
        method: 'PUT', body: JSON.stringify(updates),
        headers: { 'Content-Type': 'application/json' }
      });
      if (data) return data;
    }
    const idx = this._data.creators.findIndex(c => c.id === id);
    if (idx === -1) return null;
    Object.assign(this._data.creators[idx], updates); this.save();
    return this._data.creators[idx];
  },

  async deleteCreator(id) {
    if (USE_API) { await this._fetch('/api/creators/' + id, { method: 'DELETE' }); return; }
    this._data.creators = this._data.creators.filter(c => c.id !== id);
    this._data.cases = this._data.cases.filter(c => c.id !== id); this.save();
  },

  async getCases() {
    if (USE_API) {
      const d = await this._fetch('/api/cases');
      if (d) return d.slice(0, 8);
    }
    const creators = await this.getCreators();
    const withVideo = creators.filter(c => c.video);
    return withVideo.length ? withVideo.slice(0, 8) : creators.slice(0, 8);
  },

  // --- Customers ---
  async getCustomers() {
    if (USE_API) { const d = await this._fetch('/api/customers'); if (d) return d; }
    return this._data ? this._data.customers || [] : [];
  },

  async addCustomer(c) {
    if (USE_API) { const d = await this._fetch('/api/customers', { method: 'POST', body: JSON.stringify(c), headers: { 'Content-Type': 'application/json' } }); if (d) return d; }
    c.id = Date.now(); c.createdAt = Date.now();
    this._data.customers.push(c); this.save(); return c;
  },

  async updateCustomer(id, updates) {
    if (USE_API) { const d = await this._fetch('/api/customers/' + id, { method: 'PUT', body: JSON.stringify(updates), headers: { 'Content-Type': 'application/json' } }); if (d) return d; }
    const idx = this._data.customers.findIndex(c => c.id === id);
    if (idx === -1) return null;
    Object.assign(this._data.customers[idx], updates); this.save();
    return this._data.customers[idx];
  },

  async deleteCustomer(id) {
    if (USE_API) { await this._fetch('/api/customers/' + id, { method: 'DELETE' }); return; }
    this._data.customers = this._data.customers.filter(c => c.id !== id); this.save();
  },

  // --- Orders ---
  async getOrders() {
    if (USE_API) { const d = await this._fetch('/api/orders'); if (d) return d; }
    return this._data ? this._data.orders || [] : [];
  },

  async addOrder(o) {
    if (USE_API) { const d = await this._fetch('/api/orders', { method: 'POST', body: JSON.stringify(o), headers: { 'Content-Type': 'application/json' } }); if (d) return d; }
    o.id = Date.now(); o.createdAt = Date.now();
    this._data.orders.push(o); this.save(); return o;
  },

  async updateOrder(id, updates) {
    if (USE_API) { const d = await this._fetch('/api/orders/' + id, { method: 'PUT', body: JSON.stringify(updates), headers: { 'Content-Type': 'application/json' } }); if (d) return d; }
    const idx = this._data.orders.findIndex(o => o.id === id);
    if (idx === -1) return null;
    Object.assign(this._data.orders[idx], updates); this.save();
    return this._data.orders[idx];
  },

  async deleteOrder(id) {
    if (USE_API) { await this._fetch('/api/orders/' + id, { method: 'DELETE' }); return; }
    this._data.orders = this._data.orders.filter(o => o.id !== id); this.save();
  },

  // --- Feedbacks ---
  async getFeedbacks() {
    if (USE_API) { const d = await this._fetch('/api/feedbacks'); if (d) return d; }
    return this._data ? this._data.feedbacks || [] : [];
  },

  async addFeedback(fb) {
    if (USE_API) { const d = await this._fetch('/api/feedbacks', { method: 'POST', body: JSON.stringify(fb), headers: { 'Content-Type': 'application/json' } }); if (d) return d; }
    fb.id = Date.now(); this._data.feedbacks.push(fb); this.save(); return fb;
  },

  async deleteFeedback(id) {
    if (USE_API) { await this._fetch('/api/feedbacks/' + id, { method: 'DELETE' }); return; }
    this._data.feedbacks = this._data.feedbacks.filter(f => f.id !== id); this.save();
  },

  // --- Settings ---
  async getSettings() {
    if (USE_API) { const d = await this._fetch('/api/settings'); if (d) { this._data = this._data || {}; this._data.settings = d; return d; } }
    return this._data ? this._data.settings : {};
  },

  async updateSetting(key, value) {
    if (USE_API) {
      const d = await this._fetch('/api/settings', { method: 'PUT', body: JSON.stringify({ [key]: value }), headers: { 'Content-Type': 'application/json' } });
      if (d && d.ok) return;
    }
    if (this._data) { this._data.settings[key] = value; this.save(); }
  },

  // --- Stats ---
  async getStats() {
    if (USE_API) { const d = await this._fetch('/api/stats'); if (d) return d; }
    const creators = await this.getCreators();
    return {
      creators: creators.length,
      pending: creators.filter(c => c.status === '待审核').length,
      customers: (await this.getCustomers()).length,
      orders: (await this.getOrders()).length,
      feedbacks: (await this.getFeedbacks()).length,
    };
  },

  // --- LocalStorage ---
  save() {
    localStorage.setItem(this._prefix + 'data', JSON.stringify(this._data));
  }
};

DB.init();
