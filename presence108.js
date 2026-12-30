(() => {
  const indicator = document.getElementById('siteOnline108');
  if (!indicator || table) return;

  // One anonymous browser ID per day, shared by tabs on this origin.
  const day = Math.floor(Date.now() / 86400000);
  const key = 'party-online-identity';
  let id = crypto.randomUUID();
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved?.day === day && /^[a-f0-9-]{36}$/.test(saved.id)) id = saved.id;
    else localStorage.setItem(key, JSON.stringify({ day, id }));
  } catch {}

  const active = new Map();
  const topic = 'games/1016093255-cloud/party-drink/online/v1';
  let started = false, subscribed = false, client, response;
  function display() {
    if (!subscribed) return;
    const now = Date.now();
    for (const [key, seen] of active) if (now - seen > 65000) active.delete(key);
    active.set(id, now);
    indicator.textContent = '全站在线 ' + active.size + ' 人';
    indicator.title = '按最近活跃的浏览器估算，包含不同房间';
  }
  function publish(type) {
    if (subscribed && client.connected) client.publish(topic, JSON.stringify({ id, type }));
  }
  function start() {
    if (started) return;
    started = true;
    indicator.hidden = false;
    indicator.textContent = '在线人数连接中';
    const script = document.createElement('script');
    script.src = './mqtt.min.js?v=223';
    script.onerror = () => {
      started = false;
      indicator.textContent = '在线人数暂不可用';
    };
    script.onload = () => {
      client = mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: 'pop' + crypto.randomUUID().replaceAll('-', '').slice(0, 19),
        clean: true, connectTimeout: 7500, reconnectPeriod: 3000, keepalive: 20, resubscribe: false
      });
      client.on('connect', () => {
        client.subscribe(topic, error => {
          if (error || !client.connected) return;
          subscribed = true;
          active.clear();
          display();
          publish('query');
        });
      });
      const offline = () => {
        subscribed = false;
        indicator.textContent = '在线人数暂不可用';
      };
      client.on('close', offline);
      client.on('error', offline);
      client.on('message', (channel, data) => {
        if (!subscribed || channel !== topic || data.length > 128) return;
        try {
          const peer = JSON.parse(String(data));
          if (!/^[a-f0-9-]{36}$/.test(peer.id) || !['query', 'here'].includes(peer.type)) return;
          active.set(peer.id, Date.now());
          display();
          if (peer.type === 'query' && peer.id !== id) {
            clearTimeout(response);
            response = setTimeout(() => publish('here'), 100 + Math.random() * 900);
          }
        } catch {}
      });
      setInterval(() => { display();publish('here'); }, 22000);
      window.addEventListener('pageshow', () => publish('here'));
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) { display();publish('query'); }
      });
    };
    document.head.append(script);
  }
  if (window.welcomePending) window.addEventListener('welcomeaccepted', start);
  else start();
})();

