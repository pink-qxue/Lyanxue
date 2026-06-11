const express = require('express')
const mysql = require('mysql2/promise')
const crypto = require('crypto')
const path = require('path')

const app = express()
const PORT = 3000

// 手动 CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') return res.sendStatus(200)
  next()
})
app.use(express.json())

// ===================== 数据库配置 =====================
const pool = mysql.createPool({
  host: 'localhost',
  user: 'qxue_xbjstd_cn',
  password: 'qxue',
  database: 'qxue_xbjstd_cn',
  charset: 'utf8mb4'
})

const SECRET_SALT = 'Lyanxue_Api_2026'

function hashPassword(password) {
  return crypto.createHmac('sha256', SECRET_SALT).update(password).digest('hex')
}

function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex')
}

// ===================== 中间件 =====================
const authUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.json({ code: 401, msg: '请先登录' })
  const [rows] = await pool.query(
    'SELECT user_id FROM user_session WHERE token = ? AND expires_at > NOW()',
    [token]
  )
  if (rows.length === 0) return res.json({ code: 401, msg: '登录已过期' })
  const [userRows] = await pool.query('SELECT id, status FROM user WHERE id = ?', [rows[0].user_id])
  if (userRows.length === 0 || userRows[0].status !== 1) {
    return res.json({ code: 403, msg: '账号异常' })
  }
  req.userId = userRows[0].id
  next()
}

const authAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.json({ code: 401, msg: '未登录' })
  const [rows] = await pool.query(
    'SELECT user_id FROM user_session WHERE token = ? AND expires_at > NOW()',
    [token]
  )
  if (rows.length === 0) return res.json({ code: 401, msg: '登录已过期' })
  const [userRows] = await pool.query('SELECT id, role, status FROM user WHERE id = ?', [rows[0].user_id])
  if (userRows.length === 0 || userRows[0].role !== 'admin' || userRows[0].status !== 1) {
    return res.json({ code: 403, msg: '无管理员权限' })
  }
  req.adminId = userRows[0].id
  next()
}

// ===================== 静态页面 =====================
app.get('/', (req, res) => res.sendFile(path.resolve(__dirname, 'index.html')))
app.get('/admin', (req, res) => res.sendFile(path.resolve(__dirname, 'admin.html')))
app.get('/admin.html', (req, res) => res.sendFile(path.resolve(__dirname, 'admin.html')))

