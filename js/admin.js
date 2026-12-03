// == Login ==
async function doLogin() {
  const pwd = document.getElementById('loginPwd').value;
  try {
    const res = await fetch(window.location.origin + '/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pwd })
    });
    const data = await res.json();
    if (data.ok) {
      document.getElementById('loginPage').style.display = 'none';
      document.getElementById('adminPage').style.display = 'flex';
      document.getElementById('loginError').textContent = '';
      await Promise.all([loadDashboard(), renderCreatorsTable(), renderCustomersTable(), renderOrdersTable(), renderFeedbacksTable(), renderCasesTable(), loadSettings()]);
      return;
    }
  } catch (_) {}
  // Fallback to localStorage
  const settings = await DB.getSettings();
  if (pwd === settings.adminPassword) {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('adminPage').style.display = 'flex';
    document.getElementById('loginError').textContent = '';
    await Promise.all([loadDashboard(), renderCreatorsTable(), renderCustomersTable(), renderOrdersTable(), renderFeedbacksTable(), renderCasesTable(), loadSettings()]);
  } else {
    document.getElementById('loginError').textContent = '密码错误，请重试';
  }
}

function doLogout() {
  document.getElementById('adminPage').style.display = 'none';
  document.getElementById('loginPage').style.display = 'flex';
  document.getElementById('loginPwd').value = '';
}

// == Sidebar ==
document.querySelectorAll('.sidebar-link[data-tab]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    const tab = document.getElementById('tab-' + link.dataset.tab);
    if (tab) tab.classList.add('active');
    // Refresh data on tab switch
    if (link.dataset.tab === 'customers') renderCustomersTable();
    if (link.dataset.tab === 'orders') renderOrdersTable();
    if (link.dataset.tab === 'cases') renderCasesTable();
  });
});

// == Dashboard ==
async function loadDashboard() {
  const stats = await DB.getStats();
  document.getElementById('statCreators').textContent = stats.creators || 0;
  document.getElementById('statPending').textContent = stats.pending || 0;
  document.getElementById('statCustomers').textContent = stats.customers || 0;
  document.getElementById('statOrders').textContent = stats.orders || 0;
  document.getElementById('statFeedbacks').textContent = stats.feedbacks || 0;
  try {
    const res = await fetch('/api/visits');
    if (res.ok) {
      const v = await res.json();
      document.getElementById('statVisitTotal').textContent = v.total || 0;
      document.getElementById('statVisitToday').textContent = v.today || 0;
      document.getElementById('statVisitWeek').textContent = v.week || 0;
      const dailyBody = document.getElementById('visitDailyBody');
      dailyBody.innerHTML = (v.daily || []).map(d => `<tr><td>${d.day}</td><td>${d.cnt}</td></tr>`).join('') || '<tr><td colspan="2" style="text-align:center;color:var(--text-dim)">暂无数据</td></tr>';
      const recentBody = document.getElementById('visitRecentBody');
      recentBody.innerHTML = (v.recent || []).map(r => {
        const ref = r.referer ? (r.referer.length > 40 ? r.referer.slice(0, 40) + '...' : r.referer) : '-';
        return `<tr><td>${r.visited_at}</td><td>${r.page}</td><td>${r.ip || '-'}</td><td>${ref}</td></tr>`;
      }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-dim)">暂无数据</td></tr>';
    }
  } catch (e) {}
}

