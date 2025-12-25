import { withIronSession } from 'next-iron-session';
import { checkAllProductsForNotifications } from '../../../lib/notificationService';

export default withIronSession(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const user = req.session.get('user');
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Запускаем проверку всех продуктов пользователя
    const notificationsCreated = await checkAllProductsForNotifications(user.id);

    return res.status(200).json({
      message: `Expiry check completed. Created ${notificationsCreated} new notifications.`,
      notificationsCreated
    });
  } catch (error) {
    console.error('Check expiry error:', error);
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