require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
    {
        name: 'Disney Marvel Doctor Doom Mask Charm',
        price: 75.00,
        category: 'Charms',
        image: '/doom_mask.jpg',
        description: "Doctor Doom's mask crafted in sterling silver with dark green and black enamel.",
        stock: 12
    },
    {
        name: 'Disney Marvel Loki Helmet Charm',
        price: 75.00,
        category: 'Charms',
        image: '/loki_helmet.jpg',
        description: "Gold-plated charm featuring Loki's iconic horned helmet from Marvel Studios.",
        stock: 3
    },
    {
        name: 'Marvel Hanging Spider-Man Dangle Charm',
        price: 80.00,
        category: 'Charms',
        image: '/spiderman_dangle.jpg',
        description: 'Sterling silver dangle charm showing Spider-Man suspended on a textured web.',
        stock: 15
    },
    {
        name: 'Marvel Iron Man Helmet Charm',
        price: 75.00,
        category: 'Charms',
        image: '/ironman_helmet.jpg',
        description: 'Hand-finished red and gold enamel charm inspired by Tony Stark armor.',
        stock: 2
    },
    {
        name: 'Marvel The Avengers Infinity Stones Ring',
        price: 100.00,
        category: 'Rings',
        image: '/infinity_stones_ring.jpg',
        description: '14k gold-plated ring set with six colorful crystals representing the Infinity Stones.',
        stock: 10
    },
    {
        name: 'Marvel Iron Man Arc Reactor Dangle Charm',
        price: 85.00,
        category: 'Necklaces',
        image: '/arc_reactor.jpg',
        description: 'Glowing blue enamel Arc Reactor pendant engraved with "I love you 3000".',
        stock: 0
    },
    {
        name: 'Pandora Moments Avengers Logo Clasp Bracelet',
        price: 95.00,
        category: 'Bracelets',
        image: '/avengers_bracelet.jpg',
        description: 'Sterling silver snake chain bracelet finished with an iconic Avengers logo clasp.',
        stock: 8
    },
    {
        name: 'Marvel Scarlet Witch Ring',
        price: 90.00,
        category: 'Rings',
        image: '/scarlet_witch_ring.jpg',
        description: 'Sterling silver crown-shaped ring with crimson enamel inspired by Wanda Maximoff.',
        stock: 4
    },
    {
        name: 'Pandora Double Charms Collector Bracelet',
        price: 110.00,
        category: 'Bracelets',
        image: '/double_charms.png',
        description: 'Signature sterling silver charm bracelet styled for stacking your Marvel charms.',
        stock: 14
    },
    {
        name: 'Marvel Doctor Doom Limited Edition Pendant',
        price: 120.00,
        category: 'Necklaces',
        image: '/doom_mask2.jpg',
        description: 'Detailed sterling silver Marvel pendant necklace with emerald-toned enamel accents.',
        stock: 6
    }
];

async function seedDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        await Product.deleteMany({});
        const inserted = await Product.insertMany(products);
        console.log(`Seeded ${inserted.length} products successfully.`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error('Failed to seed MongoDB:', err.message);
        process.exit(1);
    }
}

seedDB();