// ==================== CREATORS ====================
async function renderCreatorsTable() {
  const tbody = document.getElementById('creatorTableBody');
  const creators = await DB.getCreators();
  tbody.innerHTML = creators.map(c => {
    const statusColor = c.status === '已入驻' ? 'rgba(80,200,80,.15)' : c.status === '待审核' ? 'rgba(247,201,72,.15)' : 'rgba(255,80,80,.15)';
    const statusTextColor = c.status === '已入驻' ? '#50c850' : c.status === '待审核' ? '#f7c948' : '#ff5050';
    return `<tr>
      <td><img src="${c.photo}" class="avatar" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%231a1a2e%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2260%22 text-anchor=%22middle%22 fill=%22%23666%22 font-size=%2236%22>${c.name ? c.name[0] : '?'}</text></svg>'"></td>
      <td><strong>${c.name}</strong>${c.email ? '<br><span style="font-size:11px;color:var(--text-dim)">'+c.email+'</span>' : ''}</td>
      <td>${c.country}</td>
      <td>${c.type}</td>
      <td><span class="tag ${c.role === '影响者' ? 'influencer' : ''}">${c.role}</span></td>
      <td>$${c.price}</td>
      <td><span class="tag" style="background:${statusColor};color:${statusTextColor}">${c.status || '已入驻'}</span></td>
      <td>
        <div class="actions">
          ${c.status === '待审核' ? `<button class="btn btn-sm" style="background:rgba(80,200,80,.15);color:#50c850;border:none" onclick="approveCreator(${c.id})">通过</button><button class="btn btn-sm" style="background:rgba(255,80,80,.15);color:#ff5050;border:none" onclick="rejectCreator(${c.id})">拒绝</button>` : ''}
          <button class="btn btn-outline btn-sm" onclick="editCreator(${c.id})">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCreator(${c.id})">删除</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

let creatorPhotoData = null;

function openCreatorModal(data) {
  creatorPhotoData = null;
  document.getElementById('editCreatorId').value = data ? data.id : '';
  document.getElementById('crName').value = data ? data.name : '';
  document.getElementById('crCountry').value = data ? data.country : '美国';
  document.getElementById('crType').value = data ? data.type : '种草视频';
  document.getElementById('crRole').value = data ? data.role : '素人';
  document.getElementById('crPrice').value = data ? data.price : '';
  document.getElementById('crEmail').value = data ? data.email || '' : '';
  document.getElementById('crPhone').value = data ? data.phone || '' : '';
  document.getElementById('crWechat').value = data ? data.wechat || '' : '';
  document.getElementById('crBio').value = data ? data.bio || '' : '';
  document.getElementById('crPortfolio').value = data ? data.portfolio || '' : '';
  document.getElementById('crStatus').value = data ? data.status || '已入驻' : '已入驻';
  document.getElementById('creatorModalTitle').textContent = data ? '编辑达人' : '添加达人';
  const preview = document.getElementById('photoPreview');
  const placeholder = document.getElementById('photoPlaceholder');
  if (data && data.photo) {
    preview.src = data.photo;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
  } else {
    preview.style.display = 'none';
    placeholder.style.display = 'flex';
  }
  document.getElementById('creatorModal').classList.add('open');
}

document.getElementById('photoDrop').addEventListener('click', () => document.getElementById('photoInput').click());
document.getElementById('photoInput').addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    creatorPhotoData = e.target.result;
    document.getElementById('photoPreview').src = creatorPhotoData;
    document.getElementById('photoPreview').style.display = 'block';
    document.getElementById('photoPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
});

async function saveCreator() {
  const id = document.getElementById('editCreatorId').value;
  const name = document.getElementById('crName').value.trim();
  const country = document.getElementById('crCountry').value;
  const type = document.getElementById('crType').value;
  const role = document.getElementById('crRole').value;
  const price = parseFloat(document.getElementById('crPrice').value);
  if (!name || !price) { alert('请填写完整信息'); return; }

  const existing = (await DB.getCreators()).find(c => c.id === parseInt(id));
  const photo = creatorPhotoData || (existing ? existing.photo : 'images/avatar-1.jpg');
  const data = {
    name, country, type, role, price, photo, video: existing?.video || '',
    email: document.getElementById('crEmail').value.trim(),
    phone: document.getElementById('crPhone').value.trim(),
    wechat: document.getElementById('crWechat').value.trim(),
    bio: document.getElementById('crBio').value.trim(),
    portfolio: document.getElementById('crPortfolio').value.trim(),
    status: document.getElementById('crStatus').value,
  };

  if (id) {
    await DB.updateCreator(parseInt(id), data);
  } else {
    await DB.addCreator({ ...data, video: '' });
  }
  closeModal('creatorModal');
  await Promise.all([renderCreatorsTable(), loadDashboard()]);
}

async function editCreator(id) {
  const c = (await DB.getCreators()).find(cr => cr.id === id);
  if (c) openCreatorModal(c);
}

async function deleteCreator(id) {
  if (!confirm('确定删除这个达人吗？')) return;
  await DB.deleteCreator(id);
  await Promise.all([renderCreatorsTable(), loadDashboard()]);
}

async function approveCreator(id) { await setCreatorStatus(id, '已入驻'); }
async function rejectCreator(id) { await setCreatorStatus(id, '已拒绝'); }
async function setCreatorStatus(id, status) {
  try {
    await fetch(window.location.origin + '/api/creators/' + id + '/status', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status })
    });
  } catch (_) {}
  await Promise.all([renderCreatorsTable(), loadDashboard()]);
}

// ==================== CASES (video wall) ====================
async function renderCasesTable() {
  const tbody = document.getElementById('caseTableBody');
  try {
    const res = await fetch(window.location.origin + '/api/cases?all=1');
    if (!res.ok) throw new Error();
    const cases = await res.json();
    tbody.innerHTML = cases.map((c, i) => `
      <tr>
        <td>
          <div class="actions">
            <button class="btn btn-sm" style="padding:2px 8px" onclick="moveCase(${c.id},-1)" ${i === 0 ? 'disabled' : ''}>&#9650;</button>
            <button class="btn btn-sm" style="padding:2px 8px" onclick="moveCase(${c.id},1)" ${i === cases.length - 1 ? 'disabled' : ''}>&#9660;</button>
          </div>
        </td>
        <td><img src="${c.photo || ''}" class="avatar" onerror="this.style.display='none'"></td>
        <td>${c.video ? '<span class="tag" style="background:rgba(80,200,80,.15);color:#50c850">&#x25B6; 有视频</span>' : '<span style="color:var(--text-dim)">无</span>'}
            ${c.video ? `<div style="font-size:11px;color:var(--text-dim);max-width:160px;overflow:hidden;text-overflow:ellipsis">${c.video}</div>` : ''}</td>
        <td><strong>${c.name}</strong></td>
        <td>${c.type}</td>
        <td>${c.role}</td>
        <td>$${c.price}</td>
        <td><span class="tag" style="background:${c.enabled ? 'rgba(80,200,80,.15)' : 'rgba(255,255,255,.06)'};color:${c.enabled ? '#50c850' : 'rgba(255,255,255,.5)'}">${c.enabled ? '显示' : '隐藏'}</span></td>
        <td>
          <div class="actions">
            <button class="btn btn-outline btn-sm" onclick="editCase(${c.id})">编辑</button>
            <button class="btn btn-danger btn-sm" onclick="deleteCase(${c.id})">删除</button>
          </div>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="9" style="text-align:center;color:var(--text-dim)">暂无视频，点击右上角"添加视频"</td></tr>';
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#ff5050">加载失败，请确认服务已启动</td></tr>';
  }
}

let casePhotoFile = null, caseVideoFile = null;

async function editCase(id) {
  try {
    const res = await fetch(window.location.origin + '/api/cases?all=1');
    const cases = await res.json();
    const c = cases.find(x => x.id === id);
    if (c) openCaseModal(c);
  } catch (_) {}
}

function openCaseModal(data) {
  casePhotoFile = null; caseVideoFile = null;
  document.getElementById('editCaseId').value = data ? data.id : '';
  document.getElementById('csName').value = data ? data.name : '';
  document.getElementById('csType').value = data ? data.type || '种草视频' : '种草视频';
  document.getElementById('csRole').value = data ? data.role || '素人' : '素人';
  document.getElementById('csPrice').value = data ? data.price : '';
  document.getElementById('csEnabled').value = data ? (data.enabled ? '1' : '0') : '1';
  document.getElementById('caseModalTitle').textContent = data ? '编辑视频' : '添加视频';
  const pv = document.getElementById('csPhotoPreview');
  const pp = document.getElementById('csPhotoPlaceholder');
  if (data && data.photo) { pv.src = data.photo; pv.style.display = 'block'; pp.style.display = 'none'; }
  else { pv.style.display = 'none'; pp.style.display = 'flex'; }
  const vv = document.getElementById('csVideoPreview');
  const vp = document.getElementById('csVideoPlaceholder');
  const vc = document.getElementById('csVideoCurrent');
  if (data && data.video) {
    vv.src = data.video; vv.style.display = 'block'; vp.style.display = 'none';
    vc.textContent = '当前视频: ' + data.video;
  } else {
    vv.style.display = 'none'; vp.style.display = 'flex';
    vc.textContent = '';
  }
  document.getElementById('caseModal').classList.add('open');
}

document.getElementById('csPhotoInput').addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  casePhotoFile = file;
  const url = URL.createObjectURL(file);
  document.getElementById('csPhotoPreview').src = url;
  document.getElementById('csPhotoPreview').style.display = 'block';
  document.getElementById('csPhotoPlaceholder').style.display = 'none';
});

