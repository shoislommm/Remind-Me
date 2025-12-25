import { getCollection } from '../../../lib/mongodb';
import { withIronSession } from 'next-iron-session';

export default withIronSession(async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const user = req.session.get('user');
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const notificationsCollection = await getCollection('notifications');
    
    // Получаем уведомления пользователя
    const notifications = await notificationsCollection
      .find({ userId: user.id })
      .toArray();

    // Рассчитываем статистику
    const total = notifications.length;
    const unread = notifications.filter(n => !n.read).length;
    const alerts = notifications.filter(n => n.type === 'alert').length;
    const updates = notifications.filter(n => n.type === 'update').length;
    const info = notifications.filter(n => n.type === 'info').length;

    return res.status(200).json({
      total,
      unread,
      alerts,
      updates,
      info
    });
  } catch (error) {
    console.error('Get notifications stats error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
}, {
  password: process.env.SECRET_COOKIE_PASSWORD || 'complex_password_at_least_32_characters_long',
  cookieName: 'expiry-sense-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  },
});