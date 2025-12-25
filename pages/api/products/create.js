import { getCollection } from '../../../lib//mongodb';
import { withIronSession } from 'next-iron-session';
import { createNotification } from '../../../lib/notificationService';

export default withIronSession(async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const user = req.session.get('user');
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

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

    const productsCollection = await getCollection('products');

    const newProduct = {
      userId: user.id,
      name: name.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      expirationDate: expirationDate || null,
      notes: notes?.trim() || '',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await productsCollection.insertOne(newProduct);
    
    // Получаем созданный продукт с id
    const createdProduct = {
      ...newProduct,
      id: result.insertedId.toString(),
      _id: result.insertedId
    };

    // Создаем простое уведомление о добавлении продукта
    await createNotification(user.id, {
      title: 'Product Added',
      message: `New product "${createdProduct.name}" added to inventory`,
      type: 'update',
      productId: createdProduct.id,
      productName: createdProduct.name
    });

    return res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: createdProduct.id,
        name: createdProduct.name,
        category: createdProduct.category,
        quantity: createdProduct.quantity,
        expirationDate: createdProduct.expirationDate,
        notes: createdProduct.notes,
        status: createdProduct.status
      }
    });

  } catch (error) {
    console.error('Create product error:', error);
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