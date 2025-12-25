import { getCollection } from './mongodb';

// Основная функция для проверки продуктов и создания уведомлений
export async function checkAllProductsForNotifications(userId) {
  const productsCollection = await getCollection('products');
  const notificationsCollection = await getCollection('notifications');
  const now = new Date();
  
  const products = await productsCollection
    .find({ userId })
    .toArray();

  let notificationsCreated = 0;

  for (const product of products) {
    if (product.expirationDate) {
      const expDate = new Date(product.expirationDate);
      const timeDiff = expDate.getTime() - now.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      // Если продукт просрочен
      if (timeDiff < 0) {
        // Проверяем, нет ли уже такого уведомления
        const existingNotification = await notificationsCollection.findOne({
          userId,
          productId: product._id.toString(),
          type: 'alert',
          status: 'expired'
        });

        if (!existingNotification) {
          const notification = {
            userId,
            title: 'Product Expired',
            message: `${product.name} has expired`,
            type: 'alert',
            productId: product._id.toString(),
            productName: product.name,
            daysLeft: 0,
            status: 'expired',
            read: false,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await notificationsCollection.insertOne(notification);
          notificationsCreated++;
        }
      }
      // Если продукт истекает в ближайшие 7 дней
      else if (daysDiff <= 7) {
        // Проверяем, нет ли уже такого уведомления для этого количества дней
        const existingNotification = await notificationsCollection.findOne({
          userId,
          productId: product._id.toString(),
          type: 'alert',
          daysLeft: daysDiff,
          status: 'expiring'
        });

        if (!existingNotification) {
          const notification = {
            userId,
            title: 'Product Expiring Soon',
            message: `${product.name} is expiring in ${daysDiff} day${daysDiff !== 1 ? 's' : ''}`,
            type: 'alert',
            productId: product._id.toString(),
            productName: product.name,
            daysLeft: daysDiff,
            status: 'expiring',
            read: false,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await notificationsCollection.insertOne(notification);
          notificationsCreated++;
        }
      }
    }
  }

  return notificationsCreated;
}

// Простая функция для создания любого уведомления
export async function createNotification(userId, notificationData) {
  const notificationsCollection = await getCollection('notifications');
  
  const notification = {
    userId,
    ...notificationData,
    read: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await notificationsCollection.insertOne(notification);
  
  return {
    ...notification,
    id: result.insertedId.toString()
  };
}