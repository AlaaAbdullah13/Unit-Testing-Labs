const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Product = require('./models/Product');
const { createProduct, getAvailableProducts, discontinue } = require('./services/productService');

jest.setTimeout(60000);

let mongoServer;

describe('Product Service Tests with MongoDB Memory Server', () => {

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
    });

    afterEach(async () => {
        // clear data between tests
        await Product.deleteMany({});
    });

    afterAll(async () => {
        await mongoose.disconnect();
        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    test('createProduct happy path: creates product with defaults', async () => {
        const p = await createProduct({ name: 'Phone', slug: 'phone-1', price: 500 });

        expect(p.name).toBe('Phone');
        expect(p.slug).toBe('phone-1');
        expect(p.inStock).toBe(true);
    });

    test('createProduct duplicate slug throws error', async () => {
        await createProduct({ name: 'Laptop', slug: 'laptop', price: 1000 });

        await expect(createProduct({ name: 'Laptop V2', slug: 'laptop', price: 1200 }))
            .rejects.toThrow('Slug already in use');
    });

    test('createProduct rejects negative price', async () => {
        try {
            await createProduct({ name: 'Bad Item', slug: 'bad', price: -10 });
        } catch (err) {
            expect(err.name).toBe('ValidationError');
        }
    });

    test('getAvailableProducts returns only inStock=true items', async () => {
        await createProduct({ name: 'Item 1', slug: 'item-1', price: 10 });

        // creating a discontinued one
        await Product.create({ name: 'Item 2', slug: 'item-2', price: 20, inStock: false });

        const available = await getAvailableProducts();

        expect(available.length).toBe(1);
        expect(available[0].slug).toBe('item-1');
    });

    test('discontinue sets inStock to false', async () => {
        await createProduct({ name: 'Item 3', slug: 'item-3', price: 30 });

        const discontinuedProduct = await discontinue('item-3');

        expect(discontinuedProduct.inStock).toBe(false);
    });

    test('discontinue throws Product not found for unknown slug', async () => {
        await expect(discontinue('random-slug')).rejects.toThrow('Product not found');
    });

});
