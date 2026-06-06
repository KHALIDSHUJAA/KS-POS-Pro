const { ipcMain } = require('electron')
const bcrypt = require('bcryptjs')
const { getDb } = require('../db')

// ── تسجيل الدخول ──
ipcMain.handle('auth:login', async (_, { username, password }) => {
  try {
    const db = getDb()
    const user = db.prepare(`
      SELECT id, username, full_name, role, permissions, password_hash, is_active FROM users WHERE username = ? AND is_active = 1
    `).get(username)

    if (!user) return { success: false, message: 'اسم المستخدم غير موجود' }

    const valid = bcrypt.compareSync(password, user.password_hash)
    if (!valid) return { success: false, message: 'كلمة المرور غير صحيحة' }

    // تسجيل اللوج
    db.prepare(`
      INSERT INTO activity_logs (user_id, action, details)
      VALUES (?, 'login', ?)
    `).run(user.id, `تسجيل دخول: ${user.full_name}`)

    return {
      success: true,
      user: {
        id:          user.id,
        username:    user.username,
        full_name:   user.full_name,
        role:        user.role,
        permissions: user.permissions ? JSON.parse(user.permissions) : (user.role === 'admin' ? ['all'] : ['pos']),
      }
    }
  } catch (err) {
    return { success: false, message: err.message }
  }
})

// ── تغيير كلمة المرور ──
ipcMain.handle('auth:changePassword', async (_, { userId, oldPassword, newPassword }) => {
  try {
    const db = getDb()
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId)
    if (!user) return { success: false, message: 'المستخدم غير موجود' }

    const valid = bcrypt.compareSync(oldPassword, user.password_hash)
    if (!valid) return { success: false, message: 'كلمة المرور القديمة غير صحيحة' }

    const hash = bcrypt.hashSync(newPassword, 10)
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, userId)

    return { success: true }
  } catch (err) {
    return { success: false, message: err.message }
  }
})

// ── تغيير سؤال الأمان ──
ipcMain.handle('auth:changeSecurityQuestion', async (_, { userId, password, newQuestion, newAnswer }) => {
  try {
    const db = getDb()
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId)
    if (!user) return { success: false, message: 'المستخدم غير موجود' }

    const valid = bcrypt.compareSync(password, user.password_hash)
    if (!valid) return { success: false, message: 'كلمة المرور غير صحيحة' }

    db.prepare('UPDATE users SET security_question = ?, security_answer = ? WHERE id = ?')
      .run(newQuestion, newAnswer, userId)

    return { success: true }
  } catch (err) {
    return { success: false, message: err.message }
  }
})



// ── استعادة كلمة المرور ──
ipcMain.handle('auth:getSecurityQuestion', async (_, username) => {
  try {
    const db = getDb()
    const user = db.prepare('SELECT security_question FROM users WHERE username = ? AND is_active = 1').get(username)
    if (!user) return { success: false, message: 'المستخدم غير موجود أو غير نشط' }
    if (!user.security_question) return { success: false, message: 'لم يتم إعداد سؤال أمان لهذا החשבון' }
    return { success: true, question: user.security_question }
  } catch (err) {
    return { success: false, message: err.message }
  }
})

ipcMain.handle('auth:recoverPassword', async (_, { username, answer, newPassword }) => {
  try {
    const db = getDb()
    const user = db.prepare('SELECT id, security_answer FROM users WHERE username = ? AND is_active = 1').get(username)
    if (!user) return { success: false, message: 'المستخدم غير موجود' }
    
    // يمكن هنا مقارنة الـ Hash إذا كنت تشفر الإجابة أيضاً، لكن للإجابات النصية سنقارن مباشرة (يُفضل استخدام lower case)
    if (!user.security_answer || user.security_answer.trim().toLowerCase() !== answer.trim().toLowerCase()) {
      return { success: false, message: 'إجابة سؤال الأمان غير صحيحة' }
    }

    const hash = bcrypt.hashSync(newPassword, 10)
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, user.id)

    db.prepare(`
      INSERT INTO activity_logs (user_id, action, details)
      VALUES (?, 'recover_password', ?)
    `).run(user.id, `إستعادة كلمة المرور: ${username}`)

    return { success: true }
  } catch (err) {
    return { success: false, message: err.message }
  }
})
