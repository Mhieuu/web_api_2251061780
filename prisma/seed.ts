import { PrismaClient, Prisma } from "@prisma/client";
import { hashPassword } from "../src/utils/password";

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();

  const password = await hashPassword("Password123!");

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        email: "admin1@example.com",
        password,
        full_name: "Admin One",
        role: "ADMIN",
        city: "Hanoi",
      },
    }),
    prisma.customer.create({ data: { email: "alice@example.com", password, full_name: "Alice", city: "Hanoi" } }),
    prisma.customer.create({ data: { email: "bob@example.com", password, full_name: "Bob", city: "Danang" } }),
    prisma.customer.create({ data: { email: "carol@example.com", password, full_name: "Carol", city: "Saigon" } }),
    prisma.customer.create({ data: { email: "dave@example.com", password, full_name: "Dave", city: "Hue" } }),
  ]);

  const productsData = [
    { name: "iPhone 15", description: "Latest iPhone model", price: new Prisma.Decimal(25000000), category: "Electronics", brand: "Apple", stock: 50, image_url: "https://example.com/iphone15.jpg" },
    { name: "MacBook Air", description: "M2 chip", price: new Prisma.Decimal(32000000), category: "Electronics", brand: "Apple", stock: 40 },
    { name: "T-Shirt", description: "Cotton tee", price: new Prisma.Decimal(250000), category: "Clothing", brand: "Uniqlo", stock: 200 },
    { name: "Jeans", description: "Slim fit", price: new Prisma.Decimal(650000), category: "Clothing", brand: "Levis", stock: 120 },
    { name: "Laptop Bag", description: "Waterproof", price: new Prisma.Decimal(450000), category: "Accessories", brand: "Tumi", stock: 80 },
    { name: "Bluetooth Speaker", description: "Portable", price: new Prisma.Decimal(1200000), category: "Electronics", brand: "JBL", stock: 90 },
    { name: "Notebook", description: "A5 ruled", price: new Prisma.Decimal(35000), category: "Books", brand: "Campus", stock: 500 },
    { name: "Toy Car", description: "Die-cast", price: new Prisma.Decimal(150000), category: "Toys", brand: "HotWheels", stock: 150 },
    { name: "Coffee Beans", description: "Arabica", price: new Prisma.Decimal(220000), category: "Food", brand: "Arabica Co", stock: 100 },
    { name: "Monitor 27\"", description: "4K IPS", price: new Prisma.Decimal(7500000), category: "Electronics", brand: "Dell", stock: 60 },
    { name: "Mouse", description: "Wireless", price: new Prisma.Decimal(450000), category: "Electronics", brand: "Logitech", stock: 180 },
    { name: "Keyboard", description: "Mechanical", price: new Prisma.Decimal(1200000), category: "Electronics", brand: "Keychron", stock: 110 },
    { name: "Backpack", description: "Travel", price: new Prisma.Decimal(900000), category: "Accessories", brand: "NorthFace", stock: 70 },
    { name: "Book: Clean Code", description: "Programming", price: new Prisma.Decimal(350000), category: "Books", brand: "Pearson", stock: 130 },
    { name: "Action Figure", description: "Collector", price: new Prisma.Decimal(800000), category: "Toys", brand: "Bandai", stock: 60 },
  ];

  const products = await prisma.$transaction(productsData.map((p) => prisma.product.create({ data: p })));

  // helper to pick product by name
  const find = (name: string) => products.find((p) => p.name === name)!;

  const ordersInput = [
    {
      customer: customers[1],
      items: [
        { product: find("iPhone 15"), quantity: 1 },
        { product: find("Mouse"), quantity: 2 },
      ],
      status: "pending",
      payment_status: "pending",
    },
    {
      customer: customers[2],
      items: [
        { product: find("T-Shirt"), quantity: 3 },
        { product: find("Jeans"), quantity: 1 },
      ],
      status: "processing",
      payment_status: "paid",
    },
    {
      customer: customers[3],
      items: [
        { product: find("Book: Clean Code"), quantity: 2 },
        { product: find("Notebook"), quantity: 5 },
      ],
      status: "delivered",
      payment_status: "paid",
    },
    {
      customer: customers[4],
      items: [
        { product: find("Coffee Beans"), quantity: 2 },
      ],
      status: "pending",
      payment_status: "pending",
    },
    {
      customer: customers[1],
      items: [
        { product: find("Monitor 27\""), quantity: 1 },
      ],
      status: "confirmed",
      payment_status: "pending",
    },
    {
      customer: customers[2],
      items: [
        { product: find("Laptop Bag"), quantity: 1 },
        { product: find("Backpack"), quantity: 1 },
      ],
      status: "shipped",
      payment_status: "paid",
    },
    {
      customer: customers[3],
      items: [
        { product: find("Action Figure"), quantity: 1 },
        { product: find("Toy Car"), quantity: 2 },
      ],
      status: "pending",
      payment_status: "pending",
    },
    {
      customer: customers[4],
      items: [
        { product: find("Keyboard"), quantity: 1 },
        { product: find("Bluetooth Speaker"), quantity: 1 },
      ],
      status: "processing",
      payment_status: "paid",
    },
  ];

  for (let i = 0; i < ordersInput.length; i++) {
    const orderSeed = ordersInput[i];
    const order_number = `ORD-202401-${String(i + 1).padStart(3, "0")}`;
    const subtotal = orderSeed.items.reduce((sum, it) => sum.add(it.product.price.mul(it.quantity)), new Prisma.Decimal(0));
    const shipping_fee = new Prisma.Decimal(30000);
    const total = subtotal.add(shipping_fee);

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          customer_id: orderSeed.customer.id,
          order_number,
          subtotal,
          shipping_fee,
          total,
          shipping_addr: `${orderSeed.customer.full_name} address`,
          status: orderSeed.status,
          payment_status: orderSeed.payment_status,
          payment_method: orderSeed.payment_status === "paid" ? "card" : null,
        },
      });

      for (const it of orderSeed.items) {
        await tx.orderItem.create({
          data: {
            order_id: order.id,
            product_id: it.product.id,
            quantity: it.quantity,
            price: it.product.price,
          },
        });
        await tx.product.update({
          where: { id: it.product.id },
          data: { stock: { decrement: it.quantity } },
        });
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