document.getElementById('csVideoInput').addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  caseVideoFile = file;
  const url = URL.createObjectURL(file);
  const vv = document.getElementById('csVideoPreview');
  vv.src = url; vv.style.display = 'block';
  document.getElementById('csVideoPlaceholder').style.display = 'none';
  document.getElementById('csVideoCurrent').textContent = '';
});

async function saveCase() {
  const id = document.getElementById('editCaseId').value;
  const name = document.getElementById('csName').value.trim();
  if (!name) { alert('请填写名称'); return; }
  const fd = new FormData();
  fd.append('name', name);
  fd.append('type', document.getElementById('csType').value);
  fd.append('role', document.getElementById('csRole').value);
  fd.append('price', document.getElementById('csPrice').value || '39.9');
  fd.append('enabled', document.getElementById('csEnabled').value);
  if (casePhotoFile) fd.append('photo', casePhotoFile);
  if (caseVideoFile) fd.append('video', caseVideoFile);
  try {
    const url = window.location.origin + (id ? '/api/cases/' + id : '/api/cases');
    const res = await fetch(url, { method: id ? 'PUT' : 'POST', body: fd });
    if (!res.ok) throw new Error(await res.text());
    closeModal('caseModal');
    await renderCasesTable();
  } catch (e) { alert('保存失败: ' + e.message); }
}

