// Native Vercel Serverless Backend for DineFlow
// Provides 100% 24/7 cloud availability without depending on a local laptop!

// --- Initial Seed Data ---
const INITIAL_CATEGORIES = [
  { id: 1, name: "Starters", description: "Crisp appetizers and tandoori specials", imageUrl: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600", dishCount: 4 },
  { id: 2, name: "Main Course", description: "Rich curries, biryanis and freshly baked breads", imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600", dishCount: 4 },
  { id: 3, name: "Desserts", description: "Traditional Indian sweets & royal delicacies", imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600", dishCount: 2 },
  { id: 4, name: "Ice Cream", description: "Hand-churned artisanal sundaes & scoops", imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600", dishCount: 2 },
  { id: 5, name: "Beverages", description: "Chilled coolers, lassis and fresh mocktails", imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600", dishCount: 2 }
];

const INITIAL_DISHES = [
  { id: 1, name: "Paneer Tikka Angara", description: "Smoky cottage cheese cubes marinated in spiced tandoori yogurt with bell peppers", price: 280.00, imageUrl: "https://images.unsplash.com/photo-1567184109191-3783b3218ce7?w=600", available: true, dietaryType: "VEG", categoryId: 1, categoryName: "Starters", prepTimeMinutes: 15, spicyLevel: 2, featured: true },
  { id: 2, name: "Crispy Corn Salt & Pepper", description: "Golden fried sweet corn tossed with spring onion, crushed black pepper and cilantro", price: 220.00, imageUrl: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600", available: true, dietaryType: "VEG", categoryId: 1, categoryName: "Starters", prepTimeMinutes: 12, spicyLevel: 1, featured: false },
  { id: 3, name: "Murgh Malai Tikka", description: "Tender chicken morsels steeped in cream, cardamom and mild cheese, grilled on skewers", price: 340.00, imageUrl: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600", available: true, dietaryType: "NON_VEG", categoryId: 1, categoryName: "Starters", prepTimeMinutes: 18, spicyLevel: 1, featured: true },
  { id: 4, name: "Amritsari Fish Fry", description: "Crisp batter-fried fish fillets dusted with ajwain carom and chaat masala, served with mint chutney", price: 390.00, imageUrl: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600", available: true, dietaryType: "NON_VEG", categoryId: 1, categoryName: "Starters", prepTimeMinutes: 15, spicyLevel: 2, featured: false },
  { id: 5, name: "Dal Makhani Royale", description: "Slow-simmered black lentils with butter, cream and sun-dried fenugreek leaves", price: 290.00, imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600", available: true, dietaryType: "VEG", categoryId: 2, categoryName: "Main Course", prepTimeMinutes: 20, spicyLevel: 1, featured: true },
  { id: 6, name: "Paneer Butter Masala", description: "Soft cottage cheese simmered in a luscious cashew, tomato and makhani gravy", price: 320.00, imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600", available: true, dietaryType: "VEG", categoryId: 2, categoryName: "Main Course", prepTimeMinutes: 18, spicyLevel: 1, featured: false },
  { id: 7, name: "Old Delhi Butter Chicken", description: "Tandoori chicken pieces cooked in a rich, buttery tomato gravy with honey and fenugreek", price: 380.00, imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600", available: true, dietaryType: "NON_VEG", categoryId: 2, categoryName: "Main Course", prepTimeMinutes: 22, spicyLevel: 2, featured: true },
  { id: 8, name: "Hyderabadi Dum Biryani (Chicken)", description: "Aromatic long-grain basmati rice layered with spiced chicken, saffron and mint, slow cooked in a sealed handi", price: 410.00, imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600", available: true, dietaryType: "NON_VEG", categoryId: 2, categoryName: "Main Course", prepTimeMinutes: 25, spicyLevel: 2, featured: true },
  { id: 9, name: "Hot Gulab Jamun with Rabri", description: "Golden fried milk-solid dumplings dipped in rose-cardamom syrup topped with thick reduced milk rabri", price: 160.00, imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600", available: true, dietaryType: "VEG", categoryId: 3, categoryName: "Desserts", prepTimeMinutes: 10, spicyLevel: 0, featured: true },
  { id: 10, name: "Kesar Rasmalai (2 Pcs)", description: "Delicate chenna discs soaked in saffron-infused chilled milk with crushed pistachios", price: 180.00, imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600", available: true, dietaryType: "VEG", categoryId: 3, categoryName: "Desserts", prepTimeMinutes: 5, spicyLevel: 0, featured: false },
  { id: 11, name: "Belgian Dark Chocolate Crunch", description: "Rich 70% dark Belgian cocoa gelato served with roasted almond flakes and hot fudge swirl", price: 190.00, imageUrl: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600", available: true, dietaryType: "VEG", categoryId: 4, categoryName: "Ice Cream", prepTimeMinutes: 5, spicyLevel: 0, featured: true },
  { id: 12, name: "Alphanso Mango Kulfi Sundae", description: "Traditional hand-churned Ratnagiri mango kulfi slices dressed with falooda and basil seeds", price: 170.00, imageUrl: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600", available: true, dietaryType: "VEG", categoryId: 4, categoryName: "Ice Cream", prepTimeMinutes: 5, spicyLevel: 0, featured: false },
  { id: 13, name: "Virgin Mojito Royale", description: "Crushed mint leaves, fresh lime wedges and cane syrup topped with sparkling soda and ice", price: 150.00, imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600", available: true, dietaryType: "VEG", categoryId: 5, categoryName: "Beverages", prepTimeMinutes: 8, spicyLevel: 0, featured: false },
  { id: 14, name: "Mango Lassi Special", description: "Thick hung curd blended with sweet mango pulp, saffron strands and chopped dry fruits", price: 140.00, imageUrl: "https://images.unsplash.com/photo-1546173159-315724a31696?w=600", available: true, dietaryType: "VEG", categoryId: 5, categoryName: "Beverages", prepTimeMinutes: 6, spicyLevel: 0, featured: false }
];

const INITIAL_TABLES = [
  { id: 1, tableNumber: "T-01", capacity: 2, status: "AVAILABLE", qrCodeToken: "tok-t01-qr", active: true },
  { id: 2, tableNumber: "T-02", capacity: 2, status: "AVAILABLE", qrCodeToken: "tok-t02-qr", active: true },
  { id: 3, tableNumber: "T-03", capacity: 4, status: "AVAILABLE", qrCodeToken: "tok-t03-qr", active: true },
  { id: 4, tableNumber: "T-04", capacity: 4, status: "AVAILABLE", qrCodeToken: "tok-t04-qr", active: true },
  { id: 5, tableNumber: "T-05", capacity: 6, status: "AVAILABLE", qrCodeToken: "tok-t05-qr", active: true },
  { id: 6, tableNumber: "T-06", capacity: 6, status: "AVAILABLE", qrCodeToken: "tok-t06-qr", active: true },
  { id: 7, tableNumber: "T-07", capacity: 8, status: "AVAILABLE", qrCodeToken: "tok-t07-qr", active: true },
  { id: 8, tableNumber: "T-08", capacity: 8, status: "AVAILABLE", qrCodeToken: "tok-t08-qr", active: true }
];

// Persistent state across serverless invocations within the same instance
let categories = [...INITIAL_CATEGORIES];
let dishes = [...INITIAL_DISHES];
let tables = [...INITIAL_TABLES];
let orders = [
  {
    id: 1,
    orderNumber: "ORD-20261128-DEMO1",
    tableId: 1,
    tableNumber: "T-01",
    customerName: "Rahul Sharma",
    status: "PREPARING",
    paymentStatus: "UNPAID",
    totalAmount: 570.00,
    specialInstructions: "Extra onions with tandoori",
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    items: [
      { id: 101, dishId: 1, dishName: "Paneer Tikka Angara", quantity: 1, price: 280.00, subtotal: 280.00, itemStatus: "COOKING", specialNotes: "Crisp" },
      { id: 102, dishId: 5, dishName: "Dal Makhani Royale", quantity: 1, price: 290.00, subtotal: 290.00, itemStatus: "READY", specialNotes: "" }
    ]
  },
  {
    id: 2,
    orderNumber: "ORD-20261128-DEMO2",
    tableId: 3,
    tableNumber: "T-03",
    customerName: "Priya V",
    status: "READY",
    paymentStatus: "PAID",
    totalAmount: 410.00,
    specialInstructions: "Less spicy biryani",
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    items: [
      { id: 103, dishId: 8, dishName: "Hyderabadi Dum Biryani (Chicken)", quantity: 1, price: 410.00, subtotal: 410.00, itemStatus: "READY", specialNotes: "Raita on side" }
    ]
  }
];

let nextOrderId = 10;
let nextItemId = 200;

function parseBody(req) {
  return new Promise((resolve) => {
    if (req.body && typeof req.body === 'object') {
      return resolve(req.body);
    }
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (e) {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.end(JSON.stringify(data));
}

export default async function handler(req, res) {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method;

  // 1. Auth: POST /api/auth/login
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await parseBody(req);
    const { username, password } = body;
    if (username === 'admin' && password === 'admin123') {
      return sendJson(res, 200, {
        success: true,
        message: "Login successful",
        data: {
          token: "eyJhbGciOiJIUzM4NCJ9.serverless-24-7-cloud-token.dineflow",
          username: "admin",
          role: "SUPER_ADMIN",
          message: "Login successful"
        }
      });
    } else {
      return sendJson(res, 401, {
        success: false,
        message: "Invalid admin username or password"
      });
    }
  }

  // 2. Categories: GET /api/categories
  if (pathname === '/api/categories' && method === 'GET') {
    const catsWithCount = categories.map(c => ({
      ...c,
      dishCount: dishes.filter(d => d.categoryId === c.id).length
    }));
    return sendJson(res, 200, {
      success: true,
      message: "Categories retrieved",
      data: catsWithCount
    });
  }

  // 3. Dishes: GET /api/dishes
  if (pathname === '/api/dishes' && method === 'GET') {
    const catId = url.searchParams.get('categoryId');
    const dietary = url.searchParams.get('dietaryType');
    const search = url.searchParams.get('search');
    const available = url.searchParams.get('available');

    let result = [...dishes];
    if (catId && catId !== 'ALL') {
      result = result.filter(d => d.categoryId.toString() === catId);
    }
    if (dietary && dietary !== 'ALL') {
      if (dietary === 'VEG') result = result.filter(d => d.dietaryType === 'VEG' || d.dietaryType === 'VEGAN');
      else result = result.filter(d => d.dietaryType === dietary);
    }
    if (available !== null && available !== undefined && available !== 'ALL') {
      result = result.filter(d => d.available === (available === 'true' || available === true));
    }
    if (search && search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(d => d.name.toLowerCase().includes(q) || (d.description && d.description.toLowerCase().includes(q)));
    }
    return sendJson(res, 200, {
      success: true,
      message: "Dishes retrieved",
      data: result
    });
  }

  // 4. Dish Management: POST, PUT, DELETE, PATCH
  if (pathname === '/api/dishes' && method === 'POST') {
    const body = await parseBody(req);
    const newDish = {
      id: dishes.length ? Math.max(...dishes.map(d => d.id)) + 1 : 1,
      name: body.name,
      description: body.description || '',
      price: Number(body.price) || 0,
      imageUrl: body.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      available: body.available !== undefined ? body.available : true,
      dietaryType: body.dietaryType || 'VEG',
      categoryId: Number(body.categoryId) || 1,
      categoryName: categories.find(c => c.id === Number(body.categoryId))?.name || 'Main Course',
      prepTimeMinutes: Number(body.prepTimeMinutes) || 15,
      spicyLevel: Number(body.spicyLevel) || 0,
      featured: body.featured || false,
      createdAt: new Date().toISOString()
    };
    dishes.push(newDish);
    return sendJson(res, 201, { success: true, message: "Dish created", data: newDish });
  }

  const dishMatch = pathname.match(/^\/api\/dishes\/(\d+)$/);
  if (dishMatch && method === 'PUT') {
    const id = Number(dishMatch[1]);
    const body = await parseBody(req);
    const idx = dishes.findIndex(d => d.id === id);
    if (idx !== -1) {
      dishes[idx] = { ...dishes[idx], ...body, id, price: Number(body.price) || dishes[idx].price };
      return sendJson(res, 200, { success: true, message: "Dish updated", data: dishes[idx] });
    }
    return sendJson(res, 404, { success: false, message: "Dish not found" });
  }

  if (dishMatch && method === 'DELETE') {
    const id = Number(dishMatch[1]);
    dishes = dishes.filter(d => d.id !== id);
    return sendJson(res, 200, { success: true, message: "Dish deleted" });
  }

  const availMatch = pathname.match(/^\/api\/dishes\/(\d+)\/availability$/);
  if (availMatch && (method === 'PATCH' || method === 'PUT')) {
    const id = Number(availMatch[1]);
    const body = await parseBody(req);
    const idx = dishes.findIndex(d => d.id === id);
    if (idx !== -1) {
      dishes[idx].available = body.available;
      return sendJson(res, 200, { success: true, message: "Availability updated", data: dishes[idx] });
    }
    return sendJson(res, 404, { success: false, message: "Dish not found" });
  }

  // 5. Menu Stats: GET /api/dishes/stats
  if (pathname === '/api/dishes/stats' && method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      data: {
        totalDishes: dishes.length,
        inStockDishes: dishes.filter(d => d.available).length,
        outOfStockDishes: dishes.filter(d => !d.available).length,
        totalCategories: categories.length,
        vegDishes: dishes.filter(d => d.dietaryType === 'VEG' || d.dietaryType === 'VEGAN').length,
        nonVegDishes: dishes.filter(d => d.dietaryType === 'NON_VEG').length
      }
    });
  }

  // 6. Tables: GET /api/tables & GET /api/tables/:tableNumber
  if (pathname === '/api/tables' && method === 'GET') {
    const tablesWithActive = tables.map(t => ({
      ...t,
      activeOrderCount: orders.filter(o => o.tableNumber === t.tableNumber && o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length
    }));
    return sendJson(res, 200, { success: true, data: tablesWithActive });
  }

  const tableMatch = pathname.match(/^\/api\/tables\/([A-Za-z0-9_-]+)$/);
  if (tableMatch && method === 'GET') {
    const tNum = tableMatch[1];
    const table = tables.find(t => t.tableNumber.toLowerCase() === tNum.toLowerCase() || t.qrCodeToken === tNum);
    if (table) {
      return sendJson(res, 200, {
        success: true,
        data: {
          ...table,
          activeOrders: orders.filter(o => o.tableNumber === table.tableNumber && o.status !== 'COMPLETED' && o.status !== 'CANCELLED')
        }
      });
    }
    // Auto-generate if not found
    return sendJson(res, 200, {
      success: true,
      data: { id: 99, tableNumber: tNum, capacity: 4, status: "AVAILABLE", active: true }
    });
  }

  // 7. Orders: POST /api/orders
  if (pathname === '/api/orders' && method === 'POST') {
    const body = await parseBody(req);
    const { tableNumber, customerName, specialInstructions, items } = body;

    let subtotal = 0;
    const orderItems = (items || []).map(item => {
      const dish = dishes.find(d => d.id === item.dishId) || { name: "Special Dish", price: 200 };
      const itemSub = Number(dish.price) * (item.quantity || 1);
      subtotal += itemSub;
      return {
        id: nextItemId++,
        dishId: item.dishId,
        dishName: dish.name,
        quantity: item.quantity || 1,
        price: dish.price,
        subtotal: itemSub,
        itemStatus: "QUEUED",
        specialNotes: item.specialNotes || ""
      };
    });

    const gst = subtotal * 0.05;
    const grand = subtotal + gst;
    const randSuffix = Math.random().toString(16).substring(2, 6).toUpperCase();

    const newOrder = {
      id: nextOrderId++,
      orderNumber: `ORD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${randSuffix}`,
      tableId: 1,
      tableNumber: tableNumber || "T-01",
      customerName: customerName || "Guest",
      status: "PENDING",
      paymentStatus: "UNPAID",
      totalAmount: grand,
      subtotalAmount: subtotal,
      gstAmount: gst,
      specialInstructions: specialInstructions || "",
      createdAt: new Date().toISOString(),
      items: orderItems
    };

    orders.unshift(newOrder);

    // Mark table occupied
    const tIdx = tables.findIndex(t => t.tableNumber === tableNumber);
    if (tIdx !== -1) tables[tIdx].status = "OCCUPIED";

    return sendJson(res, 201, {
      success: true,
      message: "Order placed successfully! Sent to kitchen.",
      data: newOrder
    });
  }

  // 8. Order Tracking: GET /api/orders/:orderNumber
  const trackMatch = pathname.match(/^\/api\/orders\/([A-Za-z0-9_-]+)$/);
  if (trackMatch && method === 'GET') {
    const num = trackMatch[1];
    const order = orders.find(o => o.orderNumber === num);
    if (order) {
      return sendJson(res, 200, { success: true, message: "Order tracked", data: order });
    }
    return sendJson(res, 404, { success: false, message: "Order not found" });
  }

  // 9. Table Active Orders: GET /api/orders/table/:tableNumber
  const tableOrdersMatch = pathname.match(/^\/api\/orders\/table\/([A-Za-z0-9_-]+)$/);
  if (tableOrdersMatch && method === 'GET') {
    const tNum = tableOrdersMatch[1];
    const tOrders = orders.filter(o => o.tableNumber.toLowerCase() === tNum.toLowerCase() && o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
    return sendJson(res, 200, { success: true, data: tOrders });
  }

  // 10. Admin All Orders: GET /api/admin/orders
  if (pathname === '/api/admin/orders' && method === 'GET') {
    const status = url.searchParams.get('status');
    let resOrders = [...orders];
    if (status && status !== 'ALL') {
      resOrders = resOrders.filter(o => o.status === status);
    }
    return sendJson(res, 200, { success: true, data: resOrders });
  }

  // 11. Update Order Status: PUT /api/admin/orders/:id/status
  const orderStatusMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
  if (orderStatusMatch && method === 'PUT') {
    const id = Number(orderStatusMatch[1]);
    const body = await parseBody(req);
    const order = orders.find(o => o.id === id);
    if (order) {
      if (body.status) order.status = body.status;
      if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
      return sendJson(res, 200, { success: true, message: "Order status updated", data: order });
    }
    return sendJson(res, 404, { success: false, message: "Order not found" });
  }

  // 12. Kitchen Queue: GET /api/kitchen/orders & Stats: GET /api/kitchen/stats
  if (pathname === '/api/kitchen/orders' && method === 'GET') {
    const active = orders.filter(o => !['COMPLETED', 'CANCELLED'].includes(o.status));
    return sendJson(res, 200, { success: true, data: active });
  }

  if (pathname === '/api/kitchen/stats' && method === 'GET') {
    const active = orders.filter(o => !['COMPLETED', 'CANCELLED'].includes(o.status));
    return sendJson(res, 200, {
      success: true,
      data: {
        totalActive: active.length,
        pending: orders.filter(o => o.status === 'PENDING').length,
        confirmed: orders.filter(o => o.status === 'CONFIRMED').length,
        preparing: orders.filter(o => o.status === 'PREPARING').length,
        ready: orders.filter(o => o.status === 'READY').length
      }
    });
  }

  // 13. Kitchen Item Status: PUT /api/kitchen/items/:id/status
  const itemStatusMatch = pathname.match(/^\/api\/kitchen\/items\/(\d+)\/status$/);
  if (itemStatusMatch && method === 'PUT') {
    const itemId = Number(itemStatusMatch[1]);
    const body = await parseBody(req);
    for (const order of orders) {
      const item = (order.items || []).find(i => i.id === itemId);
      if (item) {
        item.itemStatus = body.status;
        return sendJson(res, 200, { success: true, message: "Item status updated", data: item });
      }
    }
    return sendJson(res, 404, { success: false, message: "Item not found" });
  }

  // 14. Billing: GET /api/billing/order/:id & POST /api/billing/order/:id/pay
  const billMatch = pathname.match(/^\/api\/billing\/order\/(\d+)$/);
  if (billMatch && method === 'GET') {
    const id = Number(billMatch[1]);
    const order = orders.find(o => o.id === id);
    if (order) {
      const subtotal = order.subtotalAmount || (order.totalAmount / 1.05);
      const gst = order.gstAmount || (subtotal * 0.05);
      return sendJson(res, 200, {
        success: true,
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          tableNumber: order.tableNumber,
          customerName: order.customerName,
          paymentStatus: order.paymentStatus,
          subtotal: subtotal.toFixed(2),
          gstAmount: gst.toFixed(2),
          grandTotal: (subtotal + gst).toFixed(2),
          items: order.items || []
        }
      });
    }
    return sendJson(res, 404, { success: false, message: "Bill not found" });
  }

  const payMatch = pathname.match(/^\/api\/billing\/order\/(\d+)\/pay$/);
  if (payMatch && method === 'POST') {
    const id = Number(payMatch[1]);
    const order = orders.find(o => o.id === id);
    if (order) {
      order.paymentStatus = 'PAID';
      order.status = 'COMPLETED';
      return sendJson(res, 200, {
        success: true,
        message: "Bill paid and settled successfully",
        data: {
          ...order,
          paymentStatus: 'PAID'
        }
      });
    }
    return sendJson(res, 404, { success: false, message: "Order not found" });
  }

  // 15. Reports: GET /api/reports/summary
  if (pathname === '/api/reports/summary' && method === 'GET') {
    const totalRev = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    return sendJson(res, 200, {
      success: true,
      data: {
        totalRevenue: totalRev,
        totalOrders: orders.length,
        completedOrders: orders.filter(o => o.status === 'COMPLETED' || o.paymentStatus === 'PAID').length,
        pendingOrders: orders.filter(o => !['COMPLETED', 'CANCELLED'].includes(o.status)).length,
        avgOrderValue: orders.length ? totalRev / orders.length : 0,
        topDishes: [
          { dishName: "Hyderabadi Dum Biryani (Chicken)", totalQuantity: 18, totalRevenue: 7380.00 },
          { dishName: "Old Delhi Butter Chicken", totalQuantity: 14, totalRevenue: 5320.00 },
          { dishName: "Paneer Tikka Angara", totalQuantity: 12, totalRevenue: 3360.00 },
          { dishName: "Dal Makhani Royale", totalQuantity: 10, totalRevenue: 2900.00 }
        ]
      }
    });
  }

  // Fallback 404
  return sendJson(res, 404, {
    success: false,
    message: `API endpoint ${method} ${pathname} not found on Vercel Serverless`
  });
}
