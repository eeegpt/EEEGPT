(function () {
  if (window.__eeegptAiLoaded) return;
  window.__eeegptAiLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    .ai-fab-btn {
      position: fixed;
      right: 16px;
      bottom: 82px;
      z-index: 950;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 11px 16px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #06449e, #0d6efd);
      color: #ffffff;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 8px 22px rgba(6, 68, 158, 0.38);
      cursor: pointer;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .ai-fab-btn:active { transform: scale(0.95); }
    .ai-fab-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #4fd18b;
      box-shadow: 0 0 8px #4fd18b;
    }
    .ai-chat-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(3px);
      display: none;
      align-items: flex-end;
      justify-content: center;
    }
    .ai-chat-backdrop.open { display: flex; }
    .ai-chat-sheet {
      width: 100%;
      max-width: 520px;
      height: 82vh;
      max-height: 680px;
      background: #f8fafc;
      border-radius: 20px 20px 0 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 -10px 35px rgba(0, 0, 0, 0.25);
    }
    .ai-chat-head {
      background: linear-gradient(135deg, #06449e, #0b5ed7);
      color: #ffffff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .ai-chat-head h3 { margin: 0; font-size: 15px; font-weight: 800; }
    .ai-chat-head small { display: block; font-size: 11px; opacity: 0.88; margin-top: 2px; }
    .ai-head-actions { display: flex; align-items: center; gap: 8px; }
    .ai-icon-btn {
      background: rgba(255, 255, 255, 0.16);
      border: none;
      color: #ffffff;
      border-radius: 8px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .ai-chat-msgs {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ai-msg {
      max-width: 88%;
      padding: 11px 14px;
      border-radius: 14px;
      font-size: 13.5px;
      line-height: 1.65;
      word-wrap: break-word;
    }
    .ai-msg.user {
      align-self: flex-end;
      background: #06449e;
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }
    .ai-msg.bot {
      align-self: flex-start;
      background: #ffffff;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-bottom-left-radius: 4px;
    }
    .ai-msg.bot code {
      background: #eef2ff;
      color: #06449e;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 12.5px;
      font-weight: 600;
    }
    .ai-msg-heading {
      display: block;
      font-weight: 800;
      color: #06449e;
      margin-top: 6px;
      margin-bottom: 2px;
      font-size: 14px;
    }
    .ai-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 14px 10px;
    }
    .ai-chip {
      background: #e0ecff;
      color: #06449e;
      border: 1px solid #bfdbfe;
      border-radius: 999px;
      padding: 6px 11px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
    }
    .ai-chat-form {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
    }
    .ai-chat-input {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
      background: #f8fafc;
      color: #0f172a;
    }
    .ai-chat-input:focus { border-color: #06449e; background: #ffffff; }
    .ai-send-btn {
      background: #06449e;
      color: #ffffff;
      border: none;
      border-radius: 12px;
      padding: 0 16px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .ai-send-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    @media print {
      .ai-fab-btn, .ai-chat-backdrop { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'ai-fab-btn';
  fab.innerHTML = '<span class="ai-fab-dot"></span><span>Ask EEEGPT AI</span>';

  const backdrop = document.createElement('div');
  backdrop.className = 'ai-chat-backdrop';
  backdrop.innerHTML = `
    <div class="ai-chat-sheet" role="dialog" aria-label="EEEGPT AI Assistant">
      <div class="ai-chat-head">
        <div>
          <h3>🤖 EEEGPT AI Assistant</h3>
          <small>BNBC 2020 • RSC V1.0 • NFPA • IEC (বাংলা / English)</small>
        </div>
        <div class="ai-head-actions">
          <button type="button" class="ai-icon-btn" id="aiClearBtn">Clear</button>
          <button type="button" class="ai-icon-btn" id="aiCloseBtn">✕</button>
        </div>
      </div>
      <div class="ai-chat-msgs" id="aiChatMsgs"></div>
      <div class="ai-chips" id="aiQuickChips">
        <button type="button" class="ai-chip">১৫ kW মোটরের কেবল ও ব্রেকার সাইজ কত?</button>
        <button type="button" class="ai-chip">RSC অনুযায়ী থার্মোগ্রাফি ও মেগার টেস্ট কত দিন পর পর?</button>
        <button type="button" class="ai-chip">RSC অডিটে প্যানেল সেফটি ও ইগ্রেস লাইটের নিয়ম কী?</button>
      </div>
      <form class="ai-chat-form" id="aiChatForm">
        <input class="ai-chat-input" id="aiChatInput" type="text" placeholder="BNBC, RSC বা ইলেকট্রিক্যাল প্রশ্ন লিখুন..." autocomplete="off">
        <button class="ai-send-btn" id="aiSendBtn" type="submit">Send</button>
      </form>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(backdrop);

  const msgsEl = document.getElementById('aiChatMsgs');
  const chipsEl = document.getElementById('aiQuickChips');
  const formEl = document.getElementById('aiChatForm');
  const inputEl = document.getElementById('aiChatInput');
  const sendBtn = document.getElementById('aiSendBtn');
  const closeBtn = document.getElementById('aiCloseBtn');
  const clearBtn = document.getElementById('aiClearBtn');

  let history = [];
  let isSending = false;

  function formatText(text) {
    let clean = String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    clean = clean
      .replace(/\$\$/g, '')
      .replace(/\$/g, '')
      .replace(/\\times/g, '×')
      .replace(/\\div/g, '÷')
      .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 ÷ $2)')
      .replace(/^#{1,4}\s*(.+)$/gm, '<span class="ai-msg-heading">$1</span>')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');

    return clean;
  }

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = 'ai-msg ' + (role === 'user' ? 'user' : 'bot');
    div.innerHTML = formatText(text);
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  function resetChat() {
    history = [];
    msgsEl.innerHTML = '';
    chipsEl.style.display = 'flex';
    addMessage('bot', 'আসসালামু আলাইকুম! আমি **EEEGPT AI**। BNBC 2020, RSC V1.0, NFPA, IEC, কেবল সাইজিং বা যেকোনো ইলেকট্রিক্যাল ও অটোমেশন প্রশ্ন বাংলায় বা ইংরেজিতে জিজ্ঞেস করুন।');
  }

  const BN_SUFFIXES = ['গুলোর', 'গুলো', 'দের', 'য়ের', 'ের', 'তে', 'কে', 'রা', 'টি', 'টা', 'র', 'ে'];
  const BN_TO_EN = {
    'সাবস্টেশন': 'substation', 'ট্রান্সফরমার': 'transformer', 'জেনারেটর': 'generator',
    'ক্লিয়ারেন্স': 'clearance', 'ক্লিয়ারেন্স': 'clearance', 'আর্থিং': 'earthing', 'আর্থ': 'earth',
    'ক্যাবল': 'cable', 'কেবল': 'cable', 'তার': 'cable', 'প্যানেল': 'panel', 'ব্রেকার': 'breaker',
    'বজ্রপাত': 'lightning', 'সাইজ': 'size', 'কালার': 'color',
    'অ্যালুমিনিয়াম': 'aluminium', 'অ্যালুমিনিয়াম': 'aluminium', 'ফায়ার': 'fire', 'ফায়ার': 'fire', 'নিউট্রাল': 'neutral',
    'থার্মোগ্রাফি': 'thermography', 'ইনফ্রারেড': 'infrared', 'মেগার': 'megger',
    'ইনসুলেশন': 'insulation', 'এক্সিট': 'exit', 'ইমার্জেন্সি': 'emergency',
    'লাইট': 'lighting', 'আলো': 'lux', 'লাক্স': 'lux',
    'গুদাম': 'warehouse', 'নেকেড': 'naked', 'অ্যালার্ম': 'alarm',
    'স্মোক': 'smoke', 'চেঞ্জওভার': 'changeover', 'লিফট': 'lift',
    'হাইরাইজ': 'high', 'লিন্ট': 'lint', 'শ্যাফট': 'shaft', 'মোটর': 'motor',
    'স্প্রিংকলার': 'sprinkler', 'স্ট্যান্ডপাইপ': 'standpipe', 'এক্সটিংগুইশার': 'extinguisher',
    'সিঁড়ি': 'stair', 'সিঁড়ি': 'stair', 'দরজা': 'door', 'হ্যান্ড্রেইল': 'handrail',
    'গার্ড': 'guard', 'ড্রিল': 'drill', 'কনস্ট্রাকশন': 'construction',
    'স্ক্যাফোল্ড': 'scaffold', 'ফর্মওয়ার্ক': 'formwork', 'ফর্মওয়ার্ক': 'formwork',
    'কংক্রিট': 'concrete', 'কলাম': 'column', 'সিসমিক': 'seismic',
    'ড্যাম্পার': 'damper', 'অ্যাট্রিয়াম': 'atrium', 'অ্যাট্রিয়াম': 'atrium',
    'সিলিন্ডার': 'cylinder', 'ধূমপান': 'smoking', 'পাম্প': 'pump'
  };
  const SHORT_TECH_TOKENS = new Set([
    'lt', 'ht', 'mv', 'hv', 'lv', 'db', 'ip', '5a', 'pe', 'ac', 'dc',
    'rc', 'g2', 'h2', 'e3', 'e4', 'b2', 'f1'
  ]);
  
  function findStdContext(query) {
    try {
      const db = (typeof ACTIVE_STANDARDS_DB !== 'undefined' && Array.isArray(ACTIVE_STANDARDS_DB)) ? ACTIVE_STANDARDS_DB : [];
      if (db.length === 0) return [];
      const stop = ['koto', 'kot', 'what', 'the', 'and', 'for', 'how', 'are', 'কত', 'কেন', 'আছে', 'হবে', 'করে', 'করতে', 'এবং', 'থেকে', 'লাগবে', 'কিভাবে', 'কীভাবে', 'জন্য', 'কোন'];

      const tokens = String(query || '').toLowerCase().split(/[^a-z0-9\u0980-\u09FF]+/).filter(Boolean);
      const wordSet = new Set();
      tokens.forEach(tok => {
        if (/[\u0980-\u09FF]/.test(tok)) {
          const forms = [tok];
          for (const suf of BN_SUFFIXES) {
            if (tok.endsWith(suf) && tok.length - suf.length >= 3) {
              forms.push(tok.slice(0, tok.length - suf.length));
              break;
            }
          }
          forms.forEach(f => {
            if (f.length >= 3) wordSet.add(f);
            if (BN_TO_EN[f]) wordSet.add(BN_TO_EN[f]);
          });
        } else if (tok.length >= 3 || SHORT_TECH_TOKENS.has(tok)) {
          wordSet.add(tok);
        }
      });
      const words = [...wordSet].filter(w => !stop.includes(w));
      if (words.length === 0) return [];

      const scored = db.map(r => {
        const title = `${r.title} ${r.topic} ${r.standard}`.toLowerCase();
        const keys = String(r.keywords || '').toLowerCase();
        const body = `${r.clause} ${r.limits} ${r.summary} ${r.auditCheck}`.toLowerCase();
        let score = 0;
        words.forEach(w => {
          if (title.includes(w)) score += 3;
          if (keys.includes(w)) score += 3;
          if (body.includes(w)) score += 1;
        });
        return { r, score };
      }).filter(x => x.score >= 3).sort((a, b) => b.score - a.score).slice(0, 3);

      return scored.map(({ r }) => ({
        standard: r.standard,
        title: r.title,
        clause: r.clause,
        limits: r.limits,
        summary: r.summary
      }));
    } catch (e) {
      return [];
    }
  }

  async function sendQuestion(text) {
    const q = String(text || '').trim();
    if (!q || isSending) return;

    isSending = true;
    sendBtn.disabled = true;
    chipsEl.style.display = 'none';
    inputEl.value = '';

    addMessage('user', q);
    const loadingEl = addMessage('bot', 'উত্তর তৈরি হচ্ছে...');
    const stdCtx = findStdContext(q);

    try {
      const apiUrl = (location.hostname === 'eeegpt.vercel.app' || location.hostname.endsWith('.vercel.app'))
        ? '/api/chat'
        : 'https://eeegpt.vercel.app/api/chat';
      const res = await fetch(apiUrl, {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q, history, context: stdCtx })
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch (e) {
        throw new Error('Server returned invalid response (' + res.status + '). অ্যাপটি রিফ্রেশ করুন।');
      }

      if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status + ' — অনুগ্রহ করে কয়েক সেকেন্ড পর আবার চেষ্টা করুন।'));

      loadingEl.innerHTML = formatText(data.reply);
      const srcLine = stdCtx.length
        ? '<div style="margin-top:8px;font-size:11px;color:#64748b;">📚 Sources: ' + stdCtx.map(c => formatText(c.standard + ' – ' + c.title)).join(' • ') + ' (server: ' + (data.ctxCount ?? '?') + ')</div>'
        : '<div style="margin-top:8px;font-size:11px;color:#94a3b8;">📚 No matching rule in database</div>';
      loadingEl.insertAdjacentHTML('beforeend', srcLine);
      history.push({ role: 'user', text: q });
      history.push({ role: 'model', text: data.reply });
    } catch (err) {
      loadingEl.innerHTML = formatText('⚠️ দুঃখিত, উত্তর আনা যায়নি: ' + err.message);
    } finally {
      isSending = false;
      sendBtn.disabled = false;
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
  }

  fab.addEventListener('click', () => {
    backdrop.classList.add('open');
    setTimeout(() => inputEl.focus(), 120);
  });
  closeBtn.addEventListener('click', () => backdrop.classList.remove('open'));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.remove('open');
  });
  clearBtn.addEventListener('click', resetChat);
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendQuestion(inputEl.value);
  });
  chipsEl.querySelectorAll('.ai-chip').forEach((btn) => {
    btn.addEventListener('click', () => sendQuestion(btn.textContent));
  });

  const homeEl = document.getElementById('home');
  const appEl = document.querySelector('.app');
  const syncFabVisibility = () => {
    if (!homeEl) return;
    const isHomeVisible = getComputedStyle(homeEl).display !== 'none';
    fab.style.display = isHomeVisible ? 'flex' : 'none';
  };
  syncFabVisibility();
  if (appEl && window.MutationObserver) {
    new MutationObserver(syncFabVisibility).observe(appEl, {
      attributes: true,
      subtree: true,
      attributeFilter: ['style', 'class']
    });
  }

  resetChat();
})();