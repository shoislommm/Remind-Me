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
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  const productsCollection = await getCollection('products');
  const productId = new ObjectId(id);

  // Проверяем, принадлежит ли продукт пользователю
  const existingProduct = await productsCollection.findOne({ 
    _id: productId, 
    userId: user.id 
  });

  if (!existingProduct) {
    return res.status(404).json({ message: 'Product not found' });
  }

  switch (req.method) {
    case 'GET':
      // Получить продукт по ID
      return res.status(200).json({ 
        product: {
          ...existingProduct,
          id: existingProduct._id.toString()
        }
      });

    case 'PUT':
      // Обновить продукт
      try {
        const { name, category, quantity, expirationDate, notes } = req.body;

        // Валидация
        if (!name || !category || !quantity) {
          return res.status(400).json({ 
            message: 'Product name, category, and quantity are required' 
          });
        }

        if (isNaN(quantity) || Number(quantity) <= 0) {
          return res.status(400).json({ 
            message: 'Quantity must be a positive number' 
          });
        }

        // Проверка даты, если она указана
        if (expirationDate) {
          const selectedDate = new Date(expirationDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (selectedDate < today) {
            return res.status(400).json({ 
              message: 'Expiration date cannot be in the past' 
            });
          }
        }

        const updateData = {
          name: name.trim(),
          category: category.trim(),
          quantity: Number(quantity),
          expirationDate: expirationDate || null,
          notes: notes?.trim() || '',
          updatedAt: new Date()
        };

        const result = await productsCollection.updateOne(
          { _id: productId, userId: user.id },
          { $set: updateData }
        );

        if (result.modifiedCount === 0) {
          return res.status(404).json({ message: 'Product not found' });
        }

        const updatedProduct = await productsCollection.findOne({ 
          _id: productId, 
          userId: user.id 
        });

        return res.status(200).json({
          message: 'Product updated successfully',
          product: {
            ...updatedProduct,
            id: updatedProduct._id.toString()
          }
        });

      } catch (error) {
        console.error('Update product error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

    case 'DELETE':
      // Удалить продукт
      try {
        const result = await productsCollection.deleteOne({ 
          _id: productId, 
          userId: user.id 
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ message: 'Product not found' });
        }

        return res.status(200).json({ 
          message: 'Product deleted successfully' 
        });

      } catch (error) {
        console.error('Delete product error:', error);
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