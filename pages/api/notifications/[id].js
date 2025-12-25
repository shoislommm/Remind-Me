import { getCollection } from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import { withIronSession } from 'next-iron-session';

export default withIronSession(async (req, res) => {
  const user = req.session.get('user');
  if (!user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { id } = req.query;
  
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid notification ID' });
  }

  const notificationsCollection = await getCollection('notifications');
  const notificationId = new ObjectId(id);

  // Проверяем, принадлежит ли уведомление пользователю
  const existingNotification = await notificationsCollection.findOne({ 
    _id: notificationId, 
    userId: user.id 
  });

  if (!existingNotification) {
    return res.status(404).json({ message: 'Notification not found' });
  }

  switch (req.method) {
    case 'PUT':
      // Обновить уведомление (отметить как прочитанное)
      try {
        const { read } = req.body;

        const result = await notificationsCollection.updateOne(
          { _id: notificationId, userId: user.id },
          { 
            $set: { 
              read: read !== undefined ? read : true,
              updatedAt: new Date()
            }
          }
        );

        if (result.modifiedCount === 0) {
          return res.status(404).json({ message: 'Notification not found' });
        }

        const updatedNotification = await notificationsCollection.findOne({ 
          _id: notificationId, 
          userId: user.id 
        });

        return res.status(200).json({
          message: 'Notification updated successfully',
          notification: {
            ...updatedNotification,
            id: updatedNotification._id.toString()
          }
        });

      } catch (error) {
        console.error('Update notification error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

    case 'DELETE':
      // Удалить уведомление
      try {
        const result = await notificationsCollection.deleteOne({ 
          _id: notificationId, 
          userId: user.id 
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ message: 'Notification not found' });
        }

        return res.status(200).json({ 
          message: 'Notification deleted successfully' 
        });

      } catch (error) {
        console.error('Delete notification error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

    default:
      return res.status(405).json({ message: 'Method not allowed' });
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