async function deleteCase(id) {
  if (!confirm('确定删除这条视频记录吗？')) return;
  try {
    await fetch(window.location.origin + '/api/cases/' + id, { method: 'DELETE' });
    await renderCasesTable();
  } catch (_) {}
}

async function moveCase(id, dir) {
  try {
    const res = await fetch(window.location.origin + '/api/cases?all=1');
    const cases = await res.json();
    const idx = cases.findIndex(x => x.id === id);
    const to = idx + dir;
    if (idx < 0 || to < 0 || to >= cases.length) return;
    const a = cases[idx], b = cases[to];
    const fd = new FormData();
    fd.append('sort_order', b.sort_order);
    await fetch(window.location.origin + '/api/cases/' + a.id, { method: 'PUT', body: fd });
    const fd2 = new FormData();
    fd2.append('sort_order', a.sort_order);
    await fetch(window.location.origin + '/api/cases/' + b.id, { method: 'PUT', body: fd2 });
    await renderCasesTable();
  } catch (_) {}
}

// ==================== CUSTOMERS ====================
async function renderCustomersTable() {
  const tbody = document.getElementById('customerTableBody');
  const customers = await DB.getCustomers();
  tbody.innerHTML = customers.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.company || '-'}</td>
      <td>${c.email || '-'}</td>
      <td>${c.phone || '-'}</td>
      <td>${c.wechat || '-'}</td>
      <td><span class="tag" style="background:${c.status === '已成交' ? 'rgba(80,200,80,.15)' : c.status === '洽谈中' ? 'rgba(247,201,72,.15)' : 'rgba(255,255,255,.06)'};color:${c.status === '已成交' ? '#50c850' : c.status === '洽谈中' ? '#f7c948' : 'rgba(255,255,255,.5)'}">${c.status}</span></td>
      <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.notes || '-'}</td>
      <td>
        <div class="actions">
          <button class="btn btn-outline btn-sm" onclick="editCustomer(${c.id})">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCustomer(${c.id})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openCustomerModal(data) {
  document.getElementById('editCustomerId').value = data ? data.id : '';
  document.getElementById('custName').value = data ? data.name : '';
  document.getElementById('custCompany').value = data ? data.company || '' : '';
  document.getElementById('custEmail').value = data ? data.email || '' : '';
  document.getElementById('custPhone').value = data ? data.phone || '' : '';
  document.getElementById('custWechat').value = data ? data.wechat || '' : '';
  document.getElementById('custStatus').value = data ? data.status || '潜在客户' : '潜在客户';
  document.getElementById('custNotes').value = data ? data.notes || '' : '';
  document.getElementById('customerModalTitle').textContent = data ? '编辑客户' : '添加客户';
  document.getElementById('customerModal').classList.add('open');
}

