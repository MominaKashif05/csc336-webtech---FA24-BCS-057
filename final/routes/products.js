const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

const PRODUCTS_PER_PAGE = 5; // S = (57 mod 4) + 4 = 5
const LOW_STOCK_LIMIT = 5;   // L = (57 mod 6) + 2 = 5

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET / -> Home page with MongoDB search, filter, sort, and pagination
router.get('/', async (req, res, next) => {
    try {
        const q = (req.query.q || '').trim();
        const category = (req.query.category || '').trim();
        const rawSort = (req.query.sort || 'newest').trim();

        const filter = {};
        if (q) {
            filter.name = { $regex: escapeRegex(q),$options: 'i' };
        }
        if (category) {
            filter.category = category;
        }

        let sortOption = { createdAt: -1 };
        let sort = 'newest';
        if (rawSort === 'price_asc') {
            sortOption = { price: 1 };
            sort = 'price_asc';
        } else if (rawSort === 'price_desc') {
            sortOption = { price: -1 };
            sort = 'price_desc';
        }

        const totalInDb = await Product.countDocuments({});
        const totalMatched = await Product.countDocuments(filter);
        const categories = (await Product.distinct('category')).sort();

        const totalPages = Math.max(1, Math.ceil(totalMatched / PRODUCTS_PER_PAGE));
        let currentPage = parseInt(req.query.page, 10);
        if (Number.isNaN(currentPage) || currentPage < 1) {
            currentPage = 1;
        } else if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const skip = (currentPage - 1) * PRODUCTS_PER_PAGE;
        const products = await Product.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(PRODUCTS_PER_PAGE);

        res.render('index', {
            products,
            categories,
            q,
            category,
            sort,
            currentPage,
            totalPages,
            totalMatched,
            totalInDb,
            lowStockLimit: LOW_STOCK_LIMIT
        });
    } catch (err) {
        next(err);
    }
});

// GET /products/:id -> Single product detail page
router.get('/products/:id', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).render('404', { message: 'Product not found' });
        }

        res.render('product', {
            product,
            lowStockLimit: LOW_STOCK_LIMIT
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;