// ===================== 公开接口：注册/登录 =====================
app.post('/api/register', async (req, res) => {
  try {
    const { username, phone, password, nickname, email } = req.body
    if (!username || !phone || !password || !nickname || !email) {
      return res.json({ code: 400, msg: '所有字段均不能为空' })
    }
    if (!isValidPhone(phone)) return res.json({ code: 400, msg: '手机号格式不正确' })
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailReg.test(email)) return res.json({ code: 400, msg: '邮箱格式不正确' })
    const [exist] = await pool.query('SELECT id FROM user WHERE username=? OR phone=? OR email=?', [username, phone, email])
    if (exist.length > 0) return res.json({ code: 400, msg: '用户名、手机号或邮箱已被注册' })
    const hashedPwd = hashPassword(password)
    const [result] = await pool.query(
      `INSERT INTO user (username, phone, password, nickname, email, avatar, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [username, phone, hashedPwd, nickname.trim(), email.trim(), null, 'user', 1]
    )
    res.json({ code: 200, msg: '注册成功', data: { id: result.insertId } })
  } catch (err) {
    console.error(err)
    res.json({ code: 500, msg: '服务器异常' })
  }
})

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.json({ code: 400, msg: '账号密码不能为空' })
    const [rows] = await pool.query('SELECT id, username, nickname, email, avatar, role, status FROM user WHERE username=?', [username])
    if (rows.length === 0) return res.json({ code: 401, msg: '账号或密码错误' })
    const user = rows[0]
    if (user.status !== 1) return res.json({ code: 403, msg: '账号已被禁用' })
    const [pwdRow] = await pool.query('SELECT password FROM user WHERE username=?', [username])
    if (hashPassword(password) !== pwdRow[0].password) return res.json({ code: 401, msg: '账号或密码错误' })
    
    const token = generateToken()
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000)
    await pool.query(
      'INSERT INTO user_session (user_id, token, expires_at) VALUES (?, ?, ?)',
      [user.id, token, expiresAt]
    )
    res.json({ code: 200, data: { ...user, token }, msg: user.role === 'admin' ? '管理员登录成功' : '登录成功' })
  } catch (err) {
    console.error(err)
    res.json({ code: 500, msg: '服务器异常' })
  }
})
// 公开公告接口（无需登录，返回启用中的公告）
app.get('/api/announces', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, content, sort, created_at FROM announce WHERE status = 1 ORDER BY sort DESC, created_at DESC'
    );
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('获取公告失败:', err);
    res.json({ code: 500, msg: '获取公告失败' });
  }
});
// ===================== 管理员接口 =====================
// 公告管理
app.get('/api/admin/announces', authAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM announce ORDER BY sort DESC, created_at DESC')
    res.json({ code: 200, data: rows })
  } catch (err) { res.json({ code: 500, msg: '获取公告失败' }) }
})

app.post('/api/admin/announces', authAdmin, async (req, res) => {
  try {
    const { title, content, sort = 0, status = 1 } = req.body
    if (!title || !content) return res.json({ code: 400, msg: '标题和内容不能为空' })
    const [result] = await pool.query(
      'INSERT INTO announce (title, content, sort, status, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [title.trim(), content.trim(), sort, status]
    )
    res.json({ code: 200, msg: '添加成功', data: { id: result.insertId } })
  } catch (err) { res.json({ code: 500, msg: '添加失败' }) }
})

app.put('/api/admin/announces/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, sort, status } = req.body
    if (!title || !content) return res.json({ code: 400, msg: '标题和内容不能为空' })
    const [result] = await pool.query(
      'UPDATE announce SET title=?, content=?, sort=?, status=?, updated_at=NOW() WHERE id=?',
      [title.trim(), content.trim(), sort, status, id]
    )
    if (result.affectedRows === 0) return res.json({ code: 404, msg: '公告不存在' })
    res.json({ code: 200, msg: '修改成功' })
  } catch (err) { res.json({ code: 500, msg: '修改失败' }) }
})

app.delete('/api/admin/announces/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const [result] = await pool.query('DELETE FROM announce WHERE id=?', [id])
    if (result.affectedRows === 0) return res.json({ code: 404, msg: '公告不存在' })
    res.json({ code: 200, msg: '删除成功' })
  } catch (err) { res.json({ code: 500, msg: '删除失败' }) }
})

// 用户管理
app.get('/api/admin/users', authAdmin, async (req, res) => {
  try {
    const { page = 1, size = 10, keyword = '' } = req.query
    const offset = (page - 1) * size
    let whereSql = '', countParams = [], queryParams = []
    if (keyword) {
      whereSql = 'AND (username LIKE ? OR nickname LIKE ? OR phone LIKE ?)'
      const like = `%${keyword}%`
      countParams = [like, like, like]
      queryParams = [like, like, like, parseInt(size), parseInt(offset)]
    } else {
      queryParams = [parseInt(size), parseInt(offset)]
    }
    const [rows] = await pool.query(
      `SELECT id, username, nickname, phone, email, role, status, created_at FROM user WHERE 1=1 ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      queryParams
    )
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM user WHERE 1=1 ${whereSql}`, countParams)
    res.json({ code: 200, data: { list: rows, total: countRows[0].total, page: Number(page), size: Number(size) } })
  } catch (err) { res.json({ code: 500, msg: '获取用户列表失败' }) }
})

app.put('/api/admin/users/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { status, role } = req.body
    if (status === undefined && !role) return res.json({ code: 400, msg: '至少修改状态或角色一项' })
    if (parseInt(id) === req.adminId && ((status !== undefined && status !== 1) || (role && role !== 'admin'))) {
      return res.json({ code: 403, msg: '不能修改自己的状态或角色' })
    }
    const updateFields = [], params = []
    if (status !== undefined) { updateFields.push('status=?'); params.push(status) }
    if (role) { updateFields.push('role=?'); params.push(role) }
    updateFields.push('updated_at=NOW()'); params.push(id)
    const [result] = await pool.query(`UPDATE user SET ${updateFields.join(',')} WHERE id=?`, params)
    if (result.affectedRows === 0) return res.json({ code: 404, msg: '用户不存在' })
    res.json({ code: 200, msg: '修改成功' })
  } catch (err) { res.json({ code: 500, msg: '修改失败' }) }
})

// ===================== 签到 & 积分 =====================
app.post('/api/user/sign', authUser, async (req, res) => {
  const userId = req.userId
  const score = Math.floor(Math.random() * 20) + 1
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const todayStart = new Date(); todayStart.setHours(0,0,0,0)
    const tomorrowStart = new Date(todayStart); tomorrowStart.setDate(tomorrowStart.getDate()+1)
    const [existing] = await connection.query(
      'SELECT id FROM sign_record WHERE user_id = ? AND created_at >= ? AND created_at < ?',
      [userId, todayStart, tomorrowStart]
    )
    if (existing.length > 0) {
      await connection.rollback()
      return res.json({ code: 409, msg: '今日已签到' })
    }
    await connection.query('INSERT INTO sign_record (user_id, score, created_at) VALUES (?, ?, NOW())', [userId, score])
    await connection.query(
      `INSERT INTO user_score (user_id, total_score, available_score, updated_at)
       VALUES (?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE
       total_score = total_score + VALUES(total_score),
       available_score = available_score + VALUES(available_score),
       updated_at = NOW()`,
      [userId, score, score]
    )
    await connection.commit()
    res.json({ code: 200, msg: '签到成功', data: { score } })
  } catch (err) {
    await connection.rollback()
    console.error('签到失败:', err)
    res.json({ code: 500, msg: '签到失败' })
  } finally {
    connection.release()
  }
})

app.get('/api/user/sign/record', authUser, async (req, res) => {
  const userId = req.userId
  const all = req.query.all === '1'
  let page = parseInt(req.query.page) || 1
  let pageSize = parseInt(req.query.pageSize) || 10
  try {
    let sql = 'SELECT id, score, created_at as sign_date FROM sign_record WHERE user_id=? ORDER BY created_at DESC'
    let params = [userId]
    if (!all) {
      const offset = (page - 1) * pageSize
      sql += ' LIMIT ? OFFSET ?'
      params.push(pageSize, offset)
    }
    const [rows] = await pool.query(sql, params)
    res.json({ code: 200, data: rows })
  } catch (err) {
    res.json({ code: 500, msg: '获取失败' })
  }
})

app.get('/api/user/score', authUser, async (req, res) => {
  const userId = req.userId
  try {
    const [rows] = await pool.query('SELECT total_score, available_score FROM user_score WHERE user_id=?', [userId])
    res.json({ code: 200, data: rows[0] || { total_score: 0, available_score: 0 } })
  } catch (err) {
    res.json({ code: 500, msg: '获取积分失败' })
  }
})

// ===================== 服务卡片（公开读，管理员写） =====================
app.get('/api/cards', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM service_card ORDER BY id ASC')
    res.json({ code: 200, data: rows })
  } catch (err) { res.json({ code: 500, msg: '查询失败' }) }
})
// 新增卡片
app.post('/api/cards', authAdmin, async (req, res) => {
  try {
    const { icon, title, desc, apiPath } = req.body
    // 注意：前端传的字段名是 desc 和 apiPath，后端需要 description 和 api_path
    if (!icon || !title || !desc || !apiPath) {
      return res.json({ code: 400, msg: '参数不全' })
    }
    const [result] = await pool.query(
      'INSERT INTO service_card (icon, title, description, api_path) VALUES (?, ?, ?, ?)',
      [icon.trim(), title.trim(), desc.trim(), apiPath.trim()]
    )
    res.json({ code: 200, msg: '添加成功', data: { id: result.insertId } })
  } catch (err) {
    console.error(err)
    res.json({ code: 500, msg: '添加失败' })
  }
})

// 更新卡片
app.put('/api/cards/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { icon, title, desc, apiPath } = req.body
    if (!icon || !title || !desc || !apiPath) {
      return res.json({ code: 400, msg: '参数不全' })
    }
    const [result] = await pool.query(
      'UPDATE service_card SET icon=?, title=?, description=?, api_path=? WHERE id=?',
      [icon.trim(), title.trim(), desc.trim(), apiPath.trim(), id]
    )
    if (result.affectedRows === 0) {
      return res.json({ code: 404, msg: '卡片不存在' })
    }
    res.json({ code: 200, msg: '更新成功' })
  } catch (err) {
    console.error(err)
    res.json({ code: 500, msg: '更新失败' })
  }
})

// 删除卡片
app.delete('/api/cards/:id', authAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const [result] = await pool.query('DELETE FROM service_card WHERE id=?', [id])
    if (result.affectedRows === 0) {
      return res.json({ code: 404, msg: '卡片不存在' })
    }
    res.json({ code: 200, msg: '删除成功' })
  } catch (err) {
    console.error(err)
    res.json({ code: 500, msg: '删除失败' })
  }
})

// ===================== 联系 & 投稿 =====================
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, content } = req.body
    if (!name || !phone || !content) return res.json({ code: 400, msg: '所有字段必填' })
    await pool.query('INSERT INTO contact (name, phone, content) VALUES (?, ?, ?)', [name.trim(), phone.trim(), content.trim()])
    res.json({ code: 200, msg: '提交成功' })
  } catch (err) { res.json({ code: 500, msg: '提交失败' }) }
})

app.post('/api/submit', async (req, res) => {
  try {
    const { nickname, email, type, content } = req.body
    if (!nickname || !email || !type || !content) return res.json({ code: 400, msg: '所有字段必填' })
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailReg.test(email)) return res.json({ code: 400, msg: '邮箱格式不正确' })
    await pool.query('INSERT INTO article_submit (nickname, email, type, content) VALUES (?, ?, ?, ?)', [nickname.trim(), email.trim(), type.trim(), content.trim()])
    res.json({ code: 200, msg: '投稿成功' })
  } catch (err) { res.json({ code: 500, msg: '投稿失败' }) }
})
// ===================== 公开API接口 =====================
// 服务器时间接口（第一个示例接口）
app.get('/api/time', async (req, res) => {
  try {
    const now = new Date();
    res.json({
      code: 200,
      msg: 'success',
      data: {
        timestamp: now.getTime(),
        iso: now.toISOString(),
        local: now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
        timezone: 'Asia/Shanghai'
      }
    });
  } catch (err) {
    console.error(err);
    res.json({ code: 500, msg: '服务器内部错误' });
  }
});
// 文本字数统计接口
app.get('/api/text-stats', async (req, res) => {
  try {
    const text = req.query.text || '';
    if (!text) {
      return res.json({ code: 400, msg: '请提供 text 参数' });
    }
    const chinese = text.match(/[\u4e00-\u9fa5]/g)?.length || 0;
    const english = text.match(/[a-zA-Z]/g)?.length || 0;
    const digits = text.match(/\d/g)?.length || 0;
    const punctuation = text.match(/[，,。！？；：“”‘’《》【】（）\.\!\?\;\:\'\"\[\]\(\)]/g)?.length || 0;
    const total = text.length;
    res.json({
      code: 200,
      msg: 'success',
      data: {
        total: total,
        chinese: chinese,
        english: english,
        numbers: digits,
        punctuation: punctuation,
        spaces: (text.match(/\s/g)?.length || 0)
      }
    });
  } catch (err) {
    console.error(err);
    res.json({ code: 500, msg: '服务器内部错误' });
  }
});

// 密码强度检测接口
app.get('/api/password-strength', async (req, res) => {
  try {
    const pwd = req.query.password;
    if (!pwd) {
      return res.json({ code: 400, msg: '请提供 password 参数' });
    }
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd)) score++;
    let strength = '弱';
    let suggestion = '密码长度至少8位，包含大小写字母、数字和特殊符号';
    if (score >= 5) {
      strength = '强';
      suggestion = '密码强度很好，请继续保持';
    } else if (score >= 3) {
      strength = '中';
      suggestion = '建议增加长度或加入特殊符号';
    }
    res.json({
      code: 200,
      msg: 'success',
      data: {
        password: pwd.replace(/./g, '*'),
        strength: strength,
        score: score,
        suggestion: suggestion
      }
    });
  } catch (err) {
    console.error(err);
    res.json({ code: 500, msg: '服务器内部错误' });
  }
});
// Base64 编解码接口（支持 encode / decode）
app.get('/api/base64', async (req, res) => {
  try {
    const action = req.query.action; // 'encode' 或 'decode'
    let input = req.query.input || '';
    if (!action || !input) {
      return res.json({ code: 400, msg: '请提供 action(encode/decode) 和 input 参数' });
    }
    let result = '';
    if (action === 'encode') {
      result = Buffer.from(input, 'utf8').toString('base64');
    } else if (action === 'decode') {
      result = Buffer.from(input, 'base64').toString('utf8');
    } else {
      return res.json({ code: 400, msg: 'action 参数必须是 encode 或 decode' });
    }
    res.json({
      code: 200,
      msg: 'success',
      data: { action, input, output: result }
    });
  } catch (err) {
    console.error(err);
    res.json({ code: 500, msg: '服务器内部错误' });
  }
});

// ===================== 启动服务 =====================
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`✅ 服务器运行在 http://localhost:${PORT}`)
  
  // 确保 user_session 表存在
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_session (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        token VARCHAR(64) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        INDEX idx_token (token)
      )
    `)
    console.log('✅ user_session 表已就绪')
  } catch (err) {
    console.warn('user_session 表创建失败，请手动执行 SQL:', err.message)
  }
  
  console.log('⚠️ 请确保已执行以下 SQL 防止签到并发：')
  console.log('ALTER TABLE sign_record ADD UNIQUE INDEX uk_user_date (user_id, DATE(created_at));')
})