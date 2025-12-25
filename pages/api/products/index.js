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

    const productsCollection = await getCollection('products');
    
    // Получаем продукты только текущего пользователя
    const products = await productsCollection
      .find({ userId: user.id })
      .sort({ createdAt: -1 })
      .toArray();

    // Рассчитываем статусы продуктов
    const now = new Date();
    const productsWithStatus = products.map(product => {
      let status = 'active';
      let statusColor = 'green';
      let statusText = 'Active';
      
      if (product.expirationDate) {
        const expDate = new Date(product.expirationDate);
        const timeDiff = expDate.getTime() - now.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        if (timeDiff < 0) {
          status = 'expired';
          statusColor = 'red';
          statusText = 'Expired';
        } else if (daysDiff <= 7) {
          status = 'expiring';
          statusColor = 'yellow';
          statusText = 'Expiring Soon';
        }
      } else {
        status = 'no-expiration';
        statusColor = 'blue';
        statusText = 'No Expiration';
      }
      
      return {
        ...product,
        id: product._id.toString(),
        status,
        statusColor,
        statusText
      };
    });

    return res.status(200).json({ products: productsWithStatus });
  } catch (error) {
    console.error('Get products error:', error);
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