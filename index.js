const express = require('express');
const { Level } = require('level');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// KV数据库
const db = new Level('./kv-db', { valueEncoding: 'binary' });

// 模板引擎（网页面板）
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 解析表单、原始请求体
app.use(express.urlencoded({ extended: true }));
app.use(express.text({ type: '*/*', limit: '25mb' }));
app.use(express.json());

// ====================== 网页管理面板路由 ======================
app.get('/', async (req, res) => {
  const prefix = req.query.prefix || '';
  const keys = [];
  const stream = db.keys({ gt: prefix, lt: prefix + '\xff' });
  for await (const k of stream) keys.push(k);
  res.render('index', { keys, prefix });
});

// 网页提交新增key
app.post('/web/put', async (req, res) => {
  const { key, value } = req.body;
  if (!key) return res.redirect('/?err=key不能为空');
  await db.put(key, value);
  res.redirect('/');
});

// 网页删除key
app.get('/web/del', async (req, res) => {
  const { key } = req.query;
  await db.del(key);
  res.redirect('/');
});

// 网页查看单个Key内容
app.get('/web/get', async (req, res) => {
  try {
    const { key } = req.query;
    const data = await db.get(key);
    res.render('view', { key, value: data.toString() });
  } catch (e) {
    res.send('key不存在');
  }
});

// ====================== KV REST API（程序调用，对标Cloudflare KV） ======================
/**
 * PUT /api/kv/:key   写入
 */
app.put('/api/kv/:key', async (req, res) => {
  try {
    await db.put(req.params.key, req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/kv/:key   读取
 */
app.get('/api/kv/:key', async (req, res) => {
  try {
    const val = await db.get(req.params.key);
    res.send(val);
  } catch (err) {
    res.status(404).json({ success: false, message: 'Not Found' });
  }
});

/**
 * DELETE /api/kv/:key 删除
 */
app.delete('/api/kv/:key', async (req, res) => {
  try {
    await db.del(req.params.key);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/kv/list?prefix=xxx 列出key
 */
app.get('/api/kv/list', async (req, res) => {
  try {
    const prefix = req.query.prefix || '';
    const keys = [];
    const stream = db.keys({ gt: prefix, lt: prefix + '\xff' });
    for await (const k of stream) keys.push(k);
    res.json({ keys });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`运行地址：http://127.0.0.1:${PORT}`);
  console.log(`API根路径 /api/kv/`);
});