async function saveCustomer() {
  const id = document.getElementById('editCustomerId').value;
  const name = document.getElementById('custName').value.trim();
  if (!name) { alert('请填写客户姓名'); return; }
  const data = {
    name, company: document.getElementById('custCompany').value.trim(),
    email: document.getElementById('custEmail').value.trim(),
    phone: document.getElementById('custPhone').value.trim(),
    wechat: document.getElementById('custWechat').value.trim(),
    status: document.getElementById('custStatus').value,
    notes: document.getElementById('custNotes').value.trim(),
  };
  if (id) {
    await DB.updateCustomer(parseInt(id), data);
  } else {
    await DB.addCustomer(data);
  }
  closeModal('customerModal');
  await Promise.all([renderCustomersTable(), loadDashboard()]);
}

async function editCustomer(id) {
  const c = (await DB.getCustomers()).find(cr => cr.id === id);
  if (c) openCustomerModal(c);
}

async function deleteCustomer(id) {
  if (!confirm('确定删除这个客户吗？')) return;
  await DB.deleteCustomer(id);
  await Promise.all([renderCustomersTable(), loadDashboard()]);
}

// ==================== ORDERS ====================
async function renderOrdersTable() {
  const tbody = document.getElementById('orderTableBody');
  const orders = await DB.getOrders();
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td>#${o.id}</td>
      <td>${o.customer_name || '客户#' + o.customer_id}</td>
      <td>${o.creator_name || '-'}</td>
      <td>${o.type}</td>
      <td>${o.quantity}</td>
      <td>$${parseFloat(o.total_amount || 0).toFixed(2)}</td>
      <td><span class="tag" style="background:${o.status === '已完成' ? 'rgba(80,200,80,.15)' : o.status === '进行中' ? 'rgba(100,180,255,.15)' : o.status === '已取消' ? 'rgba(255,80,80,.15)' : 'rgba(247,201,72,.15)'};color:${o.status === '已完成' ? '#50c850' : o.status === '进行中' ? '#64b4ff' : o.status === '已取消' ? '#ff5050' : '#f7c948'}">${o.status}</span></td>
      <td style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.notes || '-'}</td>
      <td>
        <div class="actions">
          <button class="btn btn-outline btn-sm" onclick="editOrder(${o.id})">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="deleteOrder(${o.id})">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

async function openOrderModal(data) {
  // Populate customer dropdown
  const custSelect = document.getElementById('ordCustomer');
  const customers = await DB.getCustomers();
  custSelect.innerHTML = customers.map(c => `<option value="${c.id}">${c.name}${c.company ? ' (' + c.company + ')' : ''}</option>`).join('');

  // Populate creator dropdown
  const creatorSelect = document.getElementById('ordCreator');
  const creators = await DB.getCreators();
  creatorSelect.innerHTML = '<option value="">不指定</option>' + creators.map(c => `<option value="${c.id}">${c.name} (${c.country})</option>`).join('');

  document.getElementById('editOrderId').value = '';
  document.getElementById('ordType').value = '种草视频';
  document.getElementById('ordQuantity').value = 1;
  document.getElementById('ordAmount').value = '';
  document.getElementById('ordStatus').value = '待确认';
  document.getElementById('ordNotes').value = '';

  if (data) {
    document.getElementById('editOrderId').value = data.id;
    custSelect.value = data.customer_id || '';
    creatorSelect.value = data.creator_id || '';
    document.getElementById('ordType').value = data.type || '种草视频';
    document.getElementById('ordQuantity').value = data.quantity || 1;
    document.getElementById('ordAmount').value = data.total_amount || '';
    document.getElementById('ordStatus').value = data.status || '待确认';
    document.getElementById('ordNotes').value = data.notes || '';
    document.getElementById('orderModalTitle').textContent = '编辑订单';
  } else {
    document.getElementById('orderModalTitle').textContent = '添加订单';
  }
  document.getElementById('orderModal').classList.add('open');
}

