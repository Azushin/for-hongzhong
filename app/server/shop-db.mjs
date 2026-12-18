import postgres from 'postgres'

export function productionDB(url, rootCertificate) {
  // 专用根证书只对当前数据库连接生效；始终验证证书链和主机名。
  const ca = rootCertificate?.trim().replace(/\\n/g, '\n')
  if (ca && (!ca.startsWith('-----BEGIN CERTIFICATE-----') || !ca.endsWith('-----END CERTIFICATE-----'))) {
    throw new Error('Invalid database certificate')
  }
  // 禁用预编译语句，兼容 PgBouncer 的事务连接池。每个运行实例最多使用两条连接。
  const sql = postgres(url, {
    ssl: ca ? { ca, rejectUnauthorized: true } : 'verify-full', max: 2, prepare: false, idle_timeout: 15, connect_timeout: 6,
    onnotice() {},
  })
  const adapter = client => (query, ...values) => {
    let index = 0
    return client.unsafe(query.replace(/\?/g, () => '$' + ++index), values)
  }
  return {
    query: adapter(sql),
    close: () => sql.end({ timeout: 3 }),
    lock: fn => sql.begin(tx => fn(adapter(tx), ' FOR UPDATE')),
  }
}

// 单一 SKU 通过一行库存锁串行化写操作，任何事务内均不调用支付网络。
export function store(db, mode) {
  const one = async (q, column, value) => {
    const [row] = await q('SELECT * FROM kochu_orders WHERE shop_mode=? AND ' + column + '=?', mode, value)
    return row ? { ...JSON.parse(row.details), sessionId: row.session_id, expires: Number(row.expires) } : null
  }
  function inventory(row) {
    if (!Number.isSafeInteger(row?.available)) throw Error('Inventory missing')
    return row.available
  }
  return {
    async stock() {
      return inventory((await db.query('SELECT available FROM kochu_stock WHERE shop_mode=?', mode))[0])
    },
    session: id => one(db.query, 'session_id', id),
    order: id => one(db.query, 'id', id),
    payment: id => one(db.query, 'payment_id', id),
    async list(offset) {
      const rows = await db.query(
        'SELECT details FROM kochu_orders WHERE shop_mode=? ORDER BY created DESC, id DESC LIMIT 51 OFFSET ?',
        mode, offset)
      return { orders: rows.slice(0, 50).map(row => JSON.parse(row.details)), hasMore: rows.length > 50 }
    },
    due: now => db.query(
      "SELECT id, session_id FROM kochu_orders WHERE shop_mode=? AND state='pending' AND expires<=? ORDER BY expires LIMIT 6",
      mode, now),
    async write(fn) {
      return db.lock(async (query, suffix) => {
        const [row] = await query('SELECT available FROM kochu_stock WHERE shop_mode=?' + suffix, mode)
        const current = inventory(row)
        const tx = {
          stock: current,
          order: id => one(query, 'id', id),
          request: hash => one(query, 'request_hash', hash),
          async count(hash, after) {
            const [totals] = await query(
              "SELECT COUNT(*) AS recent, SUM(CASE WHEN state='pending' THEN 1 ELSE 0 END) AS active FROM kochu_orders WHERE shop_mode=? AND buyer_hash=? AND created>=?",
              mode, hash, after)
            return { active: Number(totals.active), recent: Number(totals.recent) }
          },
          insert: (data, hash, buyer, now, expires) => query(
            'INSERT INTO kochu_orders(id,shop_mode,request_hash,buyer_hash,created,expires,state,details) VALUES(?,?,?,?,?,?,?,?)',
            data.orderId, mode, hash, buyer, now, expires, data.status, JSON.stringify(data)),
          save: ({sessionId, expires, ...data}) => query(
            'UPDATE kochu_orders SET state=?,session_id=?,payment_id=?,details=?,expires=? WHERE shop_mode=? AND id=?',
            data.status, sessionId, data.paymentId, JSON.stringify(data), expires, mode, data.orderId),
        }
        const result = await fn(tx)
        if (tx.stock !== current) {
          await query('UPDATE kochu_stock SET available=? WHERE shop_mode=?', tx.stock, mode)
        }
        return result
      })
    },
  }
}