async function saveOrder() {
  const id = document.getElementById('editOrderId').value;
  const customer_id = parseInt(document.getElementById('ordCustomer').value);
  if (!customer_id) { alert('请选择客户'); return; }

  const data = {
    customer_id,
    creator_id: parseInt(document.getElementById('ordCreator').value) || null,
    type: document.getElementById('ordType').value,
    quantity: parseInt(document.getElementById('ordQuantity').value) || 1,
    total_amount: parseFloat(document.getElementById('ordAmount').value) || 0,
    status: document.getElementById('ordStatus').value,
    notes: document.getElementById('ordNotes').value.trim(),
  };

  if (id) {
    await DB.updateOrder(parseInt(id), data);
  } else {
    await DB.addOrder(data);
  }
  closeModal('orderModal');
  await Promise.all([renderOrdersTable(), loadDashboard()]);
}

async function editOrder(id) {
  const o = (await DB.getOrders()).find(or => or.id === id);
  if (o) openOrderModal(o);
}

async function deleteOrder(id) {
  if (!confirm('确定删除这个订单吗？')) return;
  await DB.deleteOrder(id);
  await Promise.all([renderOrdersTable(), loadDashboard()]);
}

// ==================== FEEDBACKS ====================
async function renderFeedbacksTable() {
  const tbody = document.getElementById('feedbackTableBody');
  const feedbacks = await DB.getFeedbacks();
  tbody.innerHTML = feedbacks.map(f => `
    <tr>
      <td><img src="${f.avatar}" class="avatar" onerror="this.style.display='none'"></td>
      <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${f.text}</td>
      <td>${f.author}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteFeedback(${f.id})">删除</button>
      </td>
    </tr>
  `).join('');
}

let feedbackPhotoData = null;

function openFeedbackModal() {
  feedbackPhotoData = null;
  document.getElementById('editFeedbackId').value = '';
  document.getElementById('fbText').value = '';
  document.getElementById('fbAuthor').value = '';
  document.getElementById('fbAvatarPreview').style.display = 'none';
  document.getElementById('fbAvatarPlaceholder').textContent = '点击上传头像';
  document.getElementById('feedbackModal').classList.add('open');
}

document.getElementById('fbAvatarInput').addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    feedbackPhotoData = e.target.result;
    document.getElementById('fbAvatarPreview').src = feedbackPhotoData;
    document.getElementById('fbAvatarPreview').style.display = 'block';
    document.getElementById('fbAvatarPlaceholder').textContent = '';
  };
  reader.readAsDataURL(file);
});

async function saveFeedback() {
  const text = document.getElementById('fbText').value.trim();
  const author = document.getElementById('fbAuthor').value.trim();
  if (!text || !author) { alert('请填写完整信息'); return; }
  const avatar = feedbackPhotoData || 'images/avatar-1.jpg';
  await DB.addFeedback({ text, author, avatar });
  closeModal('feedbackModal');
  await Promise.all([renderFeedbacksTable(), loadDashboard()]);
}

async function deleteFeedback(id) {
  if (!confirm('确定删除这条好评吗？')) return;
  await DB.deleteFeedback(id);
  await Promise.all([renderFeedbacksTable(), loadDashboard()]);
}

// ==================== SETTINGS ====================
async function loadSettings() {
  const s = await DB.getSettings();
  document.getElementById('setSiteName').value = s.siteName || '';
  document.getElementById('setSlogan').value = s.slogan || '';
  document.getElementById('setHeroTitle').value = s.heroTitle || '';
  document.getElementById('setHeroHighlight').value = s.heroHighlight || '';
  document.getElementById('setHeroSub').value = s.heroSub || '';
}

async function saveSettings() {
  await DB.updateSetting('siteName', document.getElementById('setSiteName').value);
  await DB.updateSetting('slogan', document.getElementById('setSlogan').value);
  await DB.updateSetting('heroTitle', document.getElementById('setHeroTitle').value);
  await DB.updateSetting('heroHighlight', document.getElementById('setHeroHighlight').value);
  await DB.updateSetting('heroSub', document.getElementById('setHeroSub').value);
  alert('设置已保存！刷新前台页面即可看到效果。');
}

// ==================== UTILS ====================
